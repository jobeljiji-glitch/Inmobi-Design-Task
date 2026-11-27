# Downloads the four product packshots into public/img/products (run from the repo root).
$ErrorActionPreference = "Stop"
$dest = "public/img/products"
$ua = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36"
$items = [ordered]@{
  "j1.jpg" = "https://assets.myntassets.com/h_1440,q_90,w_1080/v1/assets/images/2025/OCTOBER/6/ymwG3J5Y_2627d4070d6e493a88abdfce71019257.jpg"
  "j2.jpg" = "https://assets.myntassets.com/h_1440,q_90,w_1080/v1/assets/images/2026/JULY/31/l0Qizy7t_1b1328a6000e42b2b44414b793130d35.jpg"
  "j3.jpg" = "https://assets.myntassets.com/h_1440,q_90,w_1080/v1/assets/images/31957836/2024/12/13/7895da5c-187e-45e2-a869-a83f440626441734085691184FabindiaBlackWoolWovenNehruJacket1.jpg"
  "r1.jpg" = "https://rukminim2.flixcart.com/image/832/1110/xif0q/jacket/i/n/d/42-1-no-vastraavs4401-vastraa-fusion-original-imahgffuyzdccp95.jpeg?q=90"
}
foreach ($name in $items.Keys) {
  Invoke-WebRequest -Uri $items[$name] -OutFile (Join-Path $dest $name) -UserAgent $ua
  Write-Host ("saved {0} ({1:N0} KB)" -f $name, ((Get-Item (Join-Path $dest $name)).Length / 1KB))
}
