$ErrorActionPreference = 'Continue'
$base = 'http://localhost:8080'
$tmp = $env:TEMP
$jar = Join-Path $tmp 'admin-cookies.txt'
$png = Join-Path $tmp 'test-upload.png'
$txt = Join-Path $tmp 'test-upload.txt'
$script:pass = 0
$script:fail = 0

function Check([string]$name, [bool]$ok, [string]$detail) {
    if ($ok) { $script:pass++; Write-Host ("PASS  {0}  [{1}]" -f $name, $detail) }
    else { $script:fail++; Write-Host ("FAIL  {0}  [{1}]" -f $name, $detail) }
}
function Get-Token {
    $line = Select-String -Path $jar -Pattern 'XSRF-TOKEN' | Select-Object -First 1
    if ($line) { return ($line.Line -split "`t")[-1] }
    return ''
}

Remove-Item $jar -ErrorAction SilentlyContinue
[IO.File]::WriteAllBytes($png, [Convert]::FromBase64String('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='))
Set-Content -Path $txt -Value 'not an image' -Encoding ASCII

# 1. login
$code = & curl.exe -s -o NUL -w "%{http_code}" -c $jar "$base/admin/login"
$tok = Get-Token
Check 'upload-login-page' ($code -eq '200' -and $tok.Length -gt 10) ("http=$code tokenLen=" + $tok.Length)
$code = & curl.exe -s -o NUL -w "%{http_code}" -c $jar -b $jar --data-urlencode "username=admin" --data-urlencode "password=admin123" --data-urlencode "_csrf=$tok" "$base/admin/login"
Check 'upload-login-post' ($code -eq '302') ("http=$code")
# после входа Spring меняет CSRF-токен — забираем свежий cookie обычным GET
$code = & curl.exe -s -o NUL -w "%{http_code}" -c $jar -b $jar "$base/admin/products"
$tok = Get-Token
Check 'upload-login-token' ($tok.Length -gt 10 -and $code -eq '200') ("tokenLen=" + $tok.Length + " http=$code")

# 2. create product with PNG image (multipart)
$code = & curl.exe -s -o NUL -w "%{http_code}" -c $jar -b $jar -F "name=Upload Product" -F "slug=upload-product" -F "sku=AK-UP-1" -F "categoryId=1" -F "shortDescription=With image" -F "description=Desc" -F "price=999" -F "stock=2" -F "active=true" -F "_csrf=$tok" -F "image=@$png;type=image/png" "$base/admin/products"
Check 'upload-product-create' ($code -eq '302') ("http=$code")

$api = & curl.exe -s "$base/api/products/upload-product"
$imageUrl = ''
$prodId = ''
if ($api -match '"imageUrl":"([^"]+)"') { $imageUrl = $Matches[1] }
if ($api -match '"id":(\d+)') { $prodId = $Matches[1] }
Check 'upload-product-has-upload-url' ($imageUrl -match '^/uploads/[0-9a-f\-]+\.png$') ("imageUrl=$imageUrl id=$prodId")

if ($imageUrl -ne '') {
    $res = & curl.exe -s -o NUL -w "%{http_code} %{content_type}" "$base$imageUrl"
    Check 'upload-image-served' ($res -match '^200 image/png') ("$res")
}

# 3. invalid file type rejected
$code = & curl.exe -s -o NUL -w "%{http_code}" -c $jar -b $jar -F "name=Bad Upload Product" -F "slug=bad-upload-product" -F "price=10" -F "stock=1" -F "active=true" -F "_csrf=$tok" -F "image=@$txt;type=text/plain" "$base/admin/products"
$badApi = & curl.exe -s -o NUL -w "%{http_code}" "$base/api/products/bad-upload-product"
Check 'upload-invalid-type-rejected' ($code -eq '200' -and $badApi -eq '404') ("formHttp=$code productApiHttp=$badApi")

# 4. delete product -> uploaded file removed
if ($prodId -ne '') {
    $code = & curl.exe -s -o NUL -w "%{http_code}" -c $jar -b $jar -X POST --data-urlencode "_csrf=$tok" "$base/admin/products/$prodId/delete"
    Check 'upload-product-delete' ($code -eq '302') ("http=$code")
    $apiCode = & curl.exe -s -o NUL -w "%{http_code}" "$base/api/products/upload-product"
    Check 'upload-product-gone' ($apiCode -eq '404') ("apiHttp=$apiCode")
    if ($imageUrl -ne '') {
        $imgCode = & curl.exe -s -o NUL -w "%{http_code}" "$base$imageUrl"
        Check 'upload-file-removed-after-delete' ($imgCode -eq '404') ("imgHttp=$imgCode")
    }
}

Write-Host ""
Write-Host ("SUMMARY pass={0} fail={1}" -f $script:pass, $script:fail)
