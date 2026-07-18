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
