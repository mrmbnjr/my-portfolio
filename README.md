# Portfolio Project

A React and Vite portfolio project intended to serve as the main portfolio application.

> The project is currently in the setup stage. The starter interface in `src/App.jsx` includes the initial Vite/React example and is ready to be replaced with portfolio content.

## Tech Stack

- **React 19** - Component-based UI development
- **JavaScript (ES modules)** - Application source language
- **Vite 8** - Development server, hot module replacement, and production bundling
- **MySQL** - Database
- **Tailwind CSS 4** - Utility-first CSS framework
- **Motion** - Animation library
- **ESLint 10** - JavaScript and JSX linting
- **npm** - Dependency and script management

## Project Structure

```text
my-portfolio/
|-- public/                  # Static files served from the site root
|   `-- ai-mark.png         # Public image asset
|-- src/
|   |-- assets/              # Source image and media assets
|   |   `-- portrait.jpg     # Portrait asset
|   |-- App.css              # Component-specific styles
|   |-- App.jsx              # Main application component
|   |-- index.css            # Global styles and CSS variables
|   |-- main.jsx             # React entry point
|   |-- components/          # Reusable UI components
|   |   |-- Navbar.jsx       # Site navigation
|   |   `-- PortraitCanvas.jsx # Portrait canvas component
|   |-- lib/                 # Shared application utilities
|   `-- pages/               # Portfolio page sections
|       |-- About.jsx        # About page
|       |-- Contact.jsx      # Contact page
|       |-- Home.jsx         # Home page
|       `-- Project.jsx      # Projects page
|-- .gitignore               # Git exclusions
|-- eslint.config.js         # ESLint configuration
|-- index.html               # HTML entry document
|-- package-lock.json        # npm dependency lock file
|-- package.json             # Project metadata, scripts, and dependencies
|-- vite.config.js           # Vite plugins and development configuration
|-- TODO.md                  # Project planning notes
`-- README.md                # Project documentation
```

## Application Flow

1. `index.html` provides the `#root` mount element.
2. `src/main.jsx` imports global styles and renders `App` with React `StrictMode`.
3. `src/App.jsx` contains the main UI and currently uses React state for a counter.
4. `src/index.css` and `src/App.css` provide global and component styles.

## Dependencies

### Runtime Dependencies

| Package | Purpose |
| --- | --- |
| `react` | React UI library |
| `react-dom` | Browser rendering for React |
| `tailwindcss` | Tailwind CSS package |
| `@tailwindcss/vite` | Tailwind integration for Vite |
| `motion` | Animation utilities |

### Development Dependencies

| Package | Purpose |
| --- | --- |
| `vite` | Frontend build tool and development server |
| `@vitejs/plugin-react` | React JSX and Fast Refresh support |
| `@vitejs/devtools` | Vite development tools |
| `@vitejs/devtools-rolldown` | Rolldown integration for Vite development tools |
| `@vitejs/devtools-vite` | Vite-specific development tools integration |
| `eslint` | JavaScript lint runner |
| `@eslint/js` | Recommended JavaScript ESLint rules |
| `eslint-plugin-react-hooks` | React Hooks lint rules |
| `eslint-plugin-react-refresh` | React Fast Refresh lint rules |
| `globals` | Shared browser and environment globals |
| `@types/react` | React type declarations for tooling |
| `@types/react-dom` | React DOM type declarations for tooling |

## Development Tools

- `npm run dev` - Start the Vite development server
- `npm run build` - Create a production build in `dist/`
- `npm run preview` - Preview the production build locally
- `npm run lint` - Run ESLint across the project

## Getting Started

Use a Node.js version supported by Vite 8 and a recent npm release.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, typically `http://localhost:5173/`.