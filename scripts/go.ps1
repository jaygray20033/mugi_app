$ErrorActionPreference='Stop'
$go=(Invoke-RestMethod 'https://go.dev/dl/?mode=json')[0].files | Where-Object filename -Like '*windows-amd64.zip'
curl.exe -fsSL --retry 3 "https://dl.google.com/go/$($go.filename)" -o .tools/go.zip
if((Get-FileHash .tools/go.zip).Hash -ne $go.sha256){throw 'checksum'}
tar -xf .tools/go.zip -C .tools
.tools/go/bin/go version
