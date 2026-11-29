# Synthetic menu photos for the OCR benchmark (scripts/benchmark-menus.cjs).
# Windows only (System.Drawing). Run: powershell -ExecutionPolicy Bypass -File scripts/generate-menu-fixtures.ps1
Add-Type -AssemblyName System.Drawing
$root = Join-Path $PSScriptRoot '..\tests\fixtures\menus'
New-Item -ItemType Directory -Force -Path $root | Out-Null

# name, font, size, style(clean|photo|chalk|small), title, lines
$menus = @(
  @{ name='kr-latin'; font='Arial'; size=44; style='clean'; title='SEOUL KITCHEN'; lines=@('BIBIMBAP  12,000', 'Bulgogi  15,000', 'Kimchi Jjigae  9,000', 'Japchae  11,000', 'Soju  5,000') },
  @{ name='kr-hangul'; font='Malgun Gothic'; size=44; style='clean'; title='오늘의 메뉴'; lines=@('비빔밥  9,000원', '김치찌개  8,000원', '삼겹살 1인분  15,000원', '물냉면  10,000원', '공기밥  1,000원') },
  @{ name='vn'; font='Segoe UI'; size=42; style='clean'; title='QUÁN NGON'; lines=@('Bánh mì thịt  25k', 'Bún chả Hà Nội  45k', 'Gỏi cuốn  30k', 'Cơm tấm sườn  50k', 'Trà đá  5k') },
  @{ name='th-latin'; font='Georgia'; size=42; style='clean'; title='Bangkok Street'; lines=@('Tom Yum Goong  180', 'Green Curry  160', 'Som Tum  90', 'Khao Soi  120', 'Thai Iced Tea  60') },
  @{ name='th-thai'; font='Leelawadee UI'; size=46; style='clean'; title='เมนู'; lines=@('ต้มยำกุ้ง  180', 'ผัดกะเพรา  80', 'ข้าวซอย  90', 'ข้าวเหนียวมะม่วง  100', 'น้ำเปล่า  20') },
  @{ name='id'; font='Verdana'; size=40; style='clean'; title='WARUNG MAKAN'; lines=@('Nasi Goreng Spesial  35rb', 'Sate Ayam  30rb', 'Gado-Gado  25rb', 'Soto Ayam  28rb', 'Es Teh Manis  8rb') },
  @{ name='hu'; font='Times New Roman'; size=46; style='clean'; title='Étlap'; lines=@('Gulyásleves  2900 Ft', 'Csirkepaprikás  4200 Ft', 'Lecsó  3100 Ft', 'Lángos  1800 Ft', 'Hurka  3500 Ft') },
  @{ name='photo-mixed'; font='Arial'; size=40; style='photo'; title='NIGHT MARKET'; lines=@('PAD THAI  90', 'Pho Bo  65k', 'Rendang  45rb', 'Martabak Manis  30rb', 'Burger  9') },
  @{ name='chalkboard'; font='Comic Sans MS'; size=44; style='chalk'; title='Specials'; lines=@('Tteokbokki  7', 'Dakgalbi  14', 'Haemul Pajeon  13', 'Mie Goreng  10', 'Coffee  3') },
  @{ name='typos'; font='Arial'; size=42; style='clean'; title='MENU'; lines=@('Pad Tai  12', 'Bibimbab  13', 'Nasi Gorang  11', 'Bun Bo Hue  12', 'Langosh  8') },
  @{ name='small-print'; font='Arial'; size=22; style='small'; title='Lunch set'; lines=@('Banh Xeo  9', 'Massaman Curry  14', 'Bakso  8', 'Dobos Torta  6', 'Iced Tea  3') },
  @{ name='unsupported'; font='Arial'; size=44; style='clean'; title='DINER'; lines=@('Hamburger  12', 'Caesar Salad  10', 'Spaghetti  14', 'Fish and Chips  15', 'Coffee  3') }
)

foreach ($menu in $menus) {
  $w = 1200; $h = 900
  $bmp = [System.Drawing.Bitmap]::new($w, $h)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  switch ($menu.style) {
    'photo' { $g.Clear([System.Drawing.Color]::FromArgb(214, 202, 178)); $ink = [System.Drawing.Color]::FromArgb(92, 80, 66) }
    'chalk' { $g.Clear([System.Drawing.Color]::FromArgb(38, 44, 40)); $ink = [System.Drawing.Color]::FromArgb(236, 236, 228) }
    default { $g.Clear([System.Drawing.Color]::FromArgb(255, 253, 247)); $ink = [System.Drawing.Color]::FromArgb(30, 28, 26) }
  }
  if ($menu.style -eq 'photo') {
    # Uneven lighting: a dark vignette from the right edge.
    $rect = [System.Drawing.Rectangle]::new(0, 0, $w, $h)
    $shade = [System.Drawing.Drawing2D.LinearGradientBrush]::new($rect, [System.Drawing.Color]::FromArgb(0, 0, 0, 0), [System.Drawing.Color]::FromArgb(110, 40, 30, 20), 0.0)
    $g.FillRectangle($shade, $rect); $shade.Dispose()
  }
  $angle = @{ clean = 0; small = 0; photo = 3.0; chalk = -2.5 }[$menu.style]
  $g.TranslateTransform($w / 2, $h / 2); $g.RotateTransform($angle); $g.TranslateTransform(-$w / 2, -$h / 2)
  $brush = [System.Drawing.SolidBrush]::new($ink)
  $titleFont = [System.Drawing.Font]::new($menu.font, $menu.size * 1.2, [System.Drawing.FontStyle]::Bold)
  $font = [System.Drawing.Font]::new($menu.font, $menu.size, [System.Drawing.FontStyle]::Regular)
  $g.DrawString($menu.title, $titleFont, $brush, 80, 60)
  $y = 60 + $menu.size * 2.6
  foreach ($line in $menu.lines) { $g.DrawString($line, $font, $brush, 80, $y); $y += $menu.size * 2.0 }
  $g.Dispose()
  if ($menu.style -eq 'photo' -or $menu.style -eq 'chalk') {
    # Soften like a phone photo: downscale then upscale, plus sensor-like noise.
    $small = [System.Drawing.Bitmap]::new([int]($w * 0.45), [int]($h * 0.45))
    $gs = [System.Drawing.Graphics]::FromImage($small); $gs.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBilinear
    $gs.DrawImage($bmp, 0, 0, $small.Width, $small.Height); $gs.Dispose()
    $gb = [System.Drawing.Graphics]::FromImage($bmp); $gb.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBilinear
    $gb.DrawImage($small, 0, 0, $w, $h); $gb.Dispose(); $small.Dispose()
    $rand = [System.Random]::new(7)
    for ($i = 0; $i -lt 60000; $i++) {
      $x = $rand.Next($w); $yy = $rand.Next($h); $c = $bmp.GetPixel($x, $yy); $d = $rand.Next(-28, 29)
      $bmp.SetPixel($x, $yy, [System.Drawing.Color]::FromArgb([Math]::Max(0, [Math]::Min(255, $c.R + $d)), [Math]::Max(0, [Math]::Min(255, $c.G + $d)), [Math]::Max(0, [Math]::Min(255, $c.B + $d))))
    }
  }
  $bmp.Save((Join-Path $root "$($menu.name).png"), [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose(); $font.Dispose(); $titleFont.Dispose(); $brush.Dispose()
}
Write-Output "Wrote $($menus.Count) menus to $root"
