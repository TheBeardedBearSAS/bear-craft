#!/usr/bin/env bash
# Builds and opens the mobile examples written in the documentation for the iOS simulator, without signing.
# Usage: ios-check.sh flutter|reactnative|tauri
# Needs a macOS runner with Xcode, Node >= 22.13, CocoaPods and Homebrew; rustup for tauri.
# Versions follow config/versions.yaml: Flutter 3.50, React Native 0.88 (Expo SDK 58), Tauri 2.13, Rust 1.100.
set -euo pipefail

readonly FLUTTER_VERSION="${FLUTTER_VERSION:-3.50.4}"
readonly EXPO_SDK="58"
readonly TAURI_VERSION="2.13"
readonly RUST_VERSION="1.100"
readonly WORK="${IOS_CHECK_DIR:-$HOME/ios-check}"
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
readonly REPO
readonly EXTRACT="$REPO/scripts/mobile/extract-doc-blocks.mjs"

# tauri-cli only accepts true/false
export CI=true
# packages are only unpacked: none of them needs its install scripts here
export npm_config_ignore_scripts=true

step() { printf '\n==> %s\n' "$*"; }

fresh_dir() {
  mkdir -p "$WORK"
  mktemp -d "$WORK/$1.XXXXXX"
}

# Opens the application in a simulator: a missing native module or command only fails at runtime.
open_app() {
  local app="$1" name="$2" id udid
  [[ -d "$app" ]] || { echo "ERROR: application not found: $app" >&2; return 1; }
  step "open ${app##*/} in the simulator"
  id="$(/usr/libexec/PlistBuddy -c 'Print CFBundleIdentifier' "$app/Info.plist")"
  udid="$(xcrun simctl list devices available -j | node -e '
    const { devices } = JSON.parse(require("fs").readFileSync(0));
    console.log(Object.values(devices).flat().filter((d) => d.name.startsWith("iPhone")).pop().udid)')"
  xcrun simctl boot "$udid" || true
  xcrun simctl bootstatus "$udid" -b >/dev/null
  # enrolls a fingerprint or a face, otherwise biometrics are never available
  xcrun simctl spawn "$udid" notifyutil -s com.apple.BiometricKit.enrollmentChanged 1
  xcrun simctl spawn "$udid" notifyutil -p com.apple.BiometricKit.enrollmentChanged
  xcrun simctl install "$udid" "$app"
  xcrun simctl launch "$udid" "$id"
  sleep 30
  mkdir -p "$WORK/screenshots"
  xcrun simctl io "$udid" screenshot "$WORK/screenshots/$name.png"
  if ! xcrun simctl spawn "$udid" launchctl list | grep -F "$id"; then
    echo "ERROR: $id is no longer running" >&2
    return 1
  fi
}

check_flutter() {
  local dir
  dir="$(fresh_dir flutter)"
  step "Flutter ${FLUTTER_VERSION}"
  git clone --quiet --depth 1 --branch "$FLUTTER_VERSION" https://github.com/flutter/flutter.git "$dir/sdk"
  export PATH="$dir/sdk/bin:$PATH"
  flutter --version

  cd "$dir"
  flutter create --org com.company my_app
  cd my_app
  flutter pub add dev:build_runner
  flutter pub get
  dart run build_runner build --delete-conflicting-outputs

  step "flutter build ios --simulator (debug: the simulator has no release mode)"
  flutter build ios --simulator
  open_app build/ios/iphonesimulator/Runner.app flutter

  step "documented obfuscated build, unsigned device target"
  flutter build ios --release --no-codesign --obfuscate --split-debug-info=build/ios/symbols
  ls build/ios/symbols
}

write_reactnative_sources() {
  node "$EXTRACT" "$REPO/Dev/i18n/en/ReactNative/commands/native-module.md" . \
    ModuleName=Biometrics moduleName=biometrics "AppName=$1" package=company.myapp modulename=biometrics
  node "$EXTRACT" "$REPO/Dev/i18n/en/ReactNative/rules/12-performance.md" . --only components/AnimatedBox.tsx
  cat >"App.tsx" <<'APP'
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { createMMKV } from 'react-native-mmkv';
import { AnimatedBox } from './components/AnimatedBox';
import { NativeBiometrics } from './src/native/Biometrics/NativeModule';

const storage = createMMKV();
storage.set('check', 'mmkv-ok');

export default function App() {
  const [biometrics, setBiometrics] = useState('...');
  const [error, setError] = useState<Error>();
  useEffect(() => {
    // Direct call: isSupported() of the example turns every error into false.
    (async () => setBiometrics(String(await NativeBiometrics.isSupported())))().catch(setError);
  }, []);
  // closes the application, so that the check fails
  if (error) throw error;
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>{`${storage.getString('check')} biometrics=${biometrics}`}</Text>
      <AnimatedBox />
    </View>
  );
}
APP
}

check_reactnative() {
  local dir app ios_dir name
  dir="$(fresh_dir reactnative)"
  cd "$dir"
  step "Expo SDK ${EXPO_SDK} application"
  npm install --ignore-scripts --prefix "$dir/tools" create-expo-app@5 expo-doctor
  export PATH="$PWD/my-app/node_modules/.bin:$dir/tools/node_modules/.bin:$PATH"
  # without this variable, create-expo-app picks yarn when it is installed
  npm_config_user_agent=npm create-expo-app my-app --template "blank-typescript@sdk-${EXPO_SDK}"
  cd my-app
  expo install react-native-reanimated react-native-worklets
  npm install --ignore-scripts react-native-mmkv react-native-nitro-modules
  npm install --ignore-scripts --save-dev @types/jest
  node -e '
    const fs = require("fs");
    const p = require("./package.json");
    p.codegenConfig = { name: "BiometricsSpecs", type: "modules", jsSrcsDir: "src/specs" };
    fs.writeFileSync("package.json", JSON.stringify(p, null, 2));
  '

  step "expo prebuild -p ios"
  expo prebuild -p ios --no-install

  app="$(basename ios/*.xcodeproj .xcodeproj)"
  ios_dir="ios/$app"

  step "documented native module and animation"
  write_reactnative_sources "$app"
  tsc --noEmit --types jest
  expo-doctor
  printf '\n#import "Biometrics-Bridging-Header.h"\n' >>"$ios_dir/$app-Bridging-Header.h"
  export GEM_HOME="$dir/gems"
  gem install --no-document xcodeproj
  ruby - "$app" <<'RUBY'
require 'xcodeproj'
app = ARGV.fetch(0)
project = Xcodeproj::Project.open("ios/#{app}.xcodeproj")
target = project.targets.find { |t| t.name == app } or abort "target #{app} not found"
group = project.main_group.find_subpath(app, false) or abort "group #{app} not found"
Dir.glob("ios/#{app}/Biometrics.{swift,m,mm}").each do |source|
  file = group.new_file(File.basename(source))
  file.set_path("#{app}/#{File.basename(source)}")
  file.source_tree = 'SOURCE_ROOT'
  target.add_file_references([file])
end
project.save
RUBY
  unset GEM_HOME
  (cd ios && pod install)

  step "xcodebuild for the simulator, unsigned"
  name="$app"
  xcodebuild -workspace "ios/$name.xcworkspace" -scheme "$name" -configuration Release \
    -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' \
    -derivedDataPath "$dir/derived" CODE_SIGNING_ALLOWED=NO build >"$dir/xcodebuild.log" 2>&1 || {
    grep -E 'error:|\*\* BUILD FAILED' "$dir/xcodebuild.log" | head -60
    return 1
  }
  tail -5 "$dir/xcodebuild.log"

  open_app "$dir/derived/Build/Products/Release-iphonesimulator/$name.app" reactnative
}

write_tauri_sources() {
  node "$EXTRACT" "$REPO/Dev/i18n/base/Tauri/templates/command.md" .
  echo 'pub mod notes;' >src-tauri/src/commands/mod.rs
  cat >"src/main.ts" <<'MAIN'
import { exportAll, readNote, saveNote, setTheme } from './lib/ipc'

async function main() {
  await saveNote('hello', 'note-ok')
  await setTheme('dark')
  let n = 0
  await exportAll(() => { n += 1 })
  document.body.textContent = `${await readNote('hello')} events=${n}`
}

main().catch((e) => { document.body.textContent = `error ${e}` })
MAIN
}

check_tauri() {
  local dir
  dir="$(fresh_dir tauri)"
  cd "$dir"
  rustup toolchain install "$RUST_VERSION" --profile minimal
  export RUSTUP_TOOLCHAIN="$RUST_VERSION"
  rustup target add aarch64-apple-ios-sim

  step "Tauri ${TAURI_VERSION} application"
  npm create tauri-app@4 -- my-app --template vanilla-ts --manager npm \
    --identifier com.company.myapp --yes
  cd my-app
  npm install --ignore-scripts
  npm install --ignore-scripts --save-dev "@tauri-apps/cli@~${TAURI_VERSION}"
  npm install --ignore-scripts "@tauri-apps/api@~${TAURI_VERSION}"
  (cd src-tauri && cargo add "tauri@~${TAURI_VERSION}" thiserror log)
  write_tauri_sources

  step "tauri ios init"
  npm run tauri ios init

  step "tauri ios build, simulator"
  npm run tauri ios build -- --target aarch64-sim
  open_app "$(find src-tauri/gen/apple/build -name '*.app' -type d | head -1)" tauri
}

case "${1:-}" in
  flutter) check_flutter ;;
  reactnative) check_reactnative ;;
  tauri) check_tauri ;;
  *)
    echo "usage: $0 flutter|reactnative|tauri" >&2
    exit 2
    ;;
esac
