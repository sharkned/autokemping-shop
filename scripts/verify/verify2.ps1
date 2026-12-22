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

function Form-Post($session, [string]$path, $pairs) {
    $copy = @{}
    foreach ($k in $pairs.Keys) { $copy[$k] = $pairs[$k] }
    $copy['_csrf'] = Get-Csrf $session
    return Try-Request $session 'POST' $path $copy $null $null
}

# ---------- wait for app ----------
$ready = $false
for ($i = 0; $i -lt 60; $i++) {
    $r = Try-Request $null 'GET' '/api/site' $null $null $null
    if ($r.Code -eq 200) { $ready = $true; break }
    Start-Sleep -Seconds 1
}
Check 'app-ready' $ready ("/api/site -> HTTP " + $r.Code)
if (-not $ready) { exit 1 }

# ---------- bad login ----------
$bad = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$null = Try-Request $bad 'GET' '/admin/login'
$r = Form-Post $bad '/admin/login' @{ username = 'admin'; password = 'wrong-password' }
Check 'admin-bad-login-stays-on-login' ($r.Code -eq 200 -and $r.Content -match 'name="username"') ("HTTP " + $r.Code)
$r = Try-Request $bad 'GET' '/admin/products'
Check 'admin-bad-login-no-access' ($r.Code -eq 200 -and $r.Content -match 'name="username"') ("HTTP " + $r.Code)

# ---------- good login ----------
$admin = New-Object Microsoft.PowerShell.Commands.WebRequestSession
$r = Try-Request $admin 'GET' '/admin/login'
Expect 'admin-login-page' $r 200 'name="username"'
$r = Form-Post $admin '/admin/login' @{ username = 'admin'; password = 'admin123' }
Check 'admin-login-good' ($r.Code -eq 200 -and $r.Content -match 'admin-shell' -and $r.Content -match 'admin-side') ("HTTP " + $r.Code + ", " + $r.Content.Length + " chars")
Check 'admin-login-has-dashboard-link' ($r.Content -match '/admin/products' -and $r.Content -match '/admin/orders') ("links present")

# ---------- admin pages ----------
Expect 'admin-dashboard' (Try-Request $admin 'GET' '/admin') 200 'admin-shell'
Expect 'admin-products' (Try-Request $admin 'GET' '/admin/products') 200 'SkyCamp'
Expect 'admin-products-search' (Try-Request $admin 'GET' '/admin/products?q=skycamp') 200 'SkyCamp'
Expect 'admin-products-page2' (Try-Request $admin 'GET' '/admin/products?page=1') 200 'admin-shell'
Expect 'admin-product-new' (Try-Request $admin 'GET' '/admin/products/new') 200 'name="price"'
Expect 'admin-product-edit' (Try-Request $admin 'GET' '/admin/products/1/edit') 200 'SkyCamp'
Expect 'admin-product-edit-missing' (Try-Request $admin 'GET' '/admin/products/99999/edit') 404 ''
Expect 'admin-categories' (Try-Request $admin 'GET' '/admin/categories') 200 'avtopalatki'
Expect 'admin-orders' (Try-Request $admin 'GET' '/admin/orders') 200 'AK-'
Expect 'admin-orders-filter' (Try-Request $admin 'GET' '/admin/orders?status=NEW') 200 'AK-'
Expect 'admin-order-detail' (Try-Request $admin 'GET' '/admin/orders/1') 200 'SkyCamp'
Expect 'admin-order-detail-missing' (Try-Request $admin 'GET' '/admin/orders/99999') 404 ''
Expect 'admin-quotes' (Try-Request $admin 'GET' '/admin/quotes') 200 'Quote Buyer'
Expect 'admin-quotes-filter' (Try-Request $admin 'GET' '/admin/quotes?status=NEW') 200 'Quote Buyer'

# ---------- categories CRUD ----------
$r = Form-Post $admin '/admin/categories' @{ name = 'Test Cat'; slug = 'test-cat'; description = 'Test category desc'; icon = 'tent'; sortOrder = '99' }
Expect 'admin-category-create' $r 200 'test-cat'
$r = Try-Request $null 'GET' '/api/categories'
$catId = ''
if ($r.Content -match '"id":(\d+),"slug":"test-cat"') { $catId = $Matches[1] }
Check 'admin-category-in-api' ($catId -ne '') ("id=" + $catId)

$r = Form-Post $admin '/admin/categories' @{ name = 'Test Cat Dup'; slug = 'test-cat'; description = 'dup'; icon = 'tent'; sortOrder = '99' }
Check 'admin-category-dup-rejected' ($r.Code -eq 200 -and $r.Content -notmatch 'Test Cat Dup') ("HTTP " + $r.Code)

if ($catId -ne '') {
    $r = Form-Post $admin ("/admin/categories/" + $catId) @{ name = 'Test Cat Updated'; slug = 'test-cat'; description = 'Updated desc'; icon = 'tent'; sortOrder = '98' }
    Expect 'admin-category-update' $r 200 'test-cat'
    Expect 'admin-category-updated-api' (Try-Request $null 'GET' '/api/categories') 200 'Test Cat Updated'
}

# delete non-empty category must be blocked
$r = Form-Post $admin '/admin/categories/1/delete' @{}
Check 'admin-category-delete-nonempty-blocked' ($r.Code -eq 200 -and $r.Content -match 'avtopalatki') ("HTTP " + $r.Code)
Expect 'admin-category-1-still-exists' (Try-Request $null 'GET' '/api/categories') 200 'avtopalatki'

# ---------- products CRUD ----------
$prodForm = @{
    name = 'Test Product'
    slug = 'test-product'
    sku = 'AK-TEST-1'
    categoryId = $catId
    shortDescription = 'Short test product'
    description = 'Full test description'
    price = '12345'
    oldPrice = '15000'
    stock = '5'
    active = 'true'
    featured = 'false'
}
$r = Form-Post $admin '/admin/products' $prodForm
Expect 'admin-product-create' $r 200 'Test Product'
$r = Try-Request $null 'GET' '/api/products/test-product'
Expect 'admin-product-created-api' $r 200 '"sku":"AK-TEST-1"'
$prodId = ''
if ($r.Content -match '"id":(\d+)') { $prodId = $Matches[1] }
Check 'admin-product-id' ($prodId -ne '') ("id=" + $prodId)

if ($prodId -ne '') {
    $prodForm['name'] = 'Test Product Updated'
    $prodForm['price'] = '15000'
    $r = Form-Post $admin ("/admin/products/" + $prodId) $prodForm
    Expect 'admin-product-update' $r 200 'Test Product Updated'
    Expect 'admin-product-updated-api' (Try-Request $null 'GET' '/api/products/test-product') 200 '"price":15000'
    Expect 'admin-product-public-page' (Try-Request $null 'GET' '/product/test-product') 200 'Test Product Updated'
    Expect 'admin-product-public-category' (Try-Request $null 'GET' '/product/test-product') 200 'test-cat'

    # validation error on edit: empty name
    $badForm = @{}
    foreach ($k in $prodForm.Keys) { $badForm[$k] = $prodForm[$k] }
    $badForm['name'] = ''
    $r = Form-Post $admin ("/admin/products/" + $prodId) $badForm
    Check 'admin-product-validation-keeps-form' ($r.Code -eq 200 -and $r.Content -match 'is-invalid') ("HTTP " + $r.Code)

    $r = Form-Post $admin ("/admin/products/" + $prodId + '/delete') @{}
    Expect 'admin-product-delete' $r 200 'admin-shell'
    Expect 'admin-product-deleted-api' (Try-Request $null 'GET' '/api/products/test-product') 404 ''
}

if ($catId -ne '') {
    $r = Form-Post $admin ("/admin/categories/" + $catId + '/delete') @{}
    Expect 'admin-category-delete' $r 200 'admin-shell'
    $r = Try-Request $null 'GET' '/api/categories'
    Check 'admin-category-deleted-api' ($r.Content -notmatch 'test-cat') ("HTTP " + $r.Code)
}

# ---------- order status ----------
$r = Try-Request $admin 'GET' '/admin/orders/1'
$orderNumber = ''
if ($r.Content -match '(AK-[0-9]{6}-[A-Z0-9]+)') { $orderNumber = $Matches[1] }
Check 'admin-order-number' ($orderNumber -ne '') ("number=" + $orderNumber)
$r = Form-Post $admin '/admin/orders/1/status' @{ status = 'CONFIRMED' }
Expect 'admin-order-status-post' $r 200 'value="CONFIRMED" selected'
if ($orderNumber -ne '') {
    Expect 'admin-order-status-api' (Try-Request $null 'GET' ('/api/orders/' + $orderNumber)) 200 '"status":"CONFIRMED"'
}
$r = Form-Post $admin '/admin/orders/1/status' @{ status = 'PAID' }
Expect 'admin-order-status-paid' $r 200 'value="PAID" selected'
if ($orderNumber -ne '') {
    Expect 'admin-order-paid-api' (Try-Request $null 'GET' ('/api/orders/' + $orderNumber)) 200 '"paymentStatus":"PAID"'
}
$r = Form-Post $admin '/admin/orders/1/status' @{ status = 'SHIPPED' }
Expect 'admin-order-status-shipped' $r 200 'value="SHIPPED" selected'
$r = Form-Post $admin '/admin/orders/1/status' @{ status = 'BOGUS' }
Check 'admin-order-status-invalid-400' ($r.Code -eq 400) ("HTTP " + $r.Code)

# ---------- quote status ----------
$r = Form-Post $admin '/admin/quotes/1/status' @{ status = 'IN_PROGRESS' }
Expect 'admin-quote-status-post' $r 200 'Quote Buyer'
Expect 'admin-quote-status-filter' (Try-Request $admin 'GET' '/admin/quotes?status=IN_PROGRESS') 200 'Quote Buyer'
$r = Form-Post $admin '/admin/quotes/1/status' @{ status = 'DONE' }
Expect 'admin-quote-status-done' $r 200 'admin-shell'
Expect 'admin-quote-status-done-filter' (Try-Request $admin 'GET' '/admin/quotes?status=DONE') 200 'Quote Buyer'

# ---------- logout ----------
$r = Form-Post $admin '/admin/logout' @{}
Check 'admin-logout' ($r.Code -eq 200 -and $r.Content -match 'name="username"') ("HTTP " + $r.Code)
$r = Try-Request $admin 'GET' '/admin'
Check 'admin-after-logout-guarded' ($r.Code -eq 200 -and $r.Content -match 'name="username"') ("HTTP " + $r.Code)

Write-Host ""
Write-Host ("SUMMARY pass={0} fail={1}" -f $script:pass, $script:fail)
if ($script:fail -gt 0) { Write-Host ("FAILED: " + ($script:failNames -join ', ')) }
