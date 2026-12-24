# PeakLens

Lightweight Android still camera for Android 6.0 and newer. PeakLens saves JPEGs directly to your gallery, uses CameraX for capture, and requests no network access.

**Preview build** · [Get the Android APK](https://github.com/GuglothNaresh-04/PeakLens/raw/refs/heads/main/PeakLens.apk) · [Verify the checksum](SHA256SUMS.txt)

## Photo quality in version 1.1

After saving a photo, tap **Photo quality** below the mode selector. The report shows actual saved dimensions, capture mode, zoom, shutter duration and ISO when recorded. A brightness histogram and near-black/near-white pixel measurements help decide whether to retake with different lighting or EV. Low edge contrast is described as limited visible texture because smooth subjects and blur can look alike.

The app samples the saved JPEG at a maximum of 768 pixels on its longest side, using a background worker. The original image is preserved. The report is available for the most recent shot in the current app session. Missing EXIF data is shown as not recorded. Photo and Detail now request JPEG quality 98 and 100 respectively. This reduces compression loss but cannot restore uncaptured detail and may increase file size.

The report gives conditional advice about Night, HDR, camera support, longer exposures and high ISO. Its thresholds are general heuristics. They have not been calibrated across camera models. There is no overall image-quality score or guaranteed blur/noise detection. Compare the subject at full size, using identical framing and light, before deciding which mode looks better.

## First photo

1. Check the APK against the published digest before installing.
2. Allow camera access. Android 6–9 also needs storage access to save to the shared gallery.
3. Try Photo at 1×, tap a well-lit edge to focus, and press the shutter. The saved image dimensions appear after capture. Use the image button to review the last photo from this session.
4. For a still subject in daylight, set the 3-second timer and compare Detail with Photo using the same position and lighting.

| Mode | How it works |
| --- | --- |
| Lite | Prefers photos up to 5.1 MP, a smaller preview and quicker capture. Selected by default on low-memory devices. |
| Photo | Prefers up to 13 MP and prioritizes quality. |
| Detail | Requests the highest compatible resolution offered by Android. May take longer. |
| HDR, Night, Portrait | Available only when the selected camera exposes the corresponding manufacturer extension. |

Pinch to zoom, tap the zoom ratio to cycle, or tap EV to adjust exposure on supported cameras. The grid and timer are optional. Tap the shutter again to cancel a timer. Flash resets when the camera changes.

## Limits and privacy

The badge shows the negotiated still stream. Phones can expose smaller sizes than their advertised sensor resolution. The app never upscales the saved photo. Camera hardware, focus, lighting and vendor support affect results. Zoom may crop the scene. The app has no DSLR-equivalence guarantee. This version handles still photos on Android only.

PeakLens does not send photos anywhere, read location, record audio or require an account. Your gallery or system backup settings can sync photos independently. Android 10 and newer save to Pictures/PeakLens. On older versions check the system gallery.

## Build

Use Java 17, Gradle 8.13, Android SDK 36 and build tools 35.0.0. Open the project in Android Studio or run the Gradle wrapper.

    ./gradlew :app:testDebugUnitTest :app:assembleDebug

Use gradlew.bat on Windows. Debug APKs go to app/build/outputs/apk/debug. The release task produces an unsigned APK for signing with your own private keystore. Keep keys and passwords outside the repo.

The preview uses a local signing key kept outside the repository. Future builds using a different key need a fresh install. Never commit credentials.

## Web camera

Use Try camera over HTTPS for a browser preview with a grid, timer, camera switching, review and local saving. The browser may deliver a preview frame when full photo capture is unavailable. The APK has additional device controls. The Android Studio project is also available as [PeakLens-source.zip](PeakLens-source.zip).

## Phone checks still needed

- Deny camera access, then grant it from Settings and open the app again.
- Take upright and landscape shots using each available lens. Confirm the saved orientation and dimensions.
- Check timer cancellation, switching apps during countdown, and recovery when another app occupies the camera.
- Try a fixed-focus lens, a low-memory device, and a phone offering camera extensions.
- Compare Lite and Detail over several shots for clarity, shutter delay and memory use.
- Check low-storage behavior and verify gallery access after closing PeakLens.
