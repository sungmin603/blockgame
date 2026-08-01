# Block Buddy Adventure — Evaluation and Improvement Tasks

## Current evaluation

The game is a functional early-learning vertical product: all six stage types are reachable, procedural characters preserve the number-to-block invariant, save migration is tested, and lint/test/build pass after dependency installation. The current overall quality rating is **7.2 / 10**.

| Area                   |  Score | Assessment                                                                                                                           |
| ---------------------- | -----: | ------------------------------------------------------------------------------------------------------------------------------------ |
| Learning design        | 8.5/10 | Non-punitive counting, quantity matching, sequencing, make-ten, and passive 11–20 exposure are aligned with ages 3–5.                |
| Playability            | 7.5/10 | Keyboard/touch movement, forgiving jump assistance, checkpoints, pause, stage completion, and restart flows exist.                   |
| Visual communication   |   7/10 | Procedural block counts are clear, but animation language and scene composition need another polish pass.                            |
| Accessibility/child UX |   7/10 | Large controls and full assist are present; focus navigation, reduced-motion support, and stronger orientation handling are missing. |
| Architecture           | 6.5/10 | Data and pure learning rules are separated, but the central scene file and several compact modules carry too many responsibilities.  |
| Verification           | 6.5/10 | Pure rules have tests and production builds pass, but browser flows are not checked by a committed deterministic E2E suite.          |
| Performance/security   | 5.5/10 | The build works, but the main bundle is about 1.23 MB and the installed dependency audit reports five high-severity findings.        |

## Prioritized atomic improvement tasks

### IMP-01 — Split the central scene module

- [x] Extract each Phaser scene from `Scenes.ts` into `BootScene.ts`, `PreloadScene.ts`, `TitleScene.ts`, `StageSelectScene.ts`, `GalleryScene.ts`, `GameScene.ts`, and `ResultScene.ts`.
- **Method:** Move shared text/button styles into `ui/theme.ts`, define typed scene payloads in `scenes/types.ts`, and keep the game configuration importing one class per file.
- **Acceptance:** No scene file exceeds 250 lines; lint, tests, and build pass; scene keys and navigation remain unchanged.

### IMP-02 — Add deterministic Playwright E2E tests

- [x] Convert the ad-hoc screenshot script into repeatable Desktop and Mobile test specs.
- **Method:** Add stable scene/debug hooks available only in development, seed SaveData through a helper, and test Title → Select → Game → Result → Retry plus an incorrect-answer retry.
- **Acceptance:** `npm run test:e2e` verifies canvas visibility, Stage 1 completion, Stage 2 retry, Stage 5 make-ten, Stage 6 festival, mobile multi-touch, and zero console/page errors.

### IMP-03 — Implement an explicit character animation state machine

- [x] Render and transition all required states: Idle, Walk, Jump, Happy, Thinking, Surprised, and Celebrate.
- **Method:** Add a `NumberAnimationController` that changes limb pose, face, bounce cadence, and low-frame procedural frames without rebuilding the physics body.
- **Acceptance:** Every 1–10 definition demonstrates all seven states in a Gallery preview; 11–20 support Idle and Celebrate; no rapid flashing is introduced.

### IMP-04 — Upgrade transformations to block-by-block motion

- [x] Replace scale-only number changes with 1–2 second Add, Combine, Split, and Rearrange sequences.
- **Method:** Animate temporary unit blocks along visible paths, count/highlight each block, then atomically swap the final character layout while keeping the player hitbox stable.
- **Acceptance:** Stage 1 shows 1→2→3 block attachment; Stage 5 visibly rearranges both selected characters into ten bridge blocks; replay is available from Gallery.

### IMP-05 — Centralize and harden audio

- [x] Replace per-effect `AudioContext` construction with one reusable `AudioManager` unlocked after the first user gesture.
- **Method:** Define named effects for jump, collect, correct, sequence, transformation, and stage complete; respect live sound settings and dispose nodes safely.
- **Acceptance:** Repeated play creates one context, sound toggling applies immediately, browser autoplay warnings are absent, and AudioManager behavior has unit tests.

### IMP-06 — Make assist levels behaviorally distinct

- [x] Apply `full`, `guided`, and `light` settings consistently to every challenge.
- **Method:** Introduce a pure `AssistPolicy` returning choice limits, hint delay, automatic counting, initial pulse, and retry thresholds; challenges consume the policy rather than hard-coded delays.
- **Acceptance:** Unit tests cover all policies, and browser tests confirm Full auto-highlights, Guided hints after one retry, and Light hints only after two retries.

### IMP-07 — Improve accessibility and responsive UI

- [x] Add reduced-motion handling, keyboard-focus alternatives for menu buttons, accessible DOM labels, safe-area padding, and a dedicated portrait instruction overlay.
- **Method:** Mirror essential canvas actions with visually hidden DOM controls, detect `prefers-reduced-motion`, and centralize responsive metrics for 320×568 through tablet landscape sizes.
- **Acceptance:** Desktop keyboard-only navigation works; portrait and landscape screenshots show no clipped controls; reduced-motion mode disables continuous bobbing and large tweens.

### IMP-08 — Improve save validation and resilience

- [x] Replace permissive casting with field-by-field validation and sanitize stage IDs, sticker values, event IDs, duplicates, and unsupported future versions.
- **Method:** Add pure validators and explicit migration functions per version; write a backup before replacing corrupted local data.
- **Acceptance:** Tests cover malformed nested settings, prototype-shaped values, invalid IDs, negative stickers, duplicate numbers, v1 migration, v2 round-trip, and future-version fallback.

### IMP-09 — Reduce bundle size and resolve dependency findings

- [x] Audit the five high-severity dependency findings and lower initial JavaScript transfer size.
- **Method:** Run `npm audit --json`, upgrade only direct trusted dependencies, pin compatible versions, split optional Gallery/Settings scenes with dynamic imports where Phaser permits, and configure vendor chunks.
- **Acceptance:** No high-severity production dependency finding remains; lockfile is reproducible; initial gzip size is documented and measurably lower without CDN use.

### IMP-10 — Add telemetry-free parent progress and content replay

- [x] Implement a local-only Parent Progress scene showing completed stages, discovered numbers, favorite numbers, viewed events, and replay controls.
- **Method:** Read only SaveData, require a press-and-hold parent gate, allow favorite toggles and replay of transformations/events, and never transmit data.
- **Acceptance:** Progress survives reload, no network request is made, children cannot accidentally erase progress, and reset requires explicit parent confirmation.

## Recommended execution order

1. IMP-01 and IMP-02 establish maintainability and regression protection.
2. IMP-08 and IMP-09 address data and dependency risk.
3. IMP-03 through IMP-06 deepen the core learning experience.
4. IMP-07 and IMP-10 complete accessibility and parent-facing usability.

## Completion evidence

All ten tasks are implemented. The scene barrel now delegates to files below 250 lines; 26 unit tests and deterministic desktop/mobile E2E flows pass; the dependency audit reports zero vulnerabilities; production gzip JavaScript decreased from about 341 kB to about 330 kB; and generated browser artifacts remain ignored.
