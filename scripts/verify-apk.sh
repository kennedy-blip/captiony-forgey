#!/usr/bin/env bash
set -euo pipefail
apk="${1:?Usage: verify-apk.sh <apk> <output report>}"
report="${2:?Usage: verify-apk.sh <apk> <output report>}"
: "${ANDROID_HOME:?ANDROID_HOME must point to Android SDK}"
build_tools="${ANDROID_HOME}/build-tools/34.0.0"
"${build_tools}/apksigner" verify --verbose --print-certs "$apk" > /tmp/caption-forge-signature.txt
"${build_tools}/aapt" dump badging "$apk" > /tmp/caption-forge-badging.txt
grep -F "package: name='com.captionforge.app'" /tmp/caption-forge-badging.txt
"${build_tools}/aapt" dump permissions "$apk" > /tmp/caption-forge-permissions.txt
if grep -E 'android.permission.(INTERNET|REQUEST_INSTALL_PACKAGES|MANAGE_EXTERNAL_STORAGE|READ_EXTERNAL_STORAGE|WRITE_EXTERNAL_STORAGE|CAMERA|RECORD_AUDIO)' /tmp/caption-forge-permissions.txt; then
  echo 'Forbidden permission found in APK' >&2; exit 1
fi
node - "$apk" "$report" <<'NODE'
const fs = require('node:fs');
const crypto = require('node:crypto');
const [apk, report] = process.argv.slice(2);
const data = fs.readFileSync(apk);
const signature = fs.readFileSync('/tmp/caption-forge-signature.txt', 'utf8');
const match = signature.match(/Signer #1 certificate SHA-256 digest: ([0-9a-f]+)/i);
if (!match) throw new Error('Could not read APK signing certificate digest');
fs.writeFileSync(report, JSON.stringify({verified:true,applicationId:'com.captionforge.app',sha256:crypto.createHash('sha256').update(data).digest('hex'),fileSizeBytes:data.length,certificateSha256:match[1],apksignerExitCode:0,verifiedAtUtc:new Date().toISOString(),buildVariant:'debug'},null,2)+'\n');
NODE
