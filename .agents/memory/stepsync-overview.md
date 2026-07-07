---
name: StepSync mobile app overview
description: Key decisions, privacy rules, and architecture for the StepSync Expo mobile app
---

## Architecture
- Frontend-only persistence via AsyncStorage (no database, no backend calls from mobile)
- All contexts: AuthContext, StepsContext, ChallengesContext, WellnessContext — all AsyncStorage-backed
- expo-sensors@~15.0.8 (Pedometer) for step tracking — must match Expo SDK version exactly

## Color system
- Dark-first: `#080F1E` background, `#2DD4BF` teal primary, `#FB923C` coral accent
- `constants/colors.ts` has `{ light: {...}, dark: {...}, radius: 14 }`
- `useColors()` accesses `colors.dark` directly (not via cast) to avoid TypeScript errors

## Privacy rules (non-negotiable)
- Team challenges: leaderboard shows team aggregate names only — `joinChallenge()` MUST NOT add individual "You" participant for type==='team'
- Wellness entries (stress, BP, HR, mood) stored only on device, never surfaced in chat or leaderboards
- Chat privacy banner: "No wellness or step data is shared in chat"

## Auth routing
- `useSegments()[0]` determines current group — only redirect when on wrong group (auth vs tabs)
- Preserves deep links (chat/[id], exercise/[id]) when already authenticated

## Screens built
- `app/(auth)/login.tsx` — MS SSO mock with demo accounts
- `app/(tabs)/index.tsx` — Dashboard (step ring, charts, challenges, badges)
- `app/(tabs)/challenges.tsx` — Team/Individual toggle, status filters
- `app/(tabs)/community.tsx` — Events + Chat tabs
- `app/(tabs)/health.tsx` — Wellness summary + exercise library
- `app/(tabs)/profile.tsx` — User card, points, badges, settings
- `app/challenge/[id].tsx` — Full challenge detail + leaderboard
- `app/chat/[id].tsx` — Group chat (FlatList inverted pattern, send message)
- `app/exercise/[id].tsx` — Exercise detail with workout timer
- `app/wellness-log.tsx` — Mood, stress 1–10, BP, HR, notes

**Why:** Day-boundary reset for step totals not yet implemented — steps from midnight rollover won't auto-reset if app stays open across midnight. Consider adding date-change subscription in StepsContext if reported.
