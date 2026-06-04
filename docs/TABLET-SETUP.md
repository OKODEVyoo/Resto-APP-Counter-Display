# Tablet Setup Guide — Xiaomi Redmi Pad SE 4G

## Prerequisites

- Xiaomi Redmi Pad SE 4G (Android 14)
- USB-A to USB-C cable
- ADB: `brew install android-platform-tools`
- Backend accessible on the network

## Step 1: Enable USB Debugging

1. Settings → About tablet → MIUI version → tap 7 times
2. Settings → Additional settings → Developer options → enable USB debugging
3. Connect tablet via USB → accept prompt
4. Verify: `adb devices` → shows `<serial> device`

## Step 2: Build the APK

```bash
cd /path/to/Resto_APP_Counter_Display/android
./gradlew assembleDebug
# Output: app/build/outputs/apk/debug/app-debug.apk
```

## Step 3: Install

```bash
adb install app/build/outputs/apk/debug/app-debug.apk
# Updating: adb install -r app/build/outputs/apk/debug/app-debug.apk
```

## Step 4: First-Launch Setup

1. Open **RestoApp Counter**
2. Enter restaurant slug (e.g. `la-sqala`)
3. Enter backend URL (e.g. `http://192.168.1.10:3000`) — must be reachable from tablet
4. Tap **Enregistrer et démarrer**

## Step 5: WiFi + 4G Fallback

1. Connect to restaurant WiFi
2. Insert SIM for 4G fallback
3. Test: disable WiFi → counter display should stay live via 4G

## Step 6: Verify Auto-Start

Restart tablet → counter display should launch automatically within ~15 s.

## Step 7: MIUI Autostart (Important)

MIUI restricts background autostart by default:
Settings → Apps → RestoApp Counter → Autostart → **Enable**

## Step 8: Test Order Flow

1. Open customer app: `http://<backend>/r/la-sqala/table/3`
2. Place order → appears in Column 1 within 5 s
3. Tap order → items expand
4. Tap **Confirmer** → status changes
5. Tap 🖨 → print dialog
6. Make water request → appears in Column 2
7. Tap **Fait ✓** → request greys out

## Troubleshooting

| Problem | Fix |
|---------|-----|
| "Erreur de connexion" | Check backend URL; verify same network |
| Orders not updating | Check WiFi/4G; look for CONNEXION PERDUE banner |
| Screen turns off | Settings → Display → Sleep → Never (while charging) |
| App won't autostart | Enable MIUI Autostart permission (see Step 7) |
| No sound | Check system volume; verify mute toggle shows 🔔 |
