# GiftLedger design

## Identity

"The gift tag ledger." Deep plum `#4A1942` with apricot `#F4A261` on warm ivory `#FBF3E7`, Fraunces serif display type, gift tag shaped cards (punched hole, string notch, dashed stitch border, apricot under tag), and a vertical deadline timeline home with big days left numbers. Navigation: top segmented tabs on wide screens, a plum bottom bar with an apricot active pill on phones. Refresh motif: a gift box lid lifting and settling.

Distinctness check: RentReady is blueprint navy, Archivo sans, left rail, floorplan grid hero and a rotated score stamp. WarmCheck is an amber hearth arch with a floating dock. GiftLedger shares neither palette, font, navigation chrome, hero treatment nor card shape with either; its home is a timeline, not a score hero or a checklist. No screen could be mistaken for the previous app.

## Tokens

- Palette: plum `#4A1942`, plum dark `#33102D`, apricot `#F4A261`, apricot deep `#B85C1E`, ivory ground `#FBF3E7`, surface `#FFFDF8`, ink `#3B1234`, urgency safe green, soon amber, urgent apricot deep, expired red.
- Type: Fraunces 800 for display and big numbers, Fraunces 700 for buttons and pills, system sans for body. Display 36 phone, 50 wide.
- Radii: cards 26, sheets 34, inputs 16, buttons and chips fully round pills.
- Spacing: 8 point grid. Shadows: soft plum card shadow, apricot glow under the primary CTA.
- Glass: two layer structure wherever frosted surfaces appear (outer shadow view, inner overflow hidden clip around the blur), so Android never paints a hard plate.

## Screens and flow

1. Welcome gate: gift mark, headline, four options (Continue with Google, Create account with name, email, password and confirm match check, Log in with forgot password, Continue without an account). Guest mode is per visit only.
2. Ledger (home): value at risk hero card with urgent, soon, expired and undecided counts, filter chips, then the deadline timeline of gift tag cards. Each card shows item, person, store, price, receipt, return by date, big days left number, urgency pill, decision chips, and Edit, Draft a note and Delete actions.
3. Add or edit gift: gift details, return window with date, window stepper and preset chips, receipt toggle, live deadline preview, decision chips, visible saved confirmation.
4. Coach: pick a gift, pick thank you, exchange or return draft, optional note, result with LIVE or DEMO badge and tips; plus a returns question box.
5. History: all gifts with deadlines, past coach drafts tap to read, clear history.
6. Settings and profile: account card or full profile editing (picture, display name, email, sign in method, password reset, sign out), ledger shortcuts, demo load or clear, history with clear control, help and about with version read from app config.
7. Help: returns basics FAQ and the store policy disclaimer.

## Animation plan

- Spring press compression to 0.95 with overshoot settle on every button; chips pop when selected; haptic tap on primary actions and selection changes (silent on web).
- Cards rise in with a 70ms stagger spring on every screen.
- Refresh: gift box lid lifts and tilts while refreshing, wired to pull to refresh on native and the header button on web. No stock spinner as the motif.
- Screen transitions fade; timeline rail dots carry urgency colour so state is visible at a glance.
- Bouncing dots while the coach writes; a button never freezes.

## Responsive

Breakpoints at 600, 840 and 1280. Phones (360, 390, 430): single column timeline, plum bottom bar. Foldable folded (600): wider content cap. Tablet and foldable unfolded (840): two pane ledger with the timeline left and the value at risk card right, top segmented tabs. Desktop (1024, 1440): centered shell, same two pane layout, hover friendly targets. Tap targets stay at least 44px, no horizontal scrolling, layouts reflow on resize.

## Visual self check

Premium rules: bold display type as a design element, one disciplined theme colour pair on clean ivory, fully round pill buttons and chips, 26px card radius, generous whitespace, big bold key numbers (value at risk, days left) with quiet labels, layered tag cards over tinted ground. Distinctness: timeline plus gift tags plus plum and apricot plus Fraunces plus top segmented tabs; unlike RentReady and WarmCheck on every axis listed above.
