# Aryan Gold

A small static website for "Aryan Gold" (frontend-only). This repository contains HTML, CSS and JavaScript files used by the site.

## Contents

- `index.html` — main landing page
- `login.html` — login UI
- `admin.html` — admin dashboard UI
- `css/` — stylesheets (including `style.css`, `admin.css`, and `tailwind.css`)
- `js/` — JavaScript source files (site logic, admin scripts, Firebase configuration, etc.)
- `logo.jpeg` — project logo

## Quick start (run locally)

This is a static site. To view it locally:

1. Open the project folder in your file explorer (or editor).
2. Open `index.html` in your browser (double-click or right-click -> Open with > Browser).

Optional: run a simple local static server (recommended if you use modules or need CORS):

- Using Python 3 (Windows PowerShell):

```powershell
# from the repository root
python -m http.server 8000
# then open http://localhost:8000 in your browser
```

- Using Node.js (if you have `http-server` installed):

```powershell
npx http-server -p 8000
# then open http://localhost:8000
```

## Development notes

- JavaScript entry points:
  - `js/main.js` — main site interactivity
  - `js/admin.js` and `js/admin-login.js` — admin related UI
  - `js/firebase-config.js` — contains Firebase config (do not commit secrets)

- CSS:
  - `css/style.css` — main styles
  - `css/admin.css` — admin styles
  - `css/tailwind.css` — Tailwind compiled file (if used locally)

- If you change Firebase credentials or other secrets, avoid committing them to public repos. Use environment variables or a secrets manager for production.

## Testing / Linting

This project doesn't currently include an automated build, tests, or linters. Consider adding a minimal toolchain if you plan to extend the project:
- `eslint` / `prettier` for JS
- `stylelint` for CSS
- A small GitHub Actions workflow for deployment/tests

## Deployment

Because it's static, you can host it on GitHub Pages, Netlify, Vercel, or any static hosting provider. For GitHub Pages, push to the repository and enable Pages in repository settings (use `main` branch / root).

## Contributing

- Create issues for bugs or feature requests.
- Open pull requests for changes. Keep changes small and document them in the PR.

## License

This repository does not include a license file. If you want to publish it as open source, add a `LICENSE` file (MIT is a common choice).

## Contact

For questions about the project, contact the repository owner or maintainer.
