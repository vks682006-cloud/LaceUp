# LaceUp

LaceUp is a running and sports platform with a responsive community dashboard built using React, Vite, React Router, Recharts, and Lucide.

## Getting started

```sh
npm install
npm run dev
```

Create a production build with `npm run build`, run ESLint with `npm run lint`, and run tests with `npm test`.

## Firebase authentication setup

1. Create a Firebase project and register a Web app in Project settings.
2. In Firebase Authentication, enable the **Email/Password** sign-in provider.
3. Create a Cloud Firestore database.
4. Copy the Web app config values from Project settings into a root `.env.local` file, using `.env.example` as the template. Do not commit `.env.local`.
5. In Firestore Rules, allow an authenticated user to access only their own profile document:

   ```text
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{userId} {
         allow read, write: if request.auth != null && request.auth.uid == userId;
       }
     }
   }
   ```

Restart the Vite dev server after changing `.env.local`. Registration creates a Firebase Authentication account and saves its profile to `users/{uid}` in Firestore; login reads that profile. Until the Firebase config is provided, the app stays in local demo mode.

## Features

- Activity feed with route previews, kudos, comments, and feed filters
- Activity detail pages with route, splits, pace, heart-rate, and elevation views
- Activity logging with live pace calculation and optional GPX file selection
- Training charts, a weekly activity heatmap, and personal records
- Route and segment discovery with distance, terrain, and surface filters
- Monthly challenges, runner suggestions, and editable weekly mileage goals
- Logged activities, kudos, comments, goals, and theme preference persist in local storage
- Firebase email/password authentication and Firestore user profiles when configured

The app starts with sample activities and uses illustrative route previews and analytics; no external map service or account is required.
