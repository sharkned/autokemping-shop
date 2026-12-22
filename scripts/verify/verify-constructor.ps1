$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$base = 'http://localhost:8080'
$pass = 0; $fail = 0
function Check($name, $cond) {
    if ($cond) { $script:pass++; Write-Output "PASS  $name" }
    else { $script:fail++; Write-Output "FAIL  $name" }
}
$c = Invoke-WebRequest -UseBasicParsing "$base/constructor"
Check 'constructor 200' ($c.StatusCode -eq 200)
Check 'canvas present' ($c.Content -match 'id="constructorCanvas"')
Check 'constructor.js included' ($c.Content -match '/js/constructor.js')
Check 'car options' (($c.Content -match 'value="suv"') -and ($c.Content -match 'value="offroad"') -and ($c.Content -match 'value="wagon"'))
Check 'tent options from DB' (($c.Content -match 'value="skycamp"') -and ($c.Content -match 'value="lite"'))
Check 'awning options' (($c.Content -match 'value="shadow"') -and ($c.Content -match 'value="quick"'))
Check 'kit checkboxes' (($c.Content -match 'data-opt="kitchen"') -and ($c.Content -match 'data-opt="platform"') -and ($c.Content -match 'data-opt="power"') -and ($c.Content -match 'data-opt="fridge"'))
Check 'crossbars data-id set' ($c.Content -match 'data-crossbars-id="\d+"')
Check 'default total 367 000' ($c.Content -match '367 000')
Check 'nav link' ($c.Content -match 'href="/constructor"')
Check 'fallback block' ($c.Content -match 'id="constructorFallback"')
$j = Invoke-WebRequest -UseBasicParsing "$base/js/constructor.js"
Check 'constructor.js 200' ($j.StatusCode -eq 200 -and $j.RawContentLength -gt 30000)
$t = Invoke-WebRequest -UseBasicParsing "$base/js/vendor/three.module.min.js"
Check 'three.js vendor 200' ($t.StatusCode -eq 200 -and $t.RawContentLength -eq 687458)
$h = Invoke-WebRequest -UseBasicParsing "$base/"
Check 'home nav link' ($h.Content -match 'href="/constructor"')
Check 'home promo link' ($h.Content -match 'btn-ember" href="/constructor"')
$p = Invoke-WebRequest -UseBasicParsing "$base/api/products?size=1"
Check 'api total 12' ($p.Content -match '"total":\s*12')
$api = Invoke-WebRequest -UseBasicParsing "$base/api/products?size=50" | ConvertFrom-Json
$list = $api.content
if (-not $list) { $list = $api.items }
$sky = $list | Where-Object { $_.slug -eq 'skycamp-2' } | Select-Object -First 1
Check 'skycamp product found in api' ($sky -ne $null)
if ($sky) {
    $comment = 'Kit from 3D test'
    $url = "$base/quote?product=" + $sky.id + "&comment=" + [uri]::EscapeDataString($comment)
    $q = Invoke-WebRequest -UseBasicParsing $url
    Check 'quote 200' ($q.StatusCode -eq 200)
    Check 'quote prefill comment' ($q.Content -match $comment)
    Check 'quote product preselected' ($q.Content -match 'SkyCamp')
}
Write-Output ("RESULT pass=$pass fail=$fail")
