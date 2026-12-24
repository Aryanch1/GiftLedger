# GiftLedger

A gift return deadline tracker for people who receive (and give) gifts with return windows. Enter each gift once and GiftLedger works out the return deadline, counts the days left, flags urgency, totals the money still at risk, and drafts kind thank you notes and polite exchange or return messages.

Built by Aryanmouli Cherupalli. Live web link: coming soon. Figma design file: https://www.figma.com/design/4n5jEa1zFi9CEFqpkMRSBa

## Who it helps

Anyone after a birthday or holiday with a pile of gifts, wrong sizes, duplicates and receipts in three different bags. Also gift givers who hold the receipt and the deadline when an exchange is needed.

## Features

- Deadline timeline: every gift on one vertical timeline, soonest deadline first, big days left numbers.
- Urgency status per gift: safe (over 7 days), soon (4 to 7), urgent (0 to 3), expired.
- Value at risk: money still recoverable across undecided, return and exchange gifts with open windows.
- Full gift records: item, store, price, date, return window days, receipt yes or no, person, given or received, keep, return, exchange or undecided decision.
- Coach drafts: thank you notes, polite exchange messages and polite return messages, plus returns questions. Live answers come from a Python serverless backend calling Gemini server side; without a key a clearly labelled DEMO on-device engine answers.
- Five clearly labelled DEMO gifts on first open, clearable in one tap.
- History of past coach drafts for one tap reuse; selections start fresh every visit; clear history in Settings.
- Accounts from day one: Welcome gate with Continue with Google, Create account, Log in with forgot password, and Continue without an account. Guest mode is per visit only. Profile editing with picture, display name, email and sign in method, password reset and sign out. Firebase project wiring is ready in code and activates once the project config is added; until then the app runs in full local and guest mode.
- Premium plum and apricot design on warm ivory, Fraunces display type, gift tag cards, spring animations, a gift box lid refresh motif, and responsive layouts for phones, foldables, tablets and desktop.

## Run it

```bash
npm install
npm run web        # web
npm run android    # Android via Expo
npm run ios        # iOS via Expo Go
npm test           # Node deadline tests plus Python backend tests
npm run typecheck  # TypeScript
npm run lint       # ESLint
```

Web export: `npx expo export --platform web` (output in `dist/`). Android preview APK profile is in `eas.json`. iOS runs from the same Expo codebase via Expo Go and the live web app.

## Tech stack

React Native and Expo (SDK 58) with TypeScript, one codebase for Android, iOS and web. Python serverless backend on Vercel (`api/coach.py`) calling Google Gemini `gemini-3.5-flash-lite` with the key held server side only in the `GEMINI_API_KEY` environment variable. Firebase Authentication and Firestore wiring (platform split modules, owner only security rules in `firestore.rules`) ready for the app Firebase project. Reanimated spring motion, gesture handler, blur glass, haptics and linear gradients from the official Expo ecosystem.

Store policies vary and change. GiftLedger computes deadlines from your entries; always confirm the deadline and receipt rules with the store.

## License

MIT License. Copyright (c) 2026 Aryanmouli Cherupalli. See [LICENSE](LICENSE).
