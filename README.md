# Alejandro Cuba Ruiz's Website

Personal website for Alejandro Cuba Ruiz with links to his social media and projects.

<p align="center">
  <a href="https://github.com/alejandrocuba/alejandrocuba-website/actions/workflows/ci.yml">
    <img src="https://img.shields.io/github/actions/workflow/status/alejandrocuba/alejandrocuba-website/ci.yml?branch=main&style=for-the-badge&logo=githubactions&logoColor=white&label=CI" alt="CI Status" />
  </a>
  <a href="https://github.com/alejandrocuba/alejandrocuba-website/actions/workflows/firebase-hosting-merge.yml">
    <img src="https://img.shields.io/github/actions/workflow/status/alejandrocuba/alejandrocuba-website/firebase-hosting-merge.yml?branch=main&style=for-the-badge&logo=firebase&label=Firebase%20Hosting" alt="Firebase Hosting Status" />
  </a>
  <a href="https://github.com/alejandrocuba/alejandrocuba-website/actions/workflows/firebase-hosting-pull-request.yml">
    <img src="https://img.shields.io/github/actions/workflow/status/alejandrocuba/alejandrocuba-website/firebase-hosting-pull-request.yml?style=for-the-badge&logo=github&label=PR%20Build" alt="PR Build Status" />
  </a>
  <a href="https://github.com/alejandrocuba/alejandrocuba-website/commits/main">
    <img src="https://img.shields.io/github/last-commit/alejandrocuba/alejandrocuba-website?style=for-the-badge" alt="Last Commit" />
  </a>
</p>

<p align="center">
  <a href="https://vite.dev/">
    <img src="https://img.shields.io/badge/Vite-v8-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" />
  </a>
  <a href="https://pugjs.org/">
    <img src="https://img.shields.io/badge/Pug-v3-A65F4A?style=for-the-badge&logo=pug&logoColor=white" alt="Pug" />
  </a>
  <a href="https://developer.mozilla.org/en-US/docs/Glossary/HTML5">
    <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5" />
  </a>
  <a href="https://developer.mozilla.org/en-US/docs/Web/CSS">
    <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3" />
  </a>
</p>

## 📁 Project Structure

```bash
.
├── dist/               # Production build output
├── public/             # Static assets (images, favicon, etc.)
├── sources/            # Project source files
│   ├── css/            # CSS styles and components
│   ├── html/           # Pug components, layouts, and data
│   │   ├── _components/
│   │   ├── _data/      # Pug data files for templates
│   │   ├── _layout/    # HTML templates
│   │   └── index.pug   # Main entry point template
│   └── js/             # JavaScript files
├── package.json        # Dependencies and scripts
├── vite.config.js      # Vite configuration
└── firebase.json       # Firebase Hosting configuration
```

## 🛠️ Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (latest LTS recommended)
- [pnpm](https://pnpm.io/installation)

### Installation

1. Clone the repository:

   ```bash
   git clone <repository-url>
   cd alejandrocuba
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

### Development

Start the development server with Hot Module Replacement (HMR):

```bash
pnpm run dev
```

The site will be available at [http://localhost:5173/](http://localhost:5173/).

### Production Build

Generate the production-ready build in the `dist/` directory:

```bash
pnpm run build
```

Vite compiles the Pug templates, inlines CSS into `dist/index.html`, and outputs a flat `dist/` directory for Firebase Hosting.

### Previewing the Build

Preview the built static files with Vite:

```bash
pnpm run preview
```

Preview with full production simulation (Firebase Hosting emulator with exact headers and CSP):

```bash
pnpm run preview:prod
```

### Scripts & CI Quality Gates

```bash
pnpm run check          # Run format:check, lint:css, test, build, and budget
pnpm run format:check   # Verify Prettier formatting
pnpm run lint:css       # Lint CSS with Stylelint
pnpm run test           # Run Content Miner unit tests (node:test)
pnpm run budget         # Enforce JS bundle size budget
pnpm run test:e2e       # Run Playwright + axe-core WCAG 2.2 AA smoke tests
pnpm run update:content # Sync latest podcast episode and Medium articles
```

Pull requests automatically run formatting, CSS linting, unit tests, production build, bundle budget checks, Playwright + `@axe-core/playwright`, Lighthouse CI, and `pnpm audit --prod`.

## 🚀 Deployment

The project is configured for **Firebase Hosting**.

To deploy to production:

```bash
firebase login
firebase deploy
```

## 📄 License

This project is licensed under the GNU GENERAL PUBLIC LICENSE. See the [LICENSE](LICENSE) file for details.
