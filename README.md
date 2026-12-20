# InterviewAI (InterviewOS)

The project is split into two parts:

- `frontend/` contains the React, TypeScript, Vite, and Tailwind application.
- `backend/` contains a Node.js HTTP API. Interview records persist in `backend/data/interviews.json` (created automatically and ignored by Git).

## Run locally

Install dependencies from the project root:

    npm install

Start the frontend and backend together:

    npm run dev

The frontend is available at http://localhost:5173 and the API at http://localhost:3001. Vite proxies `/api` requests to the backend.

You can also run each service separately in its own terminal:

    npm run dev:frontend
    npm run dev:backend

## API

- `GET /api/health` — service status
- `GET /api/dashboard` — session count and practice time
- `GET /api/interviews` — saved interviews, newest first
- `POST /api/interviews` — save an interview (`role`, `difficulty`, `durationMinutes`, and `answers`)

This is a local prototype API without user accounts or authentication. Do not expose it to untrusted networks or store sensitive information in it.

## Verify

    npm test
    npm run build
