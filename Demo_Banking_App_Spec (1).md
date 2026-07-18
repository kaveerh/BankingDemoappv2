# "Vault" — Demo Banking App Specification (Android)

**Version:** 1.0 · **Platform:** Android 9+ (API 28+) · **Stack:** Kotlin, Jetpack Compose, Material 3
**Purpose:** Demo app engineered to score 5/5 on all five rubric elements: Icon Design + Landing Page, Intuitive Flow, Number of Screens/Transitions, Compact Scrolling Experience, and Standard vs Bleeding-Edge Payment Functionality.

---

## 1. Design Principles (Rubric Traceability)

| # | Rubric Element | Design Commitment | Target |
|---|----------------|-------------------|--------|
| R1 | Icon Design + Landing Page | Max 8 primary action tiles above the fold, single visual hierarchy, plain-language labels (no jargon, no truncated text like "Informatio n") | 5/5 |
| R2 | Intuitive vs Complicated Flow | Every journey follows the industry-expected pattern: Who → How Much → Confirm → Done. Zero surprise steps. | 5/5 |
| R3 | Number of Screens/Transitions | Payment to an existing beneficiary completes in **4 screens** (≤5 benchmark) | 5/5 |
| R4 | Compact vs Sprawling Scrolling | Vertical scrolling only, ever. No horizontal carousels mixed with vertical lists. Each screen fits 90% of content in one viewport on a 6.1" device. | 5/5 |
| R5 | Standard vs Bleeding-Edge Functionality | Full industry-standard set PLUS: card freeze toggle, CVV cycling, virtual cards, QR pay, payment links, cardless cash | 5/5 |

**Anti-patterns explicitly banned** (drawn from the Standard Bank review in the rubric pack):
- No leading zeros on displayed/copied account numbers; "Copy" copies a paste-ready value.
- Downloaded proof of payment is named `Payment Advice - {Beneficiary} - {Date}.pdf`, never an opaque numeric string.
- One consistent app bar / header treatment on every screen — never "header on half the screens."
- No password-protected documents with ambiguous passwords; in-app documents open directly behind biometric auth.

---

## 2. Information Architecture

```
Bottom Navigation (5 fixed destinations, Material 3 NavigationBar)
├── Home          (landing page, accounts + 8 quick actions)
├── Pay           (hub: Pay Beneficiary, Pay New, QR Pay, Payment Link, Cardless Cash)
├── Cards         (card list, freeze, CVV cycling, virtual cards, limits)
├── Inbox         (notifications, statements, documents)
└── Profile       (settings, security, limits, support)
```

Rules:
- Maximum menu depth = 2 (bottom nav → hub → detail). Nothing is buried 3+ levels deep.
- Every feature is reachable from exactly one obvious place; high-traffic features (Pay, Cards) are duplicated as Home quick actions, never relocated.

---

## 3. Screen Specifications

### 3.1 S-01 Home / Landing Page (R1, R4)

Layout (single vertical `LazyColumn`):
1. **App bar** — greeting ("Hi, Thandi"), avatar, notification bell. Identical app bar component reused app-wide.
2. **Account card stack** — one card per account. Shows: account nickname, masked number, available balance (tap-to-hide), and a **Copy account number** icon. Copy places the clean, zero-stripped, digits-only account number on the clipboard with a snackbar: "Account number copied — ready to paste."
3. **Quick actions grid** — exactly **8 tiles**, 4×2 grid, 24dp outlined Material icons + one-word/two-word labels that never wrap or truncate:
   `Pay` · `Transfer` · `Buy Airtime` · `QR Pay` · `Cards` · `Statements` · `Cardless Cash` · `Help`
4. **Insights strip** (optional, collapsed by default) — "Spent this month" mini bar.

Acceptance criteria:
- All 8 tiles + at least one account card visible without scrolling on a 1080×2400 device at default font scale.
- Touch targets ≥48dp. Labels pass at fontScale 1.3 without ellipsis.
- No horizontal scrolling anywhere on this screen.

### 3.2 Payment Journey — Existing Beneficiary (R2, R3) — THE 4-SCREEN FLOW

| Screen | Name | Content | Exit |
|--------|------|---------|------|
| P1 | Select Beneficiary | Search field auto-focused, recents (top 3) then A–Z list. Single tap selects. | tap row → P2 |
| P2 | Amount & Reference | From-account selector (defaults to primary), amount keypad, "their reference" prefilled from last payment, "my reference" prefilled with beneficiary name. Real-time balance check inline. | Continue → P3 |
| P3 | Confirm | Summary card (who, how much, from, when, fees = R0.00 shown explicitly). **Biometric prompt fires on this screen** — no separate auth screen. | Fingerprint/Face → P4 |
| P4 | Success | Big check animation, amount, "Share Payment Advice" (PDF named `Payment Advice - {Beneficiary} - {yyyy-MM-dd}.pdf`), "Done" returns Home. | Done → Home |

Hard rules:
- Count from Pay-hub tap: hub (optional, skippable via Home "Pay" tile which deep-links straight to P1) → P1 → P2 → P3 → P4 = **4 screens, 3 transitions**.
- No interstitials, no upsell screens, no "rate us" prompts mid-flow.
- Back always returns exactly one step with state preserved.
- Pay-again from a transaction row deep-links to P2 with beneficiary + reference prefilled (**3 screens**).

### 3.3 S-03 Pay Hub
Five list rows (not a grid — it's a router, keep it scannable): Pay Beneficiary, Pay Someone New, Scan QR, Send Payment Link, Cardless Cash. Each with one-line description.

Pay Someone New adds a single B0 screen (capture name/bank/account with bank auto-detect from account number prefix) and then joins P2 → P3 → P4. Total: 5 screens — still on benchmark.

### 3.4 S-04 Cards (R5)
- Card visual (front), flip animation to reveal **dynamic CVV** with countdown ring ("CVV rotates in 04:32 — CVV cycling").
- **Freeze card** — single prominent Material switch, instant, reversible, confirmation snackbar with Undo.
- Granular toggles: Online purchases / International / ATM withdrawals / Tap-to-pay.
- **Create virtual card** — one tap, names it, sets per-card limit, ready in <3 seconds.
- Per-card spend limits with slider + numeric entry.

### 3.5 S-05 Cardless Cash
Amount → confirm (biometric inline) → display one-time withdrawal code + QR. 3 screens.

### 3.6 S-06 Inbox / Statements
- Statements list by month; tap opens in-app PDF viewer directly (biometric gate, **no document password**).
- Download/share uses friendly naming: `Statement - {Account nickname} - {Month yyyy}.pdf`.

### 3.7 S-07 Profile & Security
- Biometric on/off, change PIN, device management, daily limits, support (call/chat).
- Support chat threads keep full history in one thread (single-thread model — addresses the "three agents answering the same thing" failure).

---

## 4. Visual & Interaction Design System (R1, R4)

- **Material 3, dynamic color** with brand seed `#0B6E66` (teal) + accent `#F2740D` (orange). Dark theme default, light theme supported.
- **Iconography:** Material Symbols Outlined only, 24dp, 2dp stroke weight equivalent — one family, zero mixed styles.
- **Typography:** Roboto Flex. Title Large 22sp, Body 16sp, Label 14sp. Labels: sentence case, max 2 words on tiles, max 18 chars on list rows.
- **Header consistency:** one `VaultTopAppBar` composable used on 100% of screens (title + back + optional action). Lint rule blocks any screen not using it.
- **Motion:** shared-axis X for forward/back in flows, fade-through for tab switches, 250ms standard easing. Success screen uses a single Lottie check (≤120KB).
- **Scrolling:** vertical only. Lint/UI-test assertion: no `LazyRow` outside the card stack (card stack is page-snapped pager with dots, not free horizontal scroll inside a vertical list).
- **Density:** 16dp screen margins, 12dp between cards, list rows 56–64dp. Related actions grouped in one card, never split across screens.

---

## 5. Functional Requirements Summary

### Standard (table stakes)
FR-01 Login: biometric-first, PIN fallback, 5-attempt lockout
FR-02 Accounts: balances, detailed balance breakdown, transaction history with search + filter
FR-03 Pay existing beneficiary (4 screens), recurring/scheduled payments
FR-04 Once-off payment to new beneficiary with bank auto-detect + save toggle
FR-05 Transfers between own accounts (3 screens: pick to/from+amount → confirm → success)
FR-06 Buy airtime/data (provider auto-detect from number)
FR-07 Statements + proof of payment with human filenames
FR-08 Manage debit orders (view, dispute)
FR-09 Push notification per transaction (real-time)
FR-10 Copy-clean account numbers everywhere they appear

### Bleeding edge (the 5/5 differentiators)
FR-11 **Card freeze/unfreeze** — instant toggle
FR-12 **CVV cycling** — dynamic CVV rotating every 5 minutes, countdown visible
FR-13 **Virtual cards** — unlimited, per-card limits, one-tap kill
FR-14 **QR pay** — scan-to-pay merchant QR (mock SnapScan/Zapper-style payload)
FR-15 **Payment links** — generate shareable request link with amount + reference
FR-16 **Cardless cash withdrawal** — OTP + QR token
FR-17 **Spend insights** — month-to-date category bar on Home (collapsed)

---

## 6. Technical Architecture (Demo Build)

- **UI:** Jetpack Compose + Material 3, single-Activity, Navigation Compose with type-safe routes.
- **Pattern:** MVVM + unidirectional data flow (ViewModel → StateFlow → Compose).
- **DI:** Hilt. **Local data:** Room (accounts, beneficiaries, transactions seeded with realistic mock data). **"Backend":** in-app `FakeBankApi` with artificial 300–600ms latency + simulated failures (insufficient funds, network error) to demo error states.
- **Auth:** AndroidX Biometric (BIOMETRIC_STRONG, PIN fallback via device credential).
- **PDF generation:** android.graphics.pdf for Payment Advice / statements.
- **Notifications:** local notifications simulating real-time transaction pushes.
- **Module layout:** `:app`, `:core:designsystem`, `:core:data`, `:feature:home`, `:feature:pay`, `:feature:cards`, `:feature:inbox`, `:feature:profile`.
- **Quality gates:** Compose UI tests asserting (a) payment flow ≤4 screens, (b) 8 tiles visible on Home without scroll, (c) no horizontal scroll containers in vertical lists, (d) every screen hosts `VaultTopAppBar`. Detekt + custom lint for the design-system rules.

Out of scope for demo: real banking rails, KYC/onboarding, real card issuing, server infra.

---

## 7. Demo Script (what the evaluator sees)

1. Open app → biometric → Home: 8 clear tiles, balance, copy account number → paste into notes (clean digits).
2. Tap Pay → pick "Mom" → R500, references prefilled → fingerprint on confirm → success in 4 screens / ~15 seconds → share `Payment Advice - Mom - 2026-06-10.pdf`.
3. Cards → freeze card → toggle CVV cycling countdown → create virtual card with R1,000 limit.
4. QR Pay a mock merchant; show instant transaction notification.
5. Inbox → open statement directly (no document password).

---

## 8. Milestones

| Sprint | Outcome |
|--------|---------|
| 0 (1 wk) | Project scaffold, design system, navigation shell, mock data layer |
| 1 (2 wk) | Home/landing + accounts + auth |
| 2 (2 wk) | Payment journeys (existing, new, transfer, airtime) + Payment Advice PDF |
| 3 (2 wk) | Cards suite (freeze, CVV cycling, virtual cards) |
| 4 (1 wk) | QR pay, payment links, cardless cash, insights |
| 5 (1 wk) | Inbox/statements, polish, UI-test gates, demo seed data |
