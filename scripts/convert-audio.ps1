# Converts the source recordings in .docs/media into the app's audio assets. Needs ffmpeg on PATH.
# Usage: powershell -ExecutionPolicy Bypass -File scripts/convert-audio.ps1
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$src = "$root\.docs\media"
$out = "$root\assets\audio"

# Bells are mastered by hand (cut, fade, levels) and copied as-is.
# They stay WAV because iOS notification sounds can't be mp3 and must be under 30 s.
foreach ($name in 'bowl', 'gong', 'chime') {
  Copy-Item "$src\$name.wav" "$out\$name.wav"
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
