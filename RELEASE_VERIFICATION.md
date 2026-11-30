# NEXORA Release Verification

This archive contains the application source, lockfiles, environment templates, automated tests, documentation, and GitHub Actions workflow. It excludes installed dependencies, generated frontend build output, runtime environment files, and runtime user uploads.

## Checks completed during this repair

- Frontend automated tests: **5/5 passed**.
- Frontend ESLint: **0 errors and 0 warnings**.
- Backend static QA: **passed; 80 backend source files checked**.
- Backend JavaScript syntax checks (`src/server.js`, `src/app.js`): **passed**.
- Backend automated tests: **11/11 passed in the project owner's local run**.
- Lazy-loaded frontend route imports: all 35 imports resolve to existing page source files.
- Runtime `.env` files: **excluded**.
- Runtime upload files: **excluded**; the application recreates upload folders when needed.

## Checks still required on the release machine

The packaging runner is Linux with Node.js 22.16.0, while the project declares Node.js >=24.15.0. The uploaded dependency folder was created on macOS and did not contain the Linux Rollup native optional package, so the post-change Vite production build could not be executed in this runner.

On the release machine, install Node.js 24.15.0 or newer and run:

```bash
cd frontend
npm ci
npm test
npm run lint
npm run build

cd ../server
npm ci
npm test
npm run check
npm run qa
```

Then configure `server/.env` and `frontend/.env` from their respective `.env.example` files. Use a test MongoDB database and test credentials for integration checks.

Live MongoDB, Google OAuth, SMTP email, Gemini API, deployment, and full browser end-to-end workflows require the corresponding external services and must be smoke-tested in the target environment.

## CI release gate

The GitHub Actions workflow runs backend tests, syntax checks, backend QA, frontend tests, ESLint, and the Vite production build on pushes and pull requests to `main` or `master`.

A green CI run plus successful environment-specific smoke tests is the release gate. This document distinguishes checks that passed from checks that still require the target environment; it does not claim unrun checks passed.
