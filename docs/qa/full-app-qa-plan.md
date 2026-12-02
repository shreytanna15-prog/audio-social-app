# VibeOGram Full App QA Plan (APK)

**Build:** `C:\Users\ASUS\Downloads\VibeOGram.apk`

**Device:** Android emulator `Pixel_7` (`emulator-5554`) — or physical device if authorized

**Findings log:** [`full-app-qa-findings.md`](./full-app-qa-findings.md)

**Scope:** Full product smoke + edge cases. **Skip Chat / DMs entirely.**
**Audience:** Human tester or OpenCode agent running steps one-by-one on device.

---

## How to use (OpenCode / agent)

1. Do **one step at a time**. Do not skip ahead.
2. For each step: perform actions → note Pass / Fail / Partial → screenshot on Fail.
3. Log every issue in [`full-app-qa-findings.md`](./full-app-qa-findings.md) under the matching table.
4. Severity: `Blocker` | `Major` | `Minor` | `Polish`
5. After each section, fill the Summary row in findings.
6. If a step is blocked (crash / blank / auth fail), stop that path, log it, continue with remaining independent steps.

### Pass criteria (default)

- UI responds within ~3s (or shows loading then content).
- No crash, freeze, or uncaught redbox.
- Expected destination opens; Back returns sensibly.
- Dead buttons / wrong data / keyboard covering inputs = Fail (log it).

### Edge-case abuse (do when step says “abuse”)

- Double-tap / spam tap primary CTA 5× quickly.
- Empty submit where forms exist.
- Kill app mid-flow (home button) then reopen once per major flow.
- Rotate only if UI looks broken already (optional).

---

## Prerequisites

| # | Check | Command / action |
|---|--------|------------------|
| P1 | Emulator running | Android Studio → Pixel_7, or `emulator -avd Pixel_7` |
| P2 | ADB sees device | `$adb = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"; & $adb devices` → `emulator-5554 device` |
| P3 | APK installed | Already done if install printed `Success`. Reinstall: see Step 0 |
| P4 | Backend reachable | APK may point at Maulik’s hosted API. If login fails with network error, note API base and whether local `npm run dev` on **3015** is required. |
| P5 | Test account | Have email/password ready (existing user with ≥1 published track preferred). |
| P6 | Findings file open | Edit `docs/qa/full-app-qa-findings.md` as you go |

### Reinstall (only if needed)

```powershell
$adb = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"
& $adb -s emulator-5554 uninstall <package-from-apk>   # if known
& $adb -s emulator-5554 shell pm trim-caches 2000M
& $adb -s emulator-5554 install -r "C:\Users\ASUS\Downloads\VibeOGram.apk"
```

If `INSTALL_FAILED_INSUFFICIENT_STORAGE`: uninstall unused apps, `pm trim-caches`, free `/data`, retry.

---

## Step checklist (copy into findings Summary as you go)

| Step | Area | Status |
|------|------|--------|
| 0 | Install | Done (2026-11-27 Success) |
| 1 | Launch / splash | |
| 2 | Auth (login / signup) | |
| 3 | Home | |
| 4 | Explore | |
| 5 | Search | |
| 6 | Global player — mini + Now Playing | |
| 7 | Global player — repeat 3-state | |
| 8 | Global player — 30s / 50% play count | |
| 9 | Global player — like + comments | |
| 10 | Library | |
| 11 | Profile / Settings | |
| 12 | Create (+) / Studio smoke | |
| 13 | Publish → Feed Clip prompt | |
| 14 | Feed Clip trimmer | |
| 15 | Feed consume (swipe / loop / like) | |
| 16 | Feed comments sheet | |
| 17 | Open Full Track handoff | |
| 18 | Library Edit / Remove Feed Clip | |
| 19 | Navigation / back stack | |
| 20 | Dead UI sweep | |
| — | Chat | **SKIP** |

---

## Step 0 — Install

**Status:** Completed successfully on emulator-5554.

**Verify:** App icon **VibeOGram** visible in launcher.

**Pass:** Icon present; no install error.

**Fail:** Missing icon / install failed → free storage and reinstall.

---

## Step 1 — Launch / splash

1. Tap **VibeOGram**.
2. Note splash / logo / blank period.
3. Note first screen after splash (login, onboarding, or tabs).

**Pass:** Reaches a stable screen without crash.

**Fail:** Crash, infinite splash, white/black freeze >15s.

**Log:** Launch time feel; first screen name.

---

## Step 2 — Auth (login / signup)

**Skip Chat** even if auth offers social/DM hooks.

1. If logged out → open Login.
2. Wrong password once → expect clear error (not crash).
3. Correct credentials → land on main tabs (Home / Explore / etc.).
4. If signup path exists and you need a new user: fill required fields; note validation on empty submit (**abuse**).
5. Force-quit app → reopen → session should persist (or re-login if product expects otherwise — note actual).

**Pass:** Login works; errors are readable; session behavior is clear.

**Fail:** Cannot auth; stuck loader; wrong destination after login.

**Do not** spend time on Chat/DM after login.

---

## Step 3 — Home

1. Open **Home** tab.
2. Confirm sections load (trending / featured / latest / playlists — whatever is shown).
3. Pull-to-refresh if available.
4. Tap one track/card → expect play or detail (note which).
5. Tap one artist if shown → profile or play.
6. **Abuse:** spam refresh / double-tap cards.

**Pass:** Content or empty states; tappable items work.

**Fail:** Endless skeleton; dead rows; crash.

---

## Step 4 — Explore

1. Open **Explore**.
2. Wait for body sections (tops / rising / featured / public playlists).
3. Tap a published track → mini-player or Now Playing should engage.
4. Confirm drafts / unpublished do **not** appear as playable social tracks.
5. Scroll deep; return to top.

**Pass:** Lists load; play starts for published tracks.

**Fail:** Blank forever; tap does nothing; wrong screen.

**Note:** Library “Published” row historically opened **edit**, not play — Explore is the reliable play entry.

---

## Step 5 — Search

1. Open Search (from Explore or dedicated entry — note where).
2. Empty state / Recent.
3. Search a known song title → Music results.
4. Search a known artist → Artists results.
5. Tap result → correct destination.
6. Clear query; recent updates (if applicable).
7. **Abuse:** gibberish query; empty submit; rapid typing.

**Pass:** Results or empty; no crash.

**Fail:** Wrong tab data; keyboard covers results badly; dead rows.

---

## Step 6 — Global player: mini + Now Playing

**Setup:** Start any published track from Explore/Search/Home.

1. Confirm **mini-player** docks above bottom tabs (title/cover/play-pause).
2. Tap play/pause on mini → audio toggles.
3. Tap mini body → opens **Now Playing** (`/player`-style full screen).
4. Confirm cover, scrubber, transport controls.
5. Dismiss / back → mini still playing; tabs usable.
6. Close player (X if present) → mini gone or stopped (note actual).

**Pass:** Mini ↔ full handoff smooth; audio continues correctly.

**Fail:** No mini; full screen blank; audio desync; crash.

---

## Step 7 — Global player: repeat 3-state

**Locked rule:** `OFF` → `REPEAT_ALL` → `REPEAT_ONE` → `OFF`.

1. Open Now Playing with a **short** track or scrub near end to save time.
2. Tap loop/repeat until icon = **OFF**. Let track end → should **stop** (or stop at end of queue).
3. Set **REPEAT_ALL** (need ≥2 queue items if testing wrap — play from playlist/album if available; else note single-track limitation).
4. Set **REPEAT_ONE** → track should loop continuously.
5. Cycle button 6× → order of states must be consistent.

**Pass:** Three distinct modes; icons match behavior.

**Fail:** Stuck mode; wrong wrap; no visual state.

---

## Step 8 — Global player: play accounting (30s / 50%)

**Locked rule:**

- Duration ≥ 30s → `POST …/play` after **30s** listening.
- Duration < 30s → after **50%**.
- No spam duplicates in same session unless restart from start.

1. Note `playCount` on Now Playing (or public metadata) before.
2. Play a track ≥30s; wait past 30s without scrubbing away.
3. Refresh metadata / reopen track → count should +1 (or confirm network call if UI lag).
4. Pause before 30s on another track → should **not** increment.
5. Optional short track: pass 50% → +1.

**Pass:** Count bumps only after rule.

**Fail:** Instant +1 on tap; never increments; increments every scrub.

---

## Step 9 — Global player: like + comments

1. On Now Playing, tap **Like** → filled state; unlike → empty. Count moves if shown.
2. Scroll to **in-line comments** (below controls — not a separate modal for NP).
3. Post a short comment → appears in list.
4. Reply if UI allows (1-level).
5. Focus comment input → keyboard must **not** permanently cover the field (scroll / KAV).
6. **Abuse:** empty comment submit; double-tap send.

**Pass:** Like toggles; comment posts; input usable with keyboard.

**Fail:** Dead like; cannot type; keyboard covers send; crash.

---

## Step 10 — Library

1. Open **Library**.
2. Check filters / sections: Projects, Drafts, Published, Liked, Playlists, Albums (whatever ships).
3. Open a **Published** track → note if it opens **edit/studio** vs play (document actual).
4. Open Liked Songs → play one.
5. Open a playlist/album if any → play queue.
6. **Abuse:** rapid tab switching inside Library.

**Pass:** Lists load; actions match labels.

**Fail:** Empty wrongfully; dead menus; crash on open.

---

## Step 11 — Profile / Settings

1. Open **Profile** (own).
2. Confirm avatar, name, stats, public tracks list.
3. Edit profile if entry exists: change display name once → save → reflects.
4. Open **Settings** (logout, account, etc.).
5. Do **not** deep-test Chat from profile.
6. Optional: view another user’s profile from Explore/Feed → Follow / Unfollow.

**Pass:** Profile loads; edit saves; follow toggles.

**Fail:** Blank profile; save no-ops; follow dead.

---

## Step 12 — Create (+) / Studio smoke

**Goal:** Smoke only — not full Superpowered QA. Do **not** change DSP values.

1. Tap **+** / Create / Studio entry.
2. Open or create a project/draft if possible.
3. Confirm recorder / import / timeline UI opens without crash.
4. If a **SYNCED** draft ready to publish exists → proceed to Step 13.
5. If no publishable draft: skip publish chain; note “no SYNCED draft”; jump to Step 15 with existing Feed clips.

**Pass:** Studio opens; no crash on enter/exit.

**Fail:** Crash on +; stuck loading engine.

---

## Step 13 — Publish → Feed Clip prompt

**Locked:** After publish success, prompt like *“Make a short Feed Clip for this song?”* with **Create Feed Clip** / **Not now**.

1. Publish a SYNCED draft (cover required, 1–3 genres, caption as needed).
2. On success → **post-publish Feed Clip prompt** must appear.
3. Tap **Not now** once (on a throwaway or re-test) → dismisses cleanly; track still published.
4. Publish again or use Library **Create Feed Clip** on a published track → continue Step 14.
5. Confirm published track appears on Explore / public profile.

**Pass:** Prompt shows; Not now works; Create continues.

**Fail:** No prompt; publish fails; track missing socially.

---

## Step 14 — Feed Clip trimmer

**Locked:** Window **10s–30s**; drag handles (Instagram-style); preview loop; client trim upload.

1. Open Create Feed Clip for a published track.
2. Confirm waveform / selection UI (Views-based trimmer after Skia crash fix — must not crash).
3. Drag start/end; selection cannot go below 10s or above 30s.
4. Preview/play selection.
5. Confirm / upload → success → land Feed or success state.
6. **Abuse:** drag wildly; tap confirm twice.

**Pass:** No Skia/native crash; constraints hold; clip created.

**Fail:** Crash on open; cannot drag; upload hangs; silent fail.

---

## Step 15 — Feed consume

**Locked:** Dedicated Feed player (not global mini). Autoplay on focus. Loop **3×** then center **Replay**. Heart = `FeedClipLike` only (not Liked Songs).

1. Open **Feed** tab.
2. First clip autoplays.
3. Swipe vertical to next → previous pauses; new autoplays.
4. Stay on one clip through 3 loops → Replay button appears; tap Replay resumes.
5. Heart → liked state; unlike. Confirm Liked Songs library did **not** gain the full track solely from this heart.
6. Follow artist from rail if shown.
7. Empty / error / retry if feed empty — note state.

**Pass:** Isolation from mini-player; 3-loop + replay; like works.

**Fail:** Mutates global queue wrongly; no autoplay; infinite loop with no replay; crash on swipe.

---

## Step 16 — Feed comments sheet

**Locked:** Comments shared with parent **track** (`TrackComment`). Expect Instagram-like **half-sheet** from bottom.

1. On a Feed card, tap Comments.
2. Sheet should rise ~half screen (not full opaque takeover forever).
3. List loads; post a comment; appears.
4. Dismiss sheet → still on same Feed card; audio behavior noted.
5. Keyboard: input remains usable.
6. **Abuse:** open/close sheet rapidly.

**Pass:** Half-sheet UX; CRUD works.

**Fail:** Full-screen only / wrong route to Now Playing; cannot comment; keyboard covers.

---

## Step 17 — Open Full Track handoff

1. On Feed card, tap **Open Full Track** / **Open Full Song**.
2. Global player should take over with **full mix** (not clip-only).
3. Mini-player appears; Feed player should not fight audio (note if both play — Fail).
4. Back / leave player → app stable.

**Pass:** Clean handoff to global player with full track.

**Fail:** Silence; double audio; wrong track; crash.

---

## Step 18 — Library Edit / Remove Feed Clip

1. Library → Published track that has a clip.
2. Menu should offer **Edit Feed Clip** / **Remove from Feed** (or equivalent) when clip exists; **Create** when not.
3. Edit → trimmer with existing range (or recreate) → save.
4. Remove → confirm → clip gone from Feed; **full song stays published**.
5. Create again → replaces (1 clip per track).

**Pass:** Manage clip without unpublishing song.

**Fail:** Missing actions; delete unpublishes song; edit crashes.

---

## Step 19 — Navigation / back stack

1. Deep path: Home → Explore → track → Now Playing → back → Explore still correct.
2. Feed → comments sheet dismiss → Feed.
3. Profile → Edit → back.
4. Studio → back to tabs.
5. Bottom tabs: switch Home ↔ Feed ↔ Library ↔ Profile rapidly (**abuse**).
6. With mini-player visible, switch all tabs — mini stays docked correctly.

**Pass:** No stuck screens; back predictable.

**Fail:** Black screen; tab loses state badly; cannot leave modal.

---

## Step 20 — Dead UI sweep

Walk every visible control on main shells and mark dead ones:

| Screen | Sweep |
|--------|--------|
| Home | Every card CTA, see-all, icons |
| Explore | Rows, filters, headers |
| Feed | Rail icons (heart, comment, follow, share/save stubs) |
| Library | ⋮ menus, filters, empty CTAs |
| Profile | Stats taps, buttons, settings rows |
| Now Playing | Every control |
| Publish sheet | Fields + submit |

Log each dead/non-working element in findings **Dead / non-working UI** table.

---

## Explicitly out of scope

| Area | Action |
|------|--------|
| **Chat / DMs / voice notes** | Skip all entry points |
| Superpowered DSP value changes | Do not retune |
| Admin dashboard | Skip |
| Contests / coins deep flows | Smoke only if visible; else skip |
| Offline downloads | N/A |
| Shuffle | Not in product this phase |

---

## After testing

1. Fill **Summary** table in [`full-app-qa-findings.md`](./full-app-qa-findings.md).
2. Ensure every Fail has Severity + repro steps.
3. Attach or path screenshots if stored locally.
4. Hand findings back to Cursor for fixes (do not invent APIs; match backend `docs/features/*`).

---

## Quick ADB helpers

```powershell
$adb = "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe"

# Devices
& $adb devices

# Launch app (replace package if different)
& $adb -s emulator-5554 shell monkey -p com.vibeogram.app -c android.intent.category.LAUNCHER 1

# Screenshot to PC
& $adb -s emulator-5554 exec-out screencap -p > "$env:USERPROFILE\Desktop\vibeogram-qa.png"

# Logcat crash slice
& $adb -s emulator-5554 logcat -d *:E | Select-Object -Last 80
```

> Package id may differ in Maulik’s APK — discover with:
>
> `& $adb -s emulator-5554 shell pm list packages | Select-String -Pattern 'vibe|audio|expo|helloworld|shrey'`

---

## Reference product docs (read-only)

| Doc | Why |
|-----|-----|
| `audio-social-backend/docs/features/global-player.md` | Mini, repeat, 30s plays, NP comments |
| `audio-social-backend/docs/features/feed.md` | Clips, trimmer, 3-loop, Open Full |
| `audio-social-backend/docs/features/publish.md` | Publish gate |
| `audio-social-backend/docs/features/track-comments.md` | Comment rules |
| `audio-social-backend/docs/features/explore.md` / `home.md` / `search.md` | Discovery surfaces |
| `audio-social-backend/docs/project-context.md` | Cross-repo SSOT |
