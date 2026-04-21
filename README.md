# SensorHub

A tabbed Expo dashboard showcasing native device APIs: live camera, real-time GPS, accelerometer-driven visuals, and haptic feedback throughout.

Built with Expo SDK 54, TypeScript, and React Navigation.

## Capabilities demonstrated

| Focus requirement | Where it lives |
| --- | --- |
| Camera access (`expo-camera`) | `src/screens/CameraScreen.tsx` — live `CameraView`, front/back flip, photo capture |
| GPS / location (`expo-location`) | `src/screens/LocationScreen.tsx` — `watchPositionAsync` at 1 Hz with accuracy, altitude, speed |
| Device sensors (`expo-sensors`) | `src/screens/SensorsScreen.tsx` — accelerometer drives an animated ball, 60 fps updates |
| Haptic feedback (`expo-haptics`) | `src/components/HapticButton.tsx` — every button triggers a configurable impact pattern; camera capture fires a success notification |
| Platform detection (`Platform.OS` / `Platform.select`) | `App.tsx` tab-bar padding, `LocationScreen.tsx` source label, `CameraScreen.tsx` capture metadata |

## Setup

```bash
npm install
npx expo start
```

Then choose a target:

- **Press `w`** to open in the browser — the web build is fully wired up: camera (`getUserMedia`), GPS (`navigator.geolocation`), and a motion source that uses `DeviceMotionEvent` on mobile or a mouse-pointer fallback on desktop.
- **Scan the QR code** with Expo Go on a physical device for the full native experience.
- Press `a` / `i` for an Android / iOS emulator.

> Web requires HTTPS or `localhost` for camera and geolocation prompts to appear.

## Architecture

```
App.tsx                        bottom-tab navigator (Camera / Location / Sensors)
src/
  types.ts                     shared TS interfaces (Coords, SensorReading, CaptureResult, …)
  components/
    HapticButton.tsx           Pressable wrapper that fires Haptics.impactAsync before onPress
  screens/
    CameraScreen.tsx           native: expo-camera CameraView + capture + thumbnail
    CameraScreen.web.tsx       web: <video> + getUserMedia + canvas snapshot
    LocationScreen.tsx         native: expo-location watchPositionAsync
    LocationScreen.web.tsx     web: navigator.geolocation.watchPosition with error surface
    SensorsScreen.tsx          native: expo-sensors Accelerometer → Animated translate
    SensorsScreen.web.tsx      web: DeviceMotionEvent (mobile) or pointer fallback (desktop)
```

Metro picks the `.web.tsx` variant automatically when bundling for web, so `App.tsx` keeps a single import per screen.

Key design choices:

- **Subscriptions are cleaned up** in every `useEffect` return (`subscription.remove()` for location, `Accelerometer.addListener().remove()` for sensors) to avoid leaks when switching tabs.
- **`useCameraPermissions()` hook** is preferred over the manual `requestPermissions` flow — it gives a reactive granted/denied state.
- **`Animated.spring`** with `useNativeDriver: true` keeps the sensor ball smooth even when JS is busy.
- **Permissions are declared in `app.json`** under both `ios.infoPlist` and `android.permissions`, plus the `expo-camera` and `expo-location` config plugins. Missing these causes silent permission failures in production builds.

## Team roles

| Role | Name | Responsibility |
| --- | --- | --- |
| Setup / scaffolding | _TBD_ | Project init, `types.ts`, `app.json` permissions, navigation skeleton |
| Core features A | _TBD_ | `CameraScreen` + `HapticButton` |
| Core features B | _TBD_ | `LocationScreen` + `SensorsScreen` |
| Demo & docs | _TBD_ | README, demo script, styling polish, device testing |

## Demo script

1. **Camera tab** — show live preview, tap **Flip** (light impact), tap **Capture** (heavy impact + success notification), point out thumbnail + size metadata.
2. **Location tab** — tap **Start tracking**, walk a few steps to show the coordinates updating at 1 Hz. Point out accuracy / altitude / speed.
3. **Sensors tab** — tilt the device forward/back and side-to-side to move the ball. Hit the **Success buzz** and **Error buzz** buttons to demo different haptic patterns.

## Known limits

- Expo Go cannot deliver push notifications (SDK 53+) — skipped as a stretch goal.
- iOS motion permission prompt appears the first time the Sensors tab is opened.
- On the **web** target:
  - Haptics are no-ops (no browser API exists) — the impact functions resolve silently.
  - Desktop browsers have no real accelerometer; the Sensors tab offers a pointer-driven fallback so the visual still demos.
  - Geolocation accuracy on desktop is IP-based and may be off by km — open the page on a phone over Wi-Fi for realistic numbers.
