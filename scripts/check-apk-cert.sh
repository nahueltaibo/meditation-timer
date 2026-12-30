#!/usr/bin/env bash
# Fails unless an APK is signed only with the expected certificate, so an APK that Play could never update isn't published.
# Usage: check-apk-cert.sh <apk> <sha256>   The fingerprint can be pasted from Play Console, colons and all.
set -euo pipefail
apk=$1
expected=$(tr -d ': \n' <<< "$2" | tr 'A-F' 'a-f')
[[ $expected =~ ^[0-9a-f]{64}$ ]] || { echo "::error::PLAY_APP_SIGNING_SHA256 is not a SHA-256 fingerprint."; exit 1; }

apksigner=$(command -v apksigner || ls "${ANDROID_HOME:?}"/build-tools/*/apksigner | sort -V | tail -1)
certs=$("$apksigner" verify --print-certs "$apk")
actual=$(sed -n 's/.*certificate SHA-256 digest: *//p' <<< "$certs" | sort -u)
if [ "$actual" != "$expected" ]; then
  echo "::error::The APK is signed with ${actual:-no certificate}, but Play's app signing key is $expected. Play could not update this APK."
  exit 1
fi
echo "The APK is signed with Play's app signing key ($expected)."
