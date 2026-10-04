# Converts the source recordings in .docs/media into the app's audio assets. Needs ffmpeg on PATH.
# Usage: powershell -ExecutionPolicy Bypass -File scripts/convert-audio.ps1
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$src = "$root\.docs\media"
$out = "$root\assets\audio"

# Bells: WAV because iOS notification sounds can't be mp3 and must be under 30 s.
# Mapped by pitch: bell-3 is G4 (bowl), bell-5 is C4 (lowest, gong), bell-1 is ~2.1 kHz (chime).
# Each is cut to 10 s, fading out over the last 3 s so it never stops abruptly.
$bells = @{ 'bell-3.mp3' = 'bowl.wav'; 'bell-5.mp3' = 'gong.wav'; 'bell-1.wav' = 'chime.wav' }
function Measure-Bell($file) {
  $ErrorActionPreference = 'Continue'  # ffmpeg logs to stderr
  $log = ffmpeg -hide_banner -nostats -i $file -af 'highpass=f=300,ebur128' -f null - 2>&1 | Out-String
  $loud = ([regex]::Matches($log, 'S:\s*(-?[\d.]+)') | ForEach-Object { [double]$_.Groups[1].Value } | Measure-Object -Maximum).Maximum
  # volumedetect clips readings at 0 dB; the sources peak above it.
  $log = ffmpeg -hide_banner -nostats -i $file -af 'ebur128=peak=sample' -f null - 2>&1 | Out-String
  $peak = [double]([regex]::Match($log, 'Peak:\s+(-?[\d.]+) dBFS').Groups[1].Value)
  @{ loud = $loud; peak = $peak }
}
# Measure the mono mix itself: measuring the stereo source reads differently.
$cut = @{}
foreach ($name in $bells.Keys) {
  $mono = "$env:TEMP\$($bells[$name])"
  ffmpeg -v error -y -i "$src\$name" -af 'atrim=0:10,afade=t=out:st=7:d=3' -ac 1 -ar 44100 -c:a pcm_f32le $mono
  $cut[$name] = @{ file = $mono } + (Measure-Bell $mono)
}
# Level the strikes as a phone speaker plays them (above ~300 Hz), so switching bells keeps the volume.
# The target is the loudest level every bell reaches with peaks under -1 dBFS, so nothing needs limiting.
$target = ($cut.Values | ForEach-Object { -1 - ($_.peak - $_.loud) } | Measure-Object -Minimum).Minimum
# Matched levels still left the gong sounding loud by ear; this scales it down.
$trim = @{ 'gong.wav' = 0.9 }
foreach ($name in $bells.Keys) {
  $gain = $target - $cut[$name].loud
  $scale = if ($trim[$bells[$name]]) { $trim[$bells[$name]] } else { 1 }
  ffmpeg -v error -y -i $cut[$name].file -af "volume=${gain}dB,volume=$scale" -sample_fmt s16 "$out\$($bells[$name])"
  Remove-Item $cut[$name].file
}

# Ambient: a 90 s cut starting at 5 s, with the following 5 s crossfaded into its head so the loop is seamless.
$loop = 90; $fade = 5; $start = 5
$filter = "[0]atrim=${start}:$($start + $loop + $fade),asetpts=N/SR/TB,asplit[a][b];" +
  "[a]atrim=0:${loop},asetpts=N/SR/TB,afade=t=in:d=${fade}[main];" +
  "[b]atrim=${loop}:$($loop + $fade),asetpts=N/SR/TB,afade=t=out:d=${fade}[tail];" +
  "[main][tail]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-24:TP=-2:LRA=7[out]"
foreach ($name in 'rain', 'ocean', 'brown-noise', 'stream') {
  ffmpeg -v error -y -i "$src\$name.mp3" -filter_complex $filter -map '[out]' -ac 1 -ar 44100 -c:a aac -b:a 128k "$out\$name.m4a"
}
