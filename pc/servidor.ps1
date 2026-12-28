$porta = 8080
$raiz = (Resolve-Path (Join-Path $PSScriptRoot '..\docs')).Path
$tipos = @{ '.html'='text/html; charset=utf-8'; '.zip'='application/zip'; '.js'='text/javascript'; '.css'='text/css'; '.json'='application/json'; '.png'='image/png'; '.svg'='image/svg+xml'; '.mp3'='audio/mpeg'; '.jpg'='image/jpeg'; '.webp'='image/webp'; '.webmanifest'='application/manifest+json'; '.apk'='application/vnd.android.package-archive' }
$l = New-Object System.Net.HttpListener
$l.Prefixes.Add("http://localhost:$porta/")
try { $l.Start() } catch { Write-Host "Nao consegui abrir a porta $porta (ja em uso?)"; pause; exit }
Write-Host "Resenha rodando em http://localhost:$porta  (feche esta janela para parar)"
Start-Process "http://localhost:$porta"
while ($l.IsListening) {
  $c = $l.GetContext()
  try {
    $p = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath.TrimStart('/'))
    if ($p -eq '') { $p = 'index.html' }
    $f = Join-Path $raiz $p
    if ((Test-Path $f -PathType Leaf) -and ((Resolve-Path $f).Path.StartsWith($raiz + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase))) {
      $b = [IO.File]::ReadAllBytes($f)
      $e = [IO.Path]::GetExtension($f).ToLower()
      $c.Response.ContentType = if ($tipos.ContainsKey($e)) { $tipos[$e] } else { 'application/octet-stream' }
      $c.Response.Headers.Add('Cache-Control','no-store')
      $c.Response.ContentLength64 = $b.Length
      $c.Response.OutputStream.Write($b, 0, $b.Length)
    } else { $c.Response.StatusCode = 404 }
  } catch { $c.Response.StatusCode = 500 }
  $c.Response.Close()
}
