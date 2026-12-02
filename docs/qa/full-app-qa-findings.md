# Full App QA Findings

**Build:** `C:\Users\ASUS\Downloads\VibeOGram.apk` (installed on Pixel_7 emulator-5554)

**Tester:** 29

**Started:** 2026-11-27
**Scope:** Full app smoke + edge cases. **Skip chat flow.**

## How to use

- Follow steps in [`full-app-qa-plan.md`](./full-app-qa-plan.md) (OpenCode / device QA).
- Log every issue below under the matching section.
- Severity: `Blocker` | `Major` | `Minor` | `Polish`
- Skip Chat entirely.

---

## Summary

| Area | Pass / Fail / Partial | Notes |
|------|------------------------|-------|
| Install / launch / auth | Partial | Step 0 installed; Step 1 Pass. Step 2 Partial: signup succeeded via Login → Create Account; app returned to Home after being swiped away and relaunched, so session persisted. Entry Create Account misroutes (Major); Skip touch target, late username validation, and inert legal links logged. Wrong-password test still pending. |
| Home | Partial | Step 3 completed with issues: content loaded; a published song row engaged the docked mini-player (pause icon), artist card opened profile, pull-to-refresh spinner appeared, and 5 rapid row taps/refresh gestures did not crash. Audio could not be heard through ADB. Existing dead CTAs, avatar fallback and artist back-stack issues remain. |
| Explore / Search | Partial | Step 4: hero/Rising Creator/Top Creators/Top Songs/playlists loaded; Test audio initially played audibly but replay after finish was silent (Major). Step 5 started: Search opens from Explore with focused input, empty Recent explanation and visible keyboard; results/recents/actions pending. |
| Create (+) / Studio | Not tested | Step 12 not reached before report submission; source routes exist, device smoke not run. |
| Feed | Not tested | Steps 15–17 not reached; source Feed/player flows need device E2E. |
| Library | Not tested | Steps 10 and 18 not reached; owner menus/clip code present but not verified on APK. |
| Profile / Settings | Partial | Incidental Step 11 observations: own profile, Edit Profile screen, stats and ⋮ options sheet render; tester requests lower settings/bell placement, better edit-form spacing, and less duplicate Share UI. Repeated Share taps launch repeated OS flows. Save/Settings/follow checks pending. |
| Global player / mini-player | Partial | Mini-player visible above tabs; published Test audio was initially audible from Explore, but replay after track end was silent. Full Now Playing/queue checks not run. “No featured song yet / Unavailable” also appeared once; exact triggering tap not captured. |
| Publish / Feed Clip | Not tested | Steps 13–14 not reached; SYNCED publishable draft availability unknown. |
| Navigation / back stack | Partial | Entry Create Account misroutes; artist profile lacks visible Back and can return to a stale artist; Explore Follow misroutes to profile. Formal Step 19 pending. |

### Step-by-step results

| Step | Result | Observation |
|------|--------|-------------|
| 0 — Install | Done | APK installed on emulator-5554 before this run. |
| 1 — Launch / splash | Pass | Launcher icon opens `com.anonymous.audiosocialmediaapp`; first stable screen is the branded welcome/onboarding page with Get Started and Log In. No crash or >15s blank/freeze; stable by the 17s capture. Immediate capture caught the Android launcher before the app drew, so exact splash duration was not measured. |
| 2 — Auth (login / signup) | Partial | Login screen loads. Login → Create Account opened Signup steps 1–3; empty name disabled Continue; valid password enabled Create Account. Initial submission rejected an already-taken username only on step 3; tester changed it on step 2, resubmitted, and reached Home with tabs. Swiping app away and reopening showed branded splash → Home skeleton → loaded Home, with account still signed in. Entry Create Account misroutes; taste Skip touch target, inert legal links, and signup copy/layout logged. Wrong-password login has not been tested (revisit at logout); no auth blocker. |
| 3 — Home | Partial — completed with issues | Initial skeletons resolved to header, Featured Artists, Made for your vibe, Trending, and Contest. A published Test audio Trending row engaged the mini-player above tabs (Play became Pause); audible output cannot be verified via screenshot/ADB. Pull-down displayed a refresh spinner; content stayed visible after five rapid refresh gestures. Five rapid taps on the song row produced no crash or visible duplicate screen. Artist profile opened; back affordance/history issues logged. Blank avatars, dead ⋮/Contest buttons and greeting copy remain findings. |
| 4 — Explore | Partial — completed with issues | All-time hero, Rising Creator, Top Creators, Top Songs and Discover playlists rendered (tester scrolled to lower sections and returned). Tapping published Test audio hero Play initially engaged mini-player and produced audible sound. After the short song finished, tester reports pressing Play again did not restart sound; mini-player displayed Test audio and a Pause icon while silent. Rising Creator Follow misroutes; Contest Join/Share and Top Songs ⋮ inert. Draft/unpublished exclusion cannot be proven from this catalog sample. Apparent hero overlap was not persistent in a later steady screenshot; its cause is undetermined. |
| 5 — Search | Partial — stopped at submission | Entry from Explore search bar opens Search with focused input, keyboard and empty Recent explanation (“Songs, collections, and artists you open will show up here.”). No field obstruction in screenshot. Song/artist results, navigation and recents not run before report submission. |
| 11 — Profile / Settings | Partial — observations only; Steps 3–10 not finished | Own profile rendered name, initials avatar, stats, featured-song empty state and Edit profile / Library buttons. Edit Profile opened with cover/avatar, display name, username and bio fields. ⋮ sheet opened with Share profile, Copy profile link and Log out; Share profile duplicates the visible cover Share icon. Tester flagged top bell/settings placement and large blank space below edit form. Repeated Share taps reportedly launched repeated OS share flows. Save and settings actions not yet tested. |

---

## Dead / non-working UI

Buttons, icons, rows, or screens that exist but do nothing or go nowhere.

| # | Screen | Element | Expected | Actual | Severity |
|---|--------|---------|----------|--------|----------|
| 1 | Welcome to VibeOGram entry / Signup password screen (Step 2) | Terms of Service | Open the terms document/link. | Tester reports no response on entry; `src/features/onboarding/screens/auth-entry-screen.tsx:122-126` renders only underlined `Text`, with no press handler/link. The signup password screen repeats this inert underlined text at `src/features/auth/screens/signup-screen-three.tsx:216-225` (code inspection; not separately tapped). | Minor |
| 2 | Welcome to VibeOGram entry / Signup password screen (Step 2) | Privacy Policy | Open the privacy document/link. | Tester reports no response on entry; same underlined `Text` has no press handler/link. Signup password screen repeats it without a handler (code inspection; not separately tapped). | Minor |
| 3 | Home — Trending | ⋮ on a song row | Open song options menu. | Tester reports no response. `HomeScreen` passes no `onMorePress` to `TrendingSection` (`src/features/home/screens/home-screen.tsx:299-317`), but `TrendingTrackRow` always shows a Pressable ⋮ with undefined `onPress` (`src/shared/components/music/trending-track-row.tsx:82-89`). | Minor |
| 4 | Home — Contest fixture | Enter Contest | Enter the advertised contest or show an unavailable state. | No response; `HomeScreen` renders `<ChallengeCard />` without `onPrimaryPress`. Product docs mark Contests deferred/fixture; visible active CTA is misleading. | Major |
| 5 | Home — Contest fixture | Listen Entries | Open entries or show an unavailable state. | No response; `ChallengeCard` gets no `onSecondaryPress` from Home. | Major |
| 6 | Explore — Contest fixture | Join & Download Stems | Open the advertised contest action or show an unavailable state. | No response; `ExploreScreen` renders `ChallengeCard` without `onPrimaryPress` (`src/features/explore/screens/explore-screen.tsx:281-290`). Contest is documented as fixture/deferred. | Major |
| 7 | Explore — Contest fixture | Share icon | Open OS share or show an unavailable state. | No response; no `onSecondaryPress` passed to `ChallengeCard`. | Minor |
| 8 | Explore — Top Songs | ⋮ on a song row | Open song options menu. | No response; `ExploreScreen` passes no `onMorePress` to `TrendingSection` (`src/features/explore/screens/explore-screen.tsx:292-303`), though the shared row displays the icon. | Minor |
| 9 | Explore hero / global mini-player (Step 4) | Play after short song finishes | Restart the published track from the beginning with audible playback. | Tester reports Test audio played audibly once, then after reaching its end tapping the hero Play again produced no sound. Screenshot shows Test audio mini-player with Pause icon despite silence. Repro: Explore → Test audio hero Play → wait until end → tap its Play again. `ExploreScreen` calls `playQueue` for hero tracks; exact native end-state cause not established. | Major |

---

## API / data flow issues

Wrong data, stale UI, failed requests, missing loading/error states.

| # | Flow | Steps | Expected | Actual | Severity |
|---|------|-------|----------|--------|----------|
| 1 | Signup username availability (Step 2) | Enter an already-taken username on signup step 2, continue to step 3, satisfy password requirements, tap Create Account. | Flag unavailable username on the username-entry step so it can be corrected there, before password submission. | Only step 3 shows “Username is already taken” after final submit; tester must navigate back to change the username. Backend rejection is clear; validation timing/recovery is poor. User-provided screenshots 2–5 in chat (personal identifiers intentionally omitted from this log). | Minor |

---

## Edge cases (multi-tap, bad input, busy API)

| # | Screen / Action | Abuse | Result | Severity |
|---|-----------------|-------|--------|----------|
| 1 | Home — refresh and song row (Step 3) | Five quick pull-down refreshes and five quick taps on a published Trending row, as prescribed for Step 3. | Refresh spinner appeared and content remained visible; mini-player engaged, no crash or duplicate screen observed. Audio and network request count not independently measured. | — |

---

## UI breaks / layout

Overflow, cut-off text, keyboard covering fields, wrong safe area, etc.

| # | Screen | Issue | Severity |
|---|--------|-------|----------|
| 1 | Music-taste onboarding — top-right Skip | Visible label appears unreliable to tap: tapping the text did not advance, while tapping just to its right opened the Welcome to VibeOGram entry screen (tester screenshots). The code in `src/features/onboarding/screens/genre-picker-screen.tsx:76-80` uses a small `Pressable` (`px-2 py-1`, `hitSlop={8}`) without a 48dp minimum target. `onSkip` at lines 59–62 clears genres and navigates to `/entry`, matching the observed destination. Repro: tap the label, then tap its right-hand area. Screenshot retained locally. | Minor |
| 2 | Signup step 1, keyboard open | Tester says layout looks awkward: form remains clustered high on screen with a large blank gap above the keyboard; screenshot shows the name field and Continue remain visible, so this is visual polish rather than input obstruction. | Polish |
| 3 | Signup steps 1–3 helper text | Tester requests clearer, more natural paragraph/copy text on the name, identity, and password screens (screenshots 1–4). Review headings/descriptions, username help, password guidance, and consent sentence for concise, consistent phrasing; no functional text error established. | Polish |
| 4 | Signup step 3, username error | Error about the username appears beneath Confirm Password on the password screen, away from the username field on step 2. Screenshot 5. | Minor |
| 5 | Home greeting | “Fresh ears for a new session” above the user's name feels awkward/generic, particularly just after signup; tester requests a clearer, more welcoming line. | Polish |
| 6 | Home — Featured Artists | Loaded artist cards show empty dark avatar circles when artists lack a profile photo, visually resembling unresolved skeletons. `mapFeaturedArtist` supplies `avatarUrl: dto.avatarUrl ?? ''` and `ArtistStory` always renders `<Image>` with no initials/default-avatar fallback (`src/features/home/utils/map-discover.ts:36-46`; `src/shared/components/music/featured-artists-section.tsx:30-38`). Tester requests an intentional no-photo placeholder. | Polish |
| 7 | Own Profile — header actions | Tester requests moving the Settings gear and notification bell lower for better spacing/reachability relative to the status bar. Screenshot shows both near the top edge; assess with safe-area spacing. | Polish |
| 8 | Edit Profile — form layout | Tester reports awkward vertical spacing: cover/avatar and fields cluster in upper portion, leaving a large unused area above the persistent mini-player/tab bar. Screenshot shows no covered inputs, so visual polish rather than a proven keyboard failure. | Polish |
| 9 | Own Profile — Share | Repeated taps reportedly launch the OS share flow multiple times instead of guarding against duplicate invocations. Repro: Profile → tap cover Share repeatedly; `src/features/profile/components/profile-hero.tsx:48-52,106-120` calls `Share.share` on each press without an in-flight guard. Tester-provided screenshot shows the button; stacked share sheets were not captured. | Minor |
| 10 | Own Profile — ⋮ sheet | “Share profile” in the options sheet duplicates the always-visible Share icon on the cover; tester finds the actions repetitive. Keep the purpose of each affordance distinct or simplify the menu. “Copy profile link” and “Log out” are separate actions; their behavior has not yet been checked. | Polish |

---

## Navigation issues

Wrong destination, stuck stack, missing back, deep-link oddities.

| # | From → To | Issue | Severity |
|---|-----------|-------|----------|
| 1 | Welcome to VibeOGram entry → Create Account | Tapping Create Account leads to the Login screen instead of Signup; tester supplied before/after screenshots, retained locally. Repro: enter onboarding, tap Create Account on entry. Root cause in `src/features/onboarding/screens/auth-entry-screen.tsx:52-55`: two consecutive `guard(...)` calls; the first completes onboarding, the second (router push to `/signup`) is dropped for 400ms. `src/app/_layout.tsx:93-99` then removes the onboarding route and selects the auth stack's Login default. | Major |
| 2 | Home → public artist profile | No visible back button on another artist's profile; header is hidden in `src/app/(tabs)/artist/_layout.tsx:4`, and the shared profile shell does not render a back control. Tester screenshot of Extra User profile shows only actions/notification. Android Back behavior still under test. | Minor |
| 3 | Home → Extra User → Home → Keshav → Back | Tester reports Back from Keshav opens the previously visited Extra User profile, then a second Back returns Home; expected direct return to Home when Keshav was opened from Home. Repro sequence as stated; likely retained hidden Artist tab stack/history (`src/shared/navigation/app-tabs.tsx:16,47-53` and `src/features/home/screens/home-screen.tsx:254-260`), mechanism not yet device-confirmed. | Major |
| 4 | Explore Rising Creator → Follow | Tapping the button labeled Follow opens the artist's public profile rather than following. Repro: Explore → Rising Creator → Follow. `src/features/explore/screens/explore-screen.tsx:240-242` explicitly routes to `/artist/[id]` instead of performing a follow mutation; state does not toggle on the card. | Major |

---

## Read-only code audit — implementation and wiring follow-ups

**Scope / confidence:** Inspected the app's routes, primary Home/Explore/Search/Profile/Settings/Library/Feed/player/studio entry points and shared controls, plus current backend feature guides. These rows are **source-code findings or test targets**, not additional APK failures. The installed APK is not proven identical to the current working tree (which already contains uncommitted changes). Chat/DM/voice-note internals and DSP settings were excluded. Existing device findings above remain the runtime evidence.

| # | Severity | Status | Finding / implementation remaining | Evidence / verification |
|---|----------|--------|------------------------------------|-------------------------|
| C1 | Major | Confirmed in code; APK symptom seen, exact tap not captured | Empty featured-song cards can create an invalid global-player entry. A new user's profile gets synthetic ID `featured-empty` and title “No featured song yet,” but the prominent Play button stays enabled and `playFeatured()` sends that object to the player. This matches the later “No featured song yet / Unavailable” mini-player screenshot; confirm by tapping that button once. | `src/features/profile/utils/map-catalog-to-profile.ts:28-45`; `src/features/profile/components/profile-featured-song-card.tsx:93-109`; `src/features/profile/components/profile-screen-shell.tsx:78-94`. |
| C2 | Major | Confirmed code logic; device play-count test pending | Meaningful plays are gated on **playhead position**, not accumulated listening time. Seeking directly beyond 30s (or beyond 50% on a short song) can trigger `recordPlay` on the next status update, contrary to the locked listening threshold. Verify with Step 8; do not treat a seek as listened time. | `src/features/player/store/player.store.ts:133-154,400-408,426-442`; backend `docs/features/global-player.md` §3.6. |
| C3 | Major | Code risk; verify with Step 15/17 | Feed autoplay does not check whether the global listener is already playing. On focusing Feed while a mini-player track is active, the Feed preview is enabled independently; `openFullTrack` pauses the preview, but returning to Feed can re-enable it while global audio continues. Verify no double audio/queue mutation on device. | `src/features/feed/screens/feed-screen.tsx:60-85,101-118`; `src/features/feed/hooks/use-feed-preview-playback.ts:85-104`; backend `docs/features/feed.md` §3.6. |
| C4 | Major | Confirmed wrong API choice; runtime pending | Opening a LIKE/COMMENT notification uses owner/studio `getTrack()` (`GET /api/tracks/:id`) for someone else's song; the backend owner route requires the requesting user to own the track. Failure falls back to the actor's profile instead of opening the published song. Use the public social-detail route for this context. | `src/features/notifications/screens/notifications-screen.tsx:76-99`; `src/features/tracks/api/service.ts:55-66`; backend `src/app/api/tracks/[id]/route.ts:25-33` and `docs/features/global-player.md` §5.1. |
| C5 | Major | Confirmed route mismatch; opening copied link untested | “Copy profile link” creates `vibeo-gram://artist/{username}`, while the `/artist/[id]` route fetches a public profile by **UUID**; sharing the link as currently constructed is likely to produce an invalid profile lookup. The scheme itself is configured; the identifier is wrong. Cover Share / menu Share also send plain text rather than this link. | `src/features/profile/components/profile-options-sheet.tsx:34-45`; `src/features/profile/hooks/use-public-profile.ts:48-57`; `app.json:8`; backend `docs/features/follow.md:15,60`. |
| C6 | Major | Confirmed code edge case; device trimmer test pending | A published track shorter than 10s (the QA song “Test audio” is displayed as 0:09) can be opened in Create Feed Clip, but the editor pads its **reported duration** to 10s and enables a 10s selection beyond the real audio. This cannot yield a real 10–30s excerpt; require a clear short-track ineligible state. | `src/features/feed/screens/create-feed-clip-screen.tsx:100-110,185-203,250-273`; `src/features/feed/components/feed-clip-trimmer.tsx:5-7`; backend `docs/features/feed.md` §3.3. |
| C7 | Minor | Confirmed no handlers; device sweep pending | Now Playing shows **More options**, **Share**, and **Video** buttons without `onPress`. Share is part of the current OS-share MVP; Video has no documented destination, so it should not look actionable until one exists. Other controls (repeat/like/comments/transport) are wired in source, but still need device checks. | `src/features/player/screens/now-playing-screen.tsx:136-143,275-348`; backend `docs/project-context.md` §7.7. |
| C8 | Minor | Confirmed code; API failure test pending | Feed clip Like and Follow toggle local state immediately but provide no mutation-error rollback or feedback. If either request fails, the visible heart/follow state can be misleading until a refetch. This is separate from the Explore Rising Creator Follow misrouting already observed. | `src/features/feed/components/feed-vibe-page.tsx:183-229`; `src/features/feed/api/hooks.ts:57-76`. |
| C9 | Minor | Confirmed missing signup wiring; device symptom logged above | Signup step 2 validates only username syntax, while an existing `useUsernameAvailability` hook/API is used in Edit Profile but never in Signup. Wire availability feedback beside the username input before proceeding to password, and keep final server-conflict handling as a fallback. | `src/features/auth/screens/signup-screen-two.tsx:29-51,86-127`; `src/features/profile/api/hooks.ts:61`; `src/features/profile/screens/edit-profile-screen.tsx:148`; backend `docs/features/edit-profile.md:184-188`. |
| C10 | Minor | Confirmed partially wired | Notifications inbox is API-backed, but its ⋮ button only displays “Notification settings coming soon” even though a Settings → Notifications page exists. That page explicitly says preferences are local to this device and **push delivery is not wired**. The inbox's small profile badge is hardcoded “U,” not the account initial. | `src/features/notifications/screens/notifications-screen.tsx:103-129`; `src/features/settings/screens/notification-prefs-screen.tsx:10-35`; backend `docs/features/notifications.md` §2 (in-app only). |
| C11 | Minor | Confirmed code; device touch test pending | Trimmer drag handles have a 28px gesture width, below the Android 48dp recommended touch target. The trimmer is Views/Gesture-based (not Skia), but opening, dragging, previewing, and save still need Step 14 device E2E. | `src/features/feed/components/feed-clip-trimmer.tsx:1-12,258-290`; `docs/qa/full-app-qa-plan.md` Step 14. |
| C12 | Major | Confirmed static-check failure | `npx tsc --noEmit` fails with **2 errors**: unsupported `borderCurve` on an `expo-image` style in Feed and an unavailable `Router` type import from `expo-router` in the Studio leave utility. This prevents a clean TypeScript check; it is not evidence of an APK crash. | `src/features/feed/components/feed-vibe-page.tsx:125-132`; `src/features/studio/utils/leave-studio-session.ts:1-8`; command run on this working tree. |
| C13 | Major | Confirmed static-check failure | `npm run lint` fails with **96 errors and 36 warnings**. Major clusters: React refs accessed/updated during render (Feed trimmer and Studio), synchronous state-setting in effects (Feed/Profile/Settings/shared sheets), Feed player object mutation, and duplicate exports in `src/features/users/index.ts`. These are tooling/source-quality failures, not individually verified UI defects. | Lint run on this working tree; examples: `src/features/feed/components/feed-clip-trimmer.tsx`, `src/features/feed/hooks/use-feed-preview-playback.ts`, `src/features/users/index.ts`. |

### Feature inventory — what is actually wired vs remaining

| Area | Current source/doc status | Still to implement or verify |
|------|---------------------------|------------------------------|
| Auth / onboarding | Email/password login, three-step signup and password-reset screens exist; session persistence passed on device. | Fix entry Create Account routing and signup availability/links; wrong-password and password-reset device checks still pending. Social login is undecided, not an assumed requirement. |
| Home / Explore / Search | Discovery rails and Search/Recent use live API hooks. The screens loaded real artist/track/playlist data on this APK. | Fix visible dead ⋮ and Follow actions; test search results/recent and playback on this build. Contest cards remain **fixtures**, not implemented contests. |
| Profile / follow / settings | Own/public profile, follow mutations, edit profile and settings routes are present. | Fix copied profile URL, empty featured-song play and profile back history; test edit/save, follow/unfollow, media upload and settings links. Push preference switches are local only. |
| Global listen player | Mini-player, queue, repeat modes, public metadata, in-line comments and play-count request code exist. Backend guide labels the feature **Partial**. | Fix C2 and C7; device-verify audio, repeat state/behavior, 30s/50% play count, comments, lock-screen metadata and mini ↔ Now Playing. |
| Library / Projects / Playlists / Albums / Publish | Owner Library menus, clip management, publish sheet, project/collection detail/edit and save flows are implemented according to current feature guides. | Device QA for each, including published-row behavior, SYNCED publish gate and post-publish Feed Clip prompt. The newly signed-up account may lack a publishable SYNCED draft. |
| Feed / Feed Clip | Feed API, clip CRUD/like, trimmer/FFmpeg upload, comments sheet and dedicated three-loop player are wired in source. Backend guide calls Feed **In Progress**. | Fix C3/C6/C8 and typecheck/lint blockers; device E2E for create → 10–30s trim → Feed autoplay/3 loops → like/comments → full-track handoff → edit/remove without unpublishing. No clip in Feed is yet confirmed on this account. |
| Studio / recording / import | Quick Record, Multitrack and Import routes/native modules exist; product context calls Studio **Partial**. | Smoke/restore/backup reliability and import format/limit hardening are open; TypeScript/lint errors need resolution. This audit did not change or retune Superpowered/DSP values. |
| Notifications | In-app FOLLOW/LIKE/COMMENT inbox, read state and badge are API-wired. | Fix C4/C10; push delivery is explicitly out of current inbox scope. |
| Planned/deferred | Contests and Coins/Wallet remain **Planned**; Admin foundation + Admin panel v1 are shipped. Project context defers subscriptions/payments. Tanpura studio module has since shipped in the app. | No live contest/prize/entry/stems/download or wallet flow should be inferred from the promotional fixture cards. Chat/DM/voice notes remain outside this QA session. |

**Checks run (read-only):** `npx tsc --noEmit` failed (2 errors); `npm run lint` failed (96 errors, 36 warnings); `npm test -- --reporter=dot` passed (5 files, 9 tests). The broad roadmap `../audio-social-backend/docs/implementation-roadmap.md` contains older Phase 2/deferred text that conflicts with newer feature-guide status (e.g. Home/Explore, playlists/albums, notifications, Search); the feature guides and inspected code were used for this inventory. No app/backend code was changed.

---

## Notes / follow-ups

- Step 2: music-taste Skip reached `/entry` via a tap just right of the text. Entry Log In correctly opens Login; entry Create Account incorrectly opens Login. Workaround: Login → Create Account opens Signup. Tester corrected an already-taken username on step 2 and signed up successfully. Session persisted across swipe-away/relaunch. Wrong-password response remains untested; revisit after logout when appropriate. Step 3 Home now Partial/completed; Step 4 Explore next.
- Contests are documented as deferred/fixture in backend `docs/features/explore.md` and project context. QA smoke only: both Home and Explore nevertheless display active prizes/CTAs that do not respond. No contest deep flow attempted.
- Tester supplied cropped screenshots in chat for Home/Explore observations; avoid reproducing signup email/username from earlier screenshots in this log.
- Profile/Edit screenshot shows a mini-player labeled “No featured song yet” with “Unavailable,” but the preceding tap sequence is not known. Reproduce before classifying as a player or empty-state defect.
- Step 4: tester clarified the replay failure happens after the audio has fully played; Explore hero Play then appears to start (mini shows Pause) but sound does not resume. Logged as Major; inspect native end/queue state during Step 6/7. No app crash observed.
- Submission snapshot: per tester request, device QA stopped during Step 5 after confirming the empty Recent screen. All later unrun steps are **not tested**, not passed. Chat/DM/voice notes alone are intentionally skipped by scope. See [team report](./full-app-qa-team-report.md) for the prioritized implementation backlog.
