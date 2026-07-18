# Vault — Demo Banking App (iOS + Android)

A cross-platform implementation of the **"Vault" Demo Banking App Specification**, built with
**React Native + Expo (TypeScript)** so a single codebase runs on **both iOS and Android**.

The spec was originally written for native Kotlin/Jetpack Compose (Android only). It's been faithfully
re-implemented in React Native to cover both platforms while preserving every design commitment and
feature from the spec and the Jira import (`VAULT-*` epics/stories).

## Run it

```bash
cd vault
npm install            # (.npmrc already sets legacy-peer-deps for expo-router web peers)
npm start              # starts Metro; press i for iOS, a for Android, or scan the QR in Expo Go
```

- **iOS** — `npm run ios` (needs Xcode + iOS Simulator, or scan the QR with Expo Go on a device).
- **Android** — `npm run android` (needs Android Studio/SDK for an emulator) **or** install **Expo Go**
  from the Play Store on a physical device and scan the QR from `npm start`. No Android SDK is required
  for the Expo Go path.

Both platforms have been verified to bundle via `npx expo export --platform ios --platform android`,
and the app has been **run and screenshotted at runtime on both**:

- **iOS Simulator** (iPhone 17 Pro) — login → Home (8 tiles) → Cards → Pay → P2 Amount.
- **Android emulator** (Pixel 9 Pro) — login → Home (8 tiles) → Cards.

> If `npm run android` can't find the SDK, it's installed but not on PATH. Export it first:
> ```bash
> export ANDROID_HOME="$HOME/Library/Android/sdk"
> export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
> ```

### Demo login
- Tap the fingerprint to sign in (simulated biometric), **or** "Use PIN instead" → PIN **1234**.

## Release builds (artifacts)

Binaries are published to [GitHub Releases](https://github.com/kaveerh/BankingDemoappv2/releases),
not committed to git (an APK is ~84 MB).

### Android — available ✅

[`vault-v1.0.0-android-release.apk`](https://github.com/kaveerh/BankingDemoappv2/releases/tag/v1.0.0)
— standalone release build with the JS bundle embedded, so it runs with no Metro server.

```bash
npx expo prebuild --platform android
cd android
ANDROID_HOME="$HOME/Library/Android/sdk" \
JAVA_HOME="/Applications/Android Studio.app/Contents/jbr/Contents/Home" \
  ./gradlew assembleRelease
# -> android/app/build/outputs/apk/release/app-release.apk
```

Use the **Android Studio JBR (JDK 21)**, not a Homebrew JDK 26 — Gradle does not support 26.
The APK is signed with the debug keystore, which is fine for demos but not Play Store distribution.

### iOS — blocked ❌

No iOS binary is published. Two independent blockers, neither of them fixable in app code:

1. **No code-signing identity** on the build machine (`security find-identity` → 0 valid identities),
   so an installable device `.ipa` cannot be produced locally.
2. **`expo-modules-jsi@57.0.3` does not compile against Swift 6.2.1 / Xcode 26.1.1.** It uses
   `weak let`, which this toolchain rejects in *both* Swift 5 and Swift 6 language modes
   (`'weak' must be a mutable variable`), plus further incompatibilities in `JavaScriptCodable+Date.swift`.
   57.0.3 is the latest published version — there is no upstream fix yet.

Patching the vendored sources by hand was attempted and abandoned deliberately: it turns into
whack-a-mole inside the JSI bridge, and a binary built from unvalidated edits to that layer isn't
trustworthy enough to ship.

**Recommended path:** [EAS Build](https://docs.expo.dev/build/setup/) — `eas build -p ios` — which
uses a toolchain pinned to Expo SDK 57 and manages signing. Alternatively wait for an
`expo-modules-jsi` release that supports Swift 6.2, or build with an older Xcode (26.0).

The iOS app itself is not broken — it runs fine in Expo Go on the iOS Simulator; only the *compiled
standalone binary* is blocked.

## What's implemented (spec ↔ code)

| Spec | Screen / file |
|------|---------------|
| S-01 Home / landing, 8 tiles, account pager, copy-clean number, insights (R1, R4) | `app/(tabs)/index.tsx` |
| S-03 Pay hub (5 router rows) | `app/(tabs)/pay.tsx` |
| P1→P4 payment flow (4 screens, inline biometric on Confirm) (R2, R3) | `app/pay/{beneficiary,amount,confirm,success}.tsx` |
| Pay someone new + bank auto-detect (B0) | `app/pay/new.tsx` |
| Transfer between own accounts (3 states) | `app/pay/transfer.tsx` |
| Buy airtime, network auto-detect | `app/pay/airtime.tsx` |
| Debit orders (view/dispute) | `app/pay/debit-orders.tsx` |
| S-04 Cards: flip, dynamic CVV cycling, freeze, channels, limits, virtual cards (R5) | `app/(tabs)/cards.tsx`, `app/cards/[id].tsx` |
| QR pay / payment links / cardless cash (R5) | `app/edge/{qr,link,cash}.tsx` |
| S-06 Inbox, statements (human filenames, no passwords), payment-advice PDF | `app/(tabs)/inbox.tsx`, `src/data/documents.ts` |
| S-07 Profile & security, single support thread, demo controls | `app/(tabs)/profile.tsx` |
| Account detail: balance breakdown, searchable txns, Pay Again (3 screens) | `app/account/[id].tsx`, `app/txn/[id].tsx` |
| FR-01 biometric-first login, PIN fallback, 5-attempt lockout | `app/index.tsx` |
| Design system: teal `#0B6E66` / orange `#F2740D`, dark-default, one `VaultTopAppBar` | `src/design/theme.ts`, `src/components/*` |
| FakeBankApi: 300–600ms latency, simulated failures, seed data | `src/data/store.tsx`, `src/data/seed.ts` |

## Architecture

- **Navigation:** Expo Router (file-based) — bottom tabs + stacks, matching the spec's IA (max depth 2).
- **State / "backend":** a single `StoreProvider` context acting as the `FakeBankApi` with artificial
  latency and toggleable failures (Profile → Demo controls). Seeded with 3 accounts, 6 beneficiaries,
  ~90 days of transactions, and 2 cards.
- **Design system:** all colour/spacing/type tokens live in `src/design/theme.ts`; every screen uses the
  shared `Screen` + `VaultTopAppBar` so the header is identical app-wide. Copy always strips leading zeros
  and non-digits (`cleanAccountNumber`). PDFs use human filenames
  (`Payment Advice - {Beneficiary} - {yyyy-MM-dd}.pdf`, `Statement - {nickname} - {Month yyyy}.pdf`).
- **Biometric:** simulated Face ID / fingerprint sheet that fires *in place* on the Confirm screen — no
  extra navigation destination, protecting the 4-screen payment budget (R3).

## Notes / demo scope
- Biometric and QR scanning are simulated for the demo (no `expo-local-authentication`/camera dependency),
  so it runs anywhere including simulators. Everything else — payments, balances, card state, notifications
  — is live in-memory state that updates in real time.
- Out of scope (per spec): real banking rails, KYC, real card issuing, server infra.
