#!/bin/bash
# Monta o "Uso do Claude.app" (Apple Silicon + Intel) em mac/build/ e o zip pro release.
# Não instala nada: pra usar, arraste o app pra pasta Aplicativos.
set -e
cd "$(dirname "$0")"
APP="build/Uso do Claude.app"
rm -rf build && mkdir -p "$APP/Contents/MacOS"
T=$(mktemp -d)
for arq in arm64 x86_64; do
  swiftc -O -swift-version 5 -parse-as-library -target $arq-apple-macos13 main.swift -o "$T/$arq" 2> >(grep -v CompatibilityPacks >&2)
done
lipo -create "$T/arm64" "$T/x86_64" -output "$APP/Contents/MacOS/UsoClaude"
rm -rf "$T"
cat > "$APP/Contents/Info.plist" <<'PL'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>CFBundleName</key><string>Uso do Claude</string>
  <key>CFBundleDisplayName</key><string>Uso do Claude</string>
  <key>CFBundleIdentifier</key><string>io.github.italomt.uso-claude</string>
  <key>CFBundleExecutable</key><string>UsoClaude</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>1.0</string>
  <key>CFBundleVersion</key><string>1</string>
  <key>LSUIElement</key><true/>
  <key>LSMinimumSystemVersion</key><string>13.0</string>
</dict></plist>
PL
codesign --force -s - "$APP"
ditto -c -k --keepParent "$APP" "build/Uso-do-Claude-mac.zip"
echo "Pronto: $(pwd)/build/Uso-do-Claude-mac.zip"
