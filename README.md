# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/d00372a2-f1ae-4758-9735-fcb1f44caabe

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/d00372a2-f1ae-4758-9735-fcb1f44caabe) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/d00372a2-f1ae-4758-9735-fcb1f44caabe) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/tips-tricks/custom-domain#step-by-step-guide)

## Real-world sync engine

The dashboard now mirrors real-world achievements inside the game world. The sync engine fetches IRL accomplishments (grades, focus sessions, wellness check-ins, teamwork) and translates them into quest progress, unlocked paths, and mood streaks.

### Environment variables

Create a `.env` or `.env.local` file in the project root with the following entry to point at a live sync API:

```bash
VITE_SYNC_API_BASE=https://your-sync-api.example.com
```

The app expects two endpoints under this base URL:

- `GET /events` → returns an array of IRL accomplishment objects (id, type, title, description, timestamp, payload)
- `GET /goals` → returns an array of upcoming IRL goal objects (id, title, dueDate, description, category, targetValue)

If the environment variable is missing or the API is unreachable, the sync engine automatically falls back to rich mock data, logs a friendly warning, and continues to update the UI without regressing progress.

### Mock & testing tips

1. Omit `VITE_SYNC_API_BASE` locally to exercise the built-in mock events and upcoming goals.
2. Re-trigger the sync manually from the "Real-World Sync" panel on the dashboard or wait for the auto-sync interval (2 minutes by default).
3. Watch the Sync Log and toast notifications to verify how IRL events influence the quest board, desktop world, and platformer paths.
4. Check `src/services/syncEngine.ts` for the mock payload structure if you need to stub additional responses.
