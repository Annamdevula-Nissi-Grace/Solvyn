# Solvyn

AI-powered student career preparation app built with Vite + React.

## Live Deployment

`Pending`: Vercel token provided earlier was invalid, so production deployment could not be completed in this session.

After creating a fresh Vercel token, run:

```powershell
$env:VERCEL_TOKEN="YOUR_NEW_VERCEL_TOKEN"
.\deploy-vercel.ps1
```

Then update this section with:

- Production URL: `https://your-app-name.vercel.app`
- Deployment date: `YYYY-MM-DD`
- Vercel project name: `solvyn`

## Project Overview

Solvyn provides:

- adaptive onboarding and student classification
- personalized today plan
- DSA learning paths with progress tracking
- quiz practice with scoring and explanations
- company news feed workflow
- dashboard and settings views

## Tech Stack

- React (functional components + hooks)
- Vite
- React Router DOM
- Modular component architecture
- Local storage persistence

## Folder Structure

```text
src/
  components/
    auth/
      Auth.jsx
    layout/
      Sidebar.jsx
      Layout.jsx
      Topbar.jsx
    onboarding/
      Onboarding.jsx
      ClassBanner.jsx
    today/
      TodayPage.jsx
    ui/
      Button.jsx
      Card.jsx
      Tag.jsx
      Loader.jsx
  data/
    companies.js
    dsa.js
    onboarding.js
    quizzes.js
  pages/
    Dashboard.jsx
    DSA.jsx
    News.jsx
    Quizzes.jsx
    Settings.jsx
  styles/
    global.css
  utils/
    classifier.js
    claude.js
    storage.js
    theme.js
  App.jsx
  main.jsx
```

## Screenshots Required

Add these files under `screenshots/` and keep exact names:

1. `login-page.png`
2. `onboarding-page.png`
3. `class-banner.png`
4. `today-page.png`
5. `dashboard-page.png`
6. `dsa-page.png`
7. `quiz-list-page.png`
8. `quiz-attempt-page.png`
9. `news-page.png`
10. `settings-page.png`
11. `sidebar-expanded.png`
12. `sidebar-collapsed.png`
13. `mobile-sidebar-open.png`

## Screenshots

Replace image paths after adding files:

![Login](./screenshots/login-page.png)
![Onboarding](./screenshots/onboarding-page.png)
![Class Banner](./screenshots/class-banner.png)
![Today](./screenshots/today-page.png)
![Dashboard](./screenshots/dashboard-page.png)
![DSA](./screenshots/dsa-page.png)
![Quiz List](./screenshots/quiz-list-page.png)
![Quiz Attempt](./screenshots/quiz-attempt-page.png)
![News](./screenshots/news-page.png)
![Settings](./screenshots/settings-page.png)
![Sidebar Expanded](./screenshots/sidebar-expanded.png)
![Sidebar Collapsed](./screenshots/sidebar-collapsed.png)
![Mobile Sidebar](./screenshots/mobile-sidebar-open.png)

## Run Locally

```powershell
npm install
npm run dev
```

## Build

```powershell
npm run build
```

## GitHub Push

Repository target:
`https://github.com/Annamdevula-Nissi-Grace/Solvyn`

Run:

```powershell
.\push-github.ps1 -Branch main -CommitMessage "Refactor Solvyn project structure"
```

## Manual Push Steps

```powershell
git init
git add .
git commit -m "Refactor Solvyn project structure"
git remote add origin https://github.com/Annamdevula-Nissi-Grace/Solvyn.git
git branch -M main
git push -u origin main
```

## What I Need From You To Finalize README

1. Vercel production URL after successful deploy.
2. All screenshot files with exact names listed above.
3. Optional:
   app demo GIF name if you want a demo section.

