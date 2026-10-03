# Converts the source recordings in .docs/media into the app's audio assets. Needs ffmpeg on PATH.
# Usage: powershell -ExecutionPolicy Bypass -File scripts/convert-audio.ps1
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$src = "$root\.docs\media"
$out = "$root\assets\audio"

# Bells: WAV because iOS notification sounds can't be mp3 and must be under 30 s.
# Mapped by pitch: bell-4 is lowest (gong), bell-3 is ~320 Hz (bowl), bell-2 is ~580 Hz (chime).
# Levels match on each strike as a phone speaker plays it (above ~300 Hz), so switching bells keeps the volume.
$bellTarget = -17  # LUFS, loudest 3 s window
$bells = @(
  @{ src = 'bell-3.wav'; out = 'bowl.wav'; pre = 'anull' },
  # Phones can't play the gong's sub-100 Hz rumble, and it eats the headroom the strike needs.
  @{ src = 'bell-4.wav'; out = 'gong.wav'; pre = 'highpass=f=100' },
  @{ src = 'bell-2.wav'; out = 'chime.wav'; pre = 'anull' }
)
function PhoneLoudness($file) {
  $ErrorActionPreference = 'Continue'  # ffmpeg logs to stderr
  $log = ffmpeg -hide_banner -nostats -i $file -af 'highpass=f=300,ebur128' -f null - 2>&1 | Out-String
  ([regex]::Matches($log, 'S:\s*(-?[\d.]+)') | ForEach-Object { [double]$_.Groups[1].Value } | Measure-Object -Maximum).Maximum
}
foreach ($b in $bells) {
  # Measure the mono mix itself: measuring the stereo source reads differently.
  $mono = "$env:TEMP\$($b.out)"
  ffmpeg -v error -y -i "$src\$($b.src)" -af $b.pre -ac 1 -ar 44100 -c:a pcm_f32le $mono
  $gain = $bellTarget - (PhoneLoudness $mono)
  ffmpeg -v error -y -i $mono -af "volume=${gain}dB,alimiter=limit=0.89:level=false" -sample_fmt s16 "$out\$($b.out)"
  Remove-Item $mono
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
