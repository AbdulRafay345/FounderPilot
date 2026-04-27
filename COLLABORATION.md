# Collaboration & IDE Setup

Welcome to the FounderPilot team! This document ensures everyone is on the same page regarding IDE setup, extensions, and collaboration workflows.

## Recommended IDEs

We highly recommend using one of the following for seamless collaboration:
1. **VS Code** (The standard choice)
2. **Cursor** (Highly recommended for AI-assisted coding)

## Essential Extensions

Regardless of your IDE choice, please install these extensions to ensure your code formatting matches the rest of the team:

- **Prettier - Code formatter**: Ensures consistent code style on save.
- **ESLint**: Catches syntax and style errors in TS/React.
- **Tailwind CSS IntelliSense**: Autocompletes Tailwind classes and shows CSS output.
- **PostCSS Language Support**: Needed for syntax highlighting in `globals.css`.

## Git Workflow

We use a standard Feature Branch workflow:

1. **Main Branch**: The `main` branch should always be deployable. Never push directly to `main`.
2. **Branch Naming**: 
   - Feature: `feat/your-feature-name`
   - Bugfix: `fix/what-you-fixed`
   - UI/Chore: `chore/clean-up-navbar`
3. **Commits**: Write clear, descriptive commit messages. E.g., "Add the risk radar component to the dashboard".
4. **Pull Requests**: Open a PR against `main`. Ensure your code builds locally (`npm run build`) before requesting a review.

## Running the Project Locally

1. Clone the repository.
2. Ensure you are using Node.js v18+.
3. Install dependencies: `npm install`
4. Run the development server: `npm run dev`
5. Access the site at `http://localhost:3000`

## Live Collaboration

If working together simultaneously, consider using **VS Code Live Share** or **Cursor's multiplayer mode** to pair-program on the same codebase in real time.
