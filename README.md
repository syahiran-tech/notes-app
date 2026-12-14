# Simple File Management System

Create, view, search, edit and delete text notes.


## Features
- Create, view, edit and delete notes, with a delete confirmation
- Search by title or content
- Responsive card layout with animations
- Light and dark mode

**Stack:** Vue 3, Vite, Tailwind CSS, [daisyUI](https://github.com/saadeghi/daisyui), Express, SQLite (`node:sqlite`)

daisyUI provides the buttons, cards, modals, inputs, alerts and theme styles.

**Live URL:** _https://notes-app-7tjd.onrender.com_

## Run locally
Needs Node 22.13 or newer.

    npm install
    npm run dev:api   # terminal 1: API on :3000
    npm run dev       # terminal 2: UI on :5173

Production: `npm run build`, then `npm start`, and open http://localhost:3000

Docker: `docker build -t notes . && docker run -p 3000:3000 -v notes-data:/app/data notes`

## API
| Method | Path | Action |
|---|---|---|
| GET | /api/notes | List notes |
| GET | /api/notes/:id | Get one note |
| POST | /api/notes | Create `{title, content}` |
| PUT | /api/notes/:id | Update `{title, content}` |
| DELETE | /api/notes/:id | Delete |

## Deploy on Render
1. Push this folder to GitHub.
2. In Render, create a project from the repo (it uses the Dockerfile).
3. Attach a volume mounted at `/app/data` so notes survive redeploys.
4. Generate a public domain under the service's networking settings.

## Development Process
AI tool: Claude. Prompts are summarised from my chat for readability.

### 1. Building the app
- **Prompt :** Build the assignment with the suggested stack (Vue 3, Express, SQLite, Tailwind CSS) and use daisyUI for the interface .
- **AI output:** A REST API with a SQLite database and a Vue UI with cards, search, and modals for editing and deleting.
- **How I verified it:** I ran the app locally and created notes through the UI.
- **Decision:** I chose the suggested stack and added daisyUI for ready-made, consistent components.

### 2. Improving the design
- **Prompt :** The interface looks too plain; add something to make it more interesting, such as the dark mode or a feature that is eye catching for user attention .
- **AI output:** Gradient header, coloured cards, hover and list animations, dark mode toggle and popup messages.
- **How I verified it:** I replaced `App.vue`, rebuilt the app and checked that it ran.
- **Why:** The first version worked but looked too basic.

### 3. Fixing run errors
- **Prompt :** Shared screenshots of terminal errors and asked what happened.
- **AI output:** Explained that my PowerShell version does not support `&&`, and that the build failed because `App.vue` was missing from `src`.
- **How I verified it:** I ran the commands separately, restored the file and the build worked.
- **Why:** The app had to build and run before deployment.
