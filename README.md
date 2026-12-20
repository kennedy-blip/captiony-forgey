# Caption Forge

A local-first subtitle editing studio. Create a project, open local video or audio, edit timed captions and import or export SRT and WebVTT. Projects and cues are saved in IndexedDB; media is not saved and must be reconnected after reopening. Browser codec support varies.

## Getting started

Use Node 22: `npm ci`, then `npm run dev`. Run `npm test` and `npm run build` for the available tests and static build.

## Current scope

This repository is an **initial implementation**, not the complete Day 80 specification. It does not yet provide the Rust parity engine, Go relay, encrypted sync, backups, Android app, waveform analysis, full timeline interaction, or the requested CI and audits. A production service worker caches the built app shell after its first successful load; imported media is never cached. WebVTT metadata and unsupported blocks are reported during import and may only be skipped explicitly; they are not preserved. Media decoding depends on the browser. The app does not perform speech recognition, automatic translation, speaker identification, transcoding or burned-in video export. Reading speed is a guideline, not an accessibility certification. SRT does not preserve styling. The mobile frame is a visual preview, not a native app or permission grant. No analytics or remote fonts are used.

The current health report counts same-track overlaps and interval-union coverage. Frame stepping uses rational frame rates; browser playback is not guaranteed frame-exact and SMPTE drop-frame is not supported. The drift corrector previews and applies one reversible bulk correction.

## Experimental Android build

The Capacitor Android wrapper is a work in progress, not a verified feature-complete release. The GitHub Actions workflow **Experimental Android debug APK** builds a debug-signed APK on a runner with Java 17 and Android SDK 34 and verifies its signature, package ID and forbidden permissions before uploading it as a workflow artifact. Debug signing is not release signing. The native document streaming bridge, tested media integration, and other Day 80 Android requirements remain unimplemented. Device functionality has not yet been verified. No installable APK is included in the web build.

To build locally with Node 22, Java 17, and Android SDK 34 installed: `npm ci && npm test && npm run build && npx cap sync android`, then `cd android && ./gradlew testDebugUnitTest assembleDebug`. APKs generated this way are debug-signed and should not be treated as production releases.
