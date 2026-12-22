$ErrorActionPreference = 'Continue'
$base = 'http://localhost:8080'
$script:pass = 0
$script:fail = 0
$script:failNames = New-Object System.Collections.ArrayList

function Check([string]$name, [bool]$ok, [string]$detail) {
    if ($ok) { $script:pass++; Write-Host ("PASS  {0}  [{1}]" -f $name, $detail) }
    else { $script:fail++; [void]$script:failNames.Add($name); Write-Host ("FAIL  {0}  [{1}]" -f $name, $detail) }
}

function Try-Request($session, [string]$method, [string]$path, $body = $null, $headers = $null, [string]$contentType = $null) {
    $p = @{ Uri = $base + $path; Method = $method; UseBasicParsing = $true; ErrorAction = 'Stop'; TimeoutSec = 60 }
    if ($session) { $p.WebSession = $session }
    if ($null -ne $body) { $p.Body = $body }
    if ($headers) { $p.Headers = $headers.Clone() }
    if ($contentType) { $p.ContentType = $contentType }
    try {
        $r = Invoke-WebRequest @p
        return @{ Code = [int]$r.StatusCode; Content = [string]$r.Content; Error = '' }
    } catch {
        $resp = $_.Exception.Response
        $code = 0
        $content = ''
        if ($resp) {
            try { $code = [int]$resp.StatusCode } catch {}
            try {
                $stream = $resp.GetResponseStream()
                if ($stream) {
                    $reader = New-Object System.IO.StreamReader($stream)
                    $content = $reader.ReadToEnd()
                }
            } catch {}
        }
        return @{ Code = $code; Content = $content; Error = $_.Exception.Message }
    }
}

function Expect([string]$name, $r, [int]$code, [string]$pattern = '') {
    $ok = ($r.Code -eq $code)
    $note = ''
    if ($ok -and $pattern -ne '' -and ($r.Content -notmatch $pattern)) {
        $ok = $false
        $note = " pattern '$pattern' not found;"
    }
    if (-not $ok -and $r.Error -ne '') { $note += " err=$($r.Error)" }
    Check $name $ok ("HTTP $($r.Code), $($r.Content.Length) chars;" + $note)
}

function Get-Csrf($session) {
    $cookies = $session.Cookies.GetCookies($base)
    $c = $cookies | Where-Object { $_.Name -eq 'XSRF-TOKEN' } | Select-Object -First 1
    if ($c) { return [System.Uri]::UnescapeDataString($c.Value) }
    return ''
}

function Json-Request($session, [string]$method, [string]$path, $obj, [bool]$withCsrf = $true) {
    $json = '{}'
    if ($null -ne $obj) { $json = ($obj | ConvertTo-Json -Depth 6 -Compress) }
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
    $headers = @{ 'Accept' = 'application/json' }
    if ($withCsrf) { $headers['X-XSRF-TOKEN'] = (Get-Csrf $session) }
    return Try-Request $session $method $path $bytes $headers 'application/json'
}

function Form-Post($session, [string]$path, $pairs) {
    $pairs['_csrf'] = Get-Csrf $session
    return Try-Request $session 'POST' $path $pairs $null $null
}

# ---------- wait for app ----------
$ready = $false
$r = $null
for ($i = 0; $i -lt 60; $i++) {
    $r = Try-Request $null 'GET' '/api/site' $null $null $null
    if ($r.Code -eq 200) { $ready = $true; break }
    Start-Sleep -Seconds 1
}
Check 'app-ready' $ready ("/api/site -> HTTP " + $r.Code)
if (-not $ready) {
    Write-Host "SUMMARY pass=$($script:pass) fail=$($script:fail)"
    exit 1
}
# DataSeeder выполняется уже после старта Tomcat — ждём, пока каталог заполнится
$seeded = $false
for ($i = 0; $i -lt 60; $i++) {
    $r = Try-Request $null 'GET' '/api/products?size=1' $null $null $null
    if ($r.Code -eq 200 -and $r.Content -match '"total":12') { $seeded = $true; break }
    Start-Sleep -Seconds 1
}
Check 'seed-ready' $seeded ("/api/products -> total 12")

# ---------- public pages ----------
Expect 'home' (Try-Request $null 'GET' '/') 200 'product-card'
Expect 'catalog' (Try-Request $null 'GET' '/catalog') 200 'product-cat'
Expect 'catalog-category' (Try-Request $null 'GET' '/catalog?category=avtopalatki') 200 'SkyCamp'
Expect 'catalog-search' (Try-Request $null 'GET' '/catalog?q=skycamp') 200 'SkyCamp'
Expect 'catalog-search-empty' (Try-Request $null 'GET' '/catalog?q=zzzznotfound') 200 'empty-state'
Expect 'catalog-sort-price-asc' (Try-Request $null 'GET' '/catalog?sort=price_asc') 200 'product-card'
Expect 'catalog-sort-price-desc' (Try-Request $null 'GET' '/catalog?sort=price_desc') 200 'product-card'
Expect 'catalog-sort-name' (Try-Request $null 'GET' '/catalog?sort=name') 200 'product-card'
Expect 'catalog-filters' (Try-Request $null 'GET' '/catalog?minPrice=1000&maxPrice=300000&inStock=true') 200 'product-card'
Expect 'catalog-page-1' (Try-Request $null 'GET' '/catalog?page=1') 200 'product-card'
Expect 'catalog-bad-page' (Try-Request $null 'GET' '/catalog?page=abc') 400 ''
Expect 'product-page' (Try-Request $null 'GET' '/product/skycamp-2') 200 'SkyCamp 2.0'
Expect 'product-page-category-link' (Try-Request $null 'GET' '/product/skycamp-2') 200 'category=avtopalatki'
Expect 'product-404' (Try-Request $null 'GET' '/product/no-such-product') 404 ''
Expect 'cart-empty' (Try-Request $null 'GET' '/cart') 200 ''
Expect 'quote' (Try-Request $null 'GET' '/quote?product=1') 200 'name="phone"'
Expect 'delivery' (Try-Request $null 'GET' '/delivery') 200 ''
Expect 'contacts' (Try-Request $null 'GET' '/contacts') 200 ''
Expect 'admin-login' (Try-Request $null 'GET' '/admin/login') 200 'name="username"'
Expect 'admin-guard' (Try-Request $null 'GET' '/admin') 200 'name="username"'
Expect 'page-404' (Try-Request $null 'GET' '/no-such-page-xyz') 404 ''
Expect 'css-app' (Try-Request $null 'GET' '/css/app.css') 200 ''
Expect 'css-admin' (Try-Request $null 'GET' '/css/admin.css') 200 ''
Expect 'js-app' (Try-Request $null 'GET' '/js/app.js') 200 ''
Expect 'img-hero' (Try-Request $null 'GET' '/img/hero-camp.svg') 200 ''
Expect 'img-favicon' (Try-Request $null 'GET' '/img/favicon.svg') 200 ''
Expect 'img-tent' (Try-Request $null 'GET' '/img/tent.svg') 200 ''

# ---------- public API ----------
$r = Try-Request $null 'GET' '/api/site'
Expect 'api-site' $r 200 '"brand"'
$r = Try-Request $null 'GET' '/api/categories'
Expect 'api-categories' $r 200 'avtopalatki'
$r = Try-Request $null 'GET' '/api/products?size=5'
Expect 'api-products' $r 200 '"items"'
Expect 'api-products-total' $r 200 '"total":12'
$r = Try-Request $null 'GET' '/api/products?q=skycamp&sort=price_asc'
Expect 'api-products-search' $r 200 'skycamp-2'
$r = Try-Request $null 'GET' '/api/products?category=avtopalatki&minPrice=100000&maxPrice=300000&inStock=true'
Expect 'api-products-filter' $r 200 'skycamp-2'
$r = Try-Request $null 'GET' '/api/products/skycamp-2'
Expect 'api-product' $r 200 '"sku":"AK-T-201"'
Expect 'api-product-404' (Try-Request $null 'GET' '/api/products/nope-nope') 404 ''
$r = Try-Request $null 'GET' '/api/delivery/options?subtotal=100000&weightKg=2'
Expect 'api-delivery-options' $r 200 'pickup'
Expect 'api-delivery-courier' $r 200 'courier'
$r = Try-Request $null 'GET' '/api/delivery/pickup-points?provider=courier'
Expect 'api-pickup-points' $r 200 '\['
$r = Try-Request $null 'GET' '/api/payments'
Expect 'api-payments' $r 200 'manual'
$r = Try-Request $null 'GET' '/api/payments/methods'
Expect 'api-payments-methods' $r 200 'manual'
Expect 'api-method-not-allowed-405' (Try-Request $null 'GET' '/api/payments/AK-123/start') 405 ''
Expect 'api-unknown-404' (Try-Request $null 'GET' '/api/no-such-endpoint') 404 ''
$r = Try-Request $null 'GET' '/api/cart'
Expect 'api-cart-empty' $r 200 '"itemCount":0'

# ---------- buyer session: cart AJAX ----------
$buyer = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$null = Try-Request $buyer 'GET' '/'
$tok = Get-Csrf $buyer
Check 'csrf-cookie' ($tok.Length -gt 10) ("token length " + $tok.Length)

$r = Json-Request $buyer 'POST' '/api/cart/items' @{ productId = 1; quantity = 2 } $true
Expect 'api-cart-add' $r 200 '"units":2'
$noCsrf = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$null = Try-Request $noCsrf 'GET' '/'
$r = Json-Request $noCsrf 'POST' '/api/cart/items' @{ productId = 1; quantity = 2 } $false
Expect 'api-cart-add-no-csrf-403' $r 403 ''
$r = Try-Request $buyer 'GET' '/api/cart'
Expect 'api-cart-view' $r 200 '"productId":1'
$r = Json-Request $buyer 'PATCH' '/api/cart/items/1' @{ quantity = 1 } $true
Expect 'api-cart-patch' $r 200 '"quantity":1'
$r = Json-Request $buyer 'POST' '/api/cart/items' @{ productId = 2; quantity = 1 } $true
Expect 'api-cart-add-second' $r 200 '"itemCount":2'
$r = Json-Request $buyer 'DELETE' '/api/cart/items/2' $null $true
Expect 'api-cart-delete-line' $r 200 '"productId":1'
$r = Json-Request $buyer 'POST' '/api/cart/items' @{ productId = 1; quantity = 0 } $true
Expect 'api-cart-invalid-qty-400' $r 400 ''
$r = Json-Request $buyer 'POST' '/api/cart/items' @{ productId = 99999; quantity = 1 } $true
Expect 'api-cart-missing-product-404' $r 404 ''

Expect 'cart-with-item' (Try-Request $buyer 'GET' '/cart') 200 'SkyCamp'
Expect 'checkout-page' (Try-Request $buyer 'GET' '/checkout') 200 'name="customerName"'

# ---------- checkout via HTML form ----------
$form = @{
    customerName = 'Test Buyer'
    phone = '+79990001122'
    email = 'buyer@example.com'
    city = 'Novosibirsk'
    address = 'Lenina 1'
    deliveryProvider = 'pickup'
    paymentProvider = 'manual'
    comment = 'Test order via form'
    consent = 'true'
}
$r = Form-Post $buyer '/checkout' $form
Expect 'checkout-post-form' $r 200 'AK-'
$orderNumber = ''
if ($r.Content -match '(AK-[A-Z0-9\-]+)') { $orderNumber = $Matches[1] }
Check 'order-number-extracted' ($orderNumber -ne '') ("number=" + $orderNumber)
Expect 'api-cart-empty-after-order' (Try-Request $buyer 'GET' '/api/cart') 200 '"itemCount":0'
if ($orderNumber -ne '') {
    Expect 'order-page' (Try-Request $buyer 'GET' ('/order/' + $orderNumber)) 200 'SkyCamp'
    Expect 'api-order' (Try-Request $buyer 'GET' ('/api/orders/' + $orderNumber)) 200 'AK-'
}
Expect 'order-404' (Try-Request $buyer 'GET' '/order/AK-NOPE-000') 404 ''

# ---------- checkout via REST API ----------
$r = Json-Request $buyer 'POST' '/api/cart/items' @{ productId = 3; quantity = 1 } $true
Expect 'api-cart-add-for-api-order' $r 200 '"itemCount":1'
$orderBody = @{
    customerName = 'API Buyer'
    phone = '+79990003344'
    email = 'api@example.com'
    city = 'Novosibirsk'
    address = 'Lenina 2'
    deliveryProvider = 'pickup'
    paymentProvider = 'manual'
    comment = 'Test order via api'
    consent = $true
}
$r = Json-Request $buyer 'POST' '/api/orders' $orderBody $true
Expect 'api-order-create' $r 200 '"number":"AK-'
$apiOrderNumber = ''
if ($r.Content -match '"number":"(AK-[A-Z0-9\-]+)"') { $apiOrderNumber = $Matches[1] }
Check 'api-order-number-extracted' ($apiOrderNumber -ne '') ("number=" + $apiOrderNumber)
if ($apiOrderNumber -ne '') {
    Expect 'api-order-get' (Try-Request $buyer 'GET' ('/api/orders/' + $apiOrderNumber)) 200 'API Buyer'
    $r = Json-Request $buyer 'POST' ('/api/payments/' + $apiOrderNumber + '/start') @{} $true
    Expect 'api-payment-start' $r 200 ''
}

# ---------- non-JS add to cart + quote form ----------
$buyer2 = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$null = Try-Request $buyer2 'GET' '/'
$r = Form-Post $buyer2 '/cart/add' @{ productId = '1'; quantity = '1' }
Expect 'cart-add-form-post' $r 200 'SkyCamp'
Expect 'cart-add-form-cookie' (Try-Request $buyer2 'GET' '/cart') 200 'SkyCamp'
$r = Form-Post $buyer2 '/cart/update' @{ productId = '1'; quantity = '3' }
Expect 'cart-update-form-post' $r 200 'SkyCamp'
$r = Form-Post $buyer2 '/cart/remove' @{ productId = '1' }
Expect 'cart-remove-form-post' $r 200 ''
Expect 'cart-cleared' (Try-Request $buyer2 'GET' '/api/cart') 200 '"itemCount":0'

$r = Form-Post $buyer2 '/quote' @{ name = 'Quote Buyer'; phone = '+79990005566'; productId = '1'; quantity = '2'; comment = 'Need 2 tents'; consent = 'true' }
Expect 'quote-post-form' $r 200 ''
$r = Json-Request $buyer2 'POST' '/api/quotes' @{ name = 'API Quote'; phone = '+79990007788'; productId = 1; quantity = 2; comment = 'API quote'; consent = $true } $true
Expect 'api-quote-create' $r 200 '"status":"NEW"'
$r = Json-Request $buyer2 'POST' '/api/quotes' @{ name = 'API Quote'; phone = '+79990007788'; productId = 1; quantity = 2; consent = $false } $true
Expect 'api-quote-no-consent-400' $r 400 ''
$r = Json-Request $buyer2 'POST' '/api/quotes' @{ name = 'A'; phone = '12'; productId = 1; quantity = 0; consent = $true } $true
Expect 'api-quote-invalid-400' $r 400 ''

Write-Host ""
Write-Host ("SUMMARY pass={0} fail={1}" -f $script:pass, $script:fail)
if ($script:fail -gt 0) { Write-Host ("FAILED: " + ($script:failNames -join ', ')) }
