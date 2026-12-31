#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
: "${ANDROID_HOME:?Set ANDROID_HOME to the Android SDK}"
BT="${BUILD_TOOLS:-$ANDROID_HOME/build-tools/36.0.0}"
JAR="${ANDROID_JAR:-$ANDROID_HOME/platforms/android-36/android.jar}"
MAIN="$PWD/app/src/main"
B="$PWD/build/cli"
mkdir -p "$B"
OUT=$(mktemp -d "$B/run.XXXXXX")
mkdir -p "$OUT/classes"
"$BT/aapt2" compile --dir "$MAIN/res" -o "$OUT/res.zip"
sed 's/<manifest /<manifest package="app.gre.trek" /' "$MAIN/AndroidManifest.xml" > "$OUT/AndroidManifest.xml"
"$BT/aapt2" link -I "$JAR" -o "$OUT/raw.apk" --manifest "$OUT/AndroidManifest.xml" -A "$MAIN/assets" --min-sdk-version 28 --target-sdk-version 36 --version-code 3 --version-name 1.2 "$OUT/res.zip"
java -m jdk.compiler/com.sun.tools.javac.Main -source 8 -target 8 -Xlint:-options -bootclasspath "$JAR:$BT/core-lambda-stubs.jar" -encoding UTF-8 -d "$OUT/classes" "$MAIN/java/app/gre/trek/MainActivity.java"
"$BT/d8" --release --min-api 28 --lib "$JAR" --output "$OUT" "$OUT"/classes/app/gre/trek/*.class
(cd "$OUT"; zip -q raw.apk classes.dex)
"$BT/zipalign" -f -p 4 "$OUT/raw.apk" "$OUT/aligned.apk"
: "${TREK_KEY:?Set TREK_KEY to the path of your signing keystore}"
: "${TREK_PASS:?Set TREK_PASS to the signing password}"
"$BT/apksigner" sign --ks "$TREK_KEY" --ks-pass env:TREK_PASS --key-pass env:TREK_PASS --out "$B/PandaDrill.apk" "$OUT/aligned.apk"
"$BT/apksigner" verify --verbose --print-certs "$B/PandaDrill.apk"
"$BT/zipalign" -c 4 "$B/PandaDrill.apk"
"$BT/aapt" dump badging "$B/PandaDrill.apk" | head -15
