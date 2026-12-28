// Android project तैयार करता है: cap add android → permissions → icons → sync.
// चलाएँ: npm run build && npm run android:init
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { execSync } from 'node:child_process'

const run = (cmd, opts = {}) => { console.log('› ' + cmd); execSync(cmd, { stdio: 'inherit', ...opts }) }

if (!existsSync('dist/index.html')) run('npx vite build')
if (!existsSync('android')) run('npx cap add android')

// ── Run दबाते ही web build (jdac-autobuild.gradle) ───────────────────────────
{
  const bg = 'android/app/build.gradle'
  const line = "apply from: '../../jdac-autobuild.gradle'"
  const g = readFileSync(bg, 'utf8')
  if (!g.includes(line)) writeFileSync(bg, g.trimEnd() + '\n\n' + line + '\n')
}

// ── Permissions (GPS, background tracking, camera, notification) ─────────────
const mf = 'android/app/src/main/AndroidManifest.xml'
let xml = readFileSync(mf, 'utf8')
const perms = [
  'android.permission.ACCESS_COARSE_LOCATION',
  'android.permission.ACCESS_FINE_LOCATION',
  'android.permission.FOREGROUND_SERVICE',
  'android.permission.FOREGROUND_SERVICE_LOCATION',
  'android.permission.POST_NOTIFICATIONS',
  'android.permission.WAKE_LOCK',
  'android.permission.SCHEDULE_EXACT_ALARM',
  'android.permission.RECEIVE_BOOT_COMPLETED',
  'android.permission.CAMERA',
  'android.permission.RECORD_AUDIO',
  'android.permission.MODIFY_AUDIO_SETTINGS',
  'android.permission.INTERNET',
  'android.permission.ACCESS_NETWORK_STATE',
]
const add = perms
  .filter((p) => !xml.includes(`"${p}"`))
  .map((p) => `    <uses-permission android:name="${p}" />`)
if (!xml.includes('android.hardware.location.gps')) add.push('    <uses-feature android:name="android.hardware.location.gps" android:required="false" />')
if (!xml.includes('android.hardware.camera"')) add.push('    <uses-feature android:name="android.hardware.camera" android:required="false" />')
if (add.length) {
  xml = xml.replace('</manifest>', add.join('\n') + '\n</manifest>')
  writeFileSync(mf, xml)
  console.log(`✔ ${add.length} permissions जोड़े`)
}

// ── Notification channel name (background tracking notification) ─────────────
const strings = 'android/app/src/main/res/values/strings.xml'
let s = readFileSync(strings, 'utf8')
if (!s.includes('capacitor_background_geolocation_notification_channel_name')) {
  s = s.replace('</resources>', '    <string name="capacitor_background_geolocation_notification_channel_name">Duty tracking</string>\n</resources>')
  writeFileSync(strings, s)
}

// ── App icon + splash (assets/ से) ────────────────────────────────────────────
try {
  run('npx @capacitor/assets generate --android --iconBackgroundColor "#1F3780" --splashBackgroundColor "#0f172a"')
} catch {
  console.warn('⚠ icon generate नहीं हुआ — default icon रहेगा (APK पर असर नहीं)')
}

// ── Instant task alerts (Firebase): only when google-services.json is in mobile/ ──
if (existsSync('google-services.json')) {
  writeFileSync('android/app/google-services.json', readFileSync('google-services.json'))
  const bg = 'android/app/build.gradle'; let g = readFileSync(bg, 'utf8')
  if (!/versionName "[^"]*push/.test(g)) { g = g.replace(/versionName "([^"]*)"/, 'versionName "$1-push2"'); writeFileSync(bg, g) }
  // 28 Dec: our own Firebase service (same as the plugin's, plus a "received" tick). "push2" in the version = this phone can send it.
  if (!g.includes('firebase-messaging')) { g = readFileSync(bg, 'utf8') + '\n\ndependencies { implementation "com.google.firebase:firebase-messaging:24.1.0" }\n'; writeFileSync(bg, g) }
  writeFileSync('android/app/src/main/java/com/jdac/tracker/JdacMessagingService.java', readFileSync('native/JdacMessagingService.java'))
  let m = readFileSync(mf, 'utf8')
  if (!m.includes('JdacMessagingService')) {
    if (!m.includes('xmlns:tools')) m = m.replace('<manifest ', '<manifest xmlns:tools="http://schemas.android.com/tools" ')
    m = m.replace('</application>', `    <service android:name="com.capacitorjs.plugins.pushnotifications.MessagingService" tools:node="remove" />
        <service android:name=".JdacMessagingService" android:exported="false">
            <intent-filter><action android:name="com.google.firebase.MESSAGING_EVENT" /></intent-filter>
        </service>
    </application>`)
    writeFileSync(mf, m)
  }
  console.log('✔ Firebase push on (google-services.json)')
}

run('npx cap sync android')
console.log('\n✅ Android project तैयार: android/  →  Android Studio में खोलें या ./gradlew assembleDebug')
