# StudyBuddy — Find Your Perfect Study Partner

A playful, modern, student-friendly social learning platform built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Lucide Icons**, and **Firebase**.

## Features Included

- **Landing Page, Auth & 6-Step Onboarding** (`/`, `/login`, `/signup`, `/onboarding`)
- **Personalized Dashboard** (`/dashboard`): weekly stats, top compatibility matches, Study Now live buddies, upcoming sessions, active groups, weekly study chart, and goal progress bars
- **Study Partner Discovery** (`/discover`): search, multi-filter (subject, availability, learning style, format), transparent weighted compatibility score (35% subject, 25% availability, 20% learning style, 10% interests, 10% goals), and connection request flow
- **Study Groups** (`/groups`, `/groups/[id]`): create public/private groups, join/request access, member list, and group discussion
- **Study Sessions** (`/sessions`): time-zone aware scheduling, invite buddies, RSVP accept/decline, upcoming & past tabs
- **Direct Messaging** (`/messages`, `/messages/[id]`): chat with connected study buddies
- **Pomodoro Focus Rooms** (`/focus`): timestamp-synced countdown timer, customizable durations, phase switcher, participants list, create new rooms
- **Goals, Streaks & Achievements** (`/goals`): personal goals with progress bars, streak tracking, and unlockable badges
- **Profile & Settings** (`/profile`, `/settings`): edit profile, subjects, and study target; view Firebase status and reset demo data

> **Note:** AI recommendations are intentionally skipped in this build per project direction; matching uses the deterministic compatibility engine.

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables:
   `.env.local` is already configured with your Firebase project (`life-xp-f4048`). See `.env.example` for all supported keys.

3. Run the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) and click **Try Interactive Demo** or sign up with Email & Password.
