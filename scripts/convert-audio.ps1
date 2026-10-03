# Converts the source recordings in .docs/media into the app's audio assets. Needs ffmpeg on PATH.
# Usage: powershell -ExecutionPolicy Bypass -File scripts/convert-audio.ps1
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$src = "$root\.docs\media"
$out = "$root\assets\audio"

# Bells: WAV because iOS notification sounds can't be mp3 and must be under 30 s.
# Mapped by pitch: bell-4 is lowest (gong), bell-3 is ~320 Hz (bowl), bell-2 is ~580 Hz (chime).
$bells = @{ 'bell-3.wav' = 'bowl.wav'; 'bell-4.wav' = 'gong.wav'; 'bell-2.wav' = 'chime.wav' }
foreach ($name in $bells.Keys) {
  ffmpeg -v error -y -i "$src\$name" -ac 1 -ar 44100 -af 'loudnorm=I=-18:TP=-1.5:LRA=11' -sample_fmt s16 "$out\$($bells[$name])"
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
