Add-Type -AssemblyName System.Drawing
foreach($size in 192,512){
 $bmp=[Drawing.Bitmap]::new($size,$size)
 $g=[Drawing.Graphics]::FromImage($bmp)
 $g.SmoothingMode='AntiAlias'
 $g.ScaleTransform($size/100,$size/100)
 $g.Clear([Drawing.ColorTranslator]::FromHtml('#173c39'))
 $g.FillEllipse([Drawing.Brushes]::Coral,34,18,32,32)
 $g.FillPolygon([Drawing.Brushes]::Ivory,[Drawing.Point[]]@('17,72','43,38','56,54','65,43','84,72'))
 $bmp.Save("$pwd/web/$size.png",[Drawing.Imaging.ImageFormat]::Png)
 $g.Dispose()
 $bmp.Dispose()
}
