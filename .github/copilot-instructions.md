# Project Instructions

## What this is

A React/Vite portfolio application under setup. The current UI is a single-page portfolio shell with placeholder portfolio and contact content.

## Stack and versions

- React 19.3.1 and React DOM 19.3.1
- Vite 8.4.0 with `@vitejs/plugin-react` 6.3.0
- Tailwind CSS 4.3.5 with `@tailwindcss/vite` 4.3.5
- Motion 15.0.2
- ESLint 10.15.0
- JavaScript ES modules; npm with `package-lock.json`

## Commands

- Install: `npm install`
- Run: `npm run dev`
- Build: `npm run build`
- Preview: `npm run preview`
- Lint: `npm run lint`
- Test: no test script or test runner is configured

## Architecture

- `index.html`: browser entry document and `#root` mount point
- `src/main.jsx`: imports global CSS and renders `App` inside `StrictMode`
- `src/App.jsx`: primary UI, section navigation, pointer motion, and reduced-motion behavior
- `src/App.css`: component-specific backdrop and terminal styles
- `src/index.css`: Tailwind import, design tokens, base styles, and global focus/reduced-motion rules
- `src/components/`: existing navbar/component location; `Navbar.jsx` is currently empty
- `src/pages/`: placeholder page files; all are currently empty
- `src/assets/`: source assets directory
- `public/`: static files served from the site root
- Request/feature flow: browser loads `index.html`, React mounts `App` from `main.jsx`, and UI sections are currently anchor-linked within `App.jsx`

## Conventions

- Use semicolon-free JavaScript and JSX files with two-space indentation
- Use Tailwind utilities and the existing theme tokens such as `text-accent`, `bg-ink`, `bg-panel`, and `border-line`
- Prefer Tailwind utilities in JSX for component styling and responsive layout; use `index.css` for theme tokens and shared base styles, reserving `App.css` for styles not reasonably expressed as utilities
- Preserve `useReducedMotion` behavior and avoid direct animation DOM updates in React state
- ESLint applies browser globals and React Hooks/Refresh rules to `*.js` and `*.jsx`
- Tests would belong beside the code they cover, but no test convention is established

## Gotchas

- `App.jsx` is the only implemented UI; the existing files under `src/pages/` are empty and unused
- `src/components/Navbar.jsx` is empty
- `public/` is empty, so `/resume.pdf` is currently missing and `/favicon.svg` in `index.html` is unresolved
- `TODO.md` is planning documentation; its MySQL/Formspree/Vercel items are plans, not implemented infrastructure
