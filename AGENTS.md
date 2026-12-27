# Project notes

- The app is an Expo phone app under `expo/` (Expo Router, NativeWind); there is no web app. Why: the user asked for iPhone and Android.
- Tabs are defined once in `expo/lib/tabs.ts`; both tab layouts map over it. Why: the phones and Quick view must not drift.
- App data lives in `expo/lib/store.tsx` (in-memory sample data from `expo/lib/data.ts`); screens read it only through `useStore`. Why: a backend can replace the provider later without touching screens.
- Feature components live in `expo/components/study/`; pure wording and maths in `expo/lib/format.ts`, covered by `bun test`.
- Screens pushed over the tabs (Settings, Notes, a note) are stack routes in `expo/app/`, registered in `expo/app/_layout.tsx` with the shared `pushed` header options. Why: the tab bar holds five places at most.
- Notes are shared with React Native's `Share` (the phone's share menu); no accounts or friends list. Why: the user chose it.
