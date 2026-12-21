# Solvyn

Adaptive student career preparation web app built with **React + Vite**.

**Live Demo:** [https://solvyn-rho.vercel.app](https://solvyn-rho.vercel.app)

## Features

- **Adaptive Onboarding & Classification:** Assesses student readiness and tailors the starting plan.
- **Today Plan:** Daily study sprint view focused on actionable next steps.
- **DSA Learning Paths:** Topic-based practice lists with persistent local progress tracking.
- **Practice Quizzes:** Interactive quizzes with automated scoring and explanations.
- **Company News & Dashboard:** Curated industry updates, progress overview, and theme/settings controls.

## Tech Stack

- React (functional components & hooks)
- Vite
- React Router DOM
- LocalStorage state persistence

## Project Structure

```text
src/
├── components/   # Auth, layout, onboarding, today view & reusable UI primitives
├── data/         # Companies, DSA topics, onboarding questions & quiz bank
├── pages/        # Dashboard, DSA, News, Quizzes, Settings
├── styles/       # Global stylesheet
├── utils/        # Student classifier, storage & theme helpers
├── App.jsx
└── main.jsx
```

## Run Locally

```bash
git clone https://github.com/Annamdevula-Nissi-Grace/Solvyn.git
cd Solvyn
npm install
npm run dev
```

Build for production:

```bash
npm run build
```
