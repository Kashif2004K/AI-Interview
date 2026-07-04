# AI Interview Platform (MVP)

This project is a focused MVP for an AI-powered interview practice platform. Users can register/login, run an AI-driven interview (text or voice), receive per-question scores and a final report, and view history of past interviews.

Key notes

- The UI uses a glassmorphism theme with motion-driven micro-interactions.
- The resume upload page was removed from the public UI because it was not working reliably; resume-related helper files remain in the repo for future rework.

## Stack

- Frontend: React (Vite) + Tailwind CSS + Framer Motion
- Backend: Node + Express + MongoDB + Mongoose
- Auth: JWT + bcrypt
- AI: OpenAI API (used for question generation, scoring, final feedback)

## Project structure (high level)

```
server/
  config/db.js
  models/
    User.js
    Interview.js
  controllers/
    authController.js
    interviewController.js   (core AI + interview logic)
  routes/
    authRoutes.js
    interviewRoutes.js       (includes DELETE /:id)
  server.js

client/
  package.json
  src/
    components/ (Navbar, GlassCard, ScoreRing, AverageScoreCard, etc.)
    pages/ (Home, Login, Register, Dashboard, Interview, History...)
    services/api.js
```

## Environment variables

Create `.env` files for local development (both `server/.env` and `client/.env` as needed).

Server (`server/.env`):

- `MONGO_URI` = MongoDB connection string (MongoDB Atlas recommended)
- `JWT_SECRET` = a secure random string for JWT signing
- `OPENAI_API_KEY` = (optional) OpenAI API key if using AI features server-side
- `CLIENT_URL` = `http://localhost:5173` (or your deployed client URL)

Client (`client/.env`):

- `VITE_API_URL` = API base (e.g. `http://localhost:5000/api` or production API URL)

## Local development

1. Backend

```bash
cd server
cp .env.example .env
# fill in MONGO_URI, JWT_SECRET, OPENAI_API_KEY, CLIENT_URL
npm install
npm run dev
```

Server default: `http://localhost:5000`

2. Frontend

```bash
cd client
cp .env.example .env
# set VITE_API_URL if different
npm install
npm run dev
```

Client default: `http://localhost:5173`

## Important API endpoints

- `POST /api/interview/start` — start a new interview (protected)
- `POST /api/interview/answer` — submit an answer, get score + next question or final report (protected)
- `GET /api/interview/history` — list past interviews for the user (protected)
- `GET /api/interview/:id` — fetch a single interview (protected)
- `DELETE /api/interview/:id` — delete an interview owned by the authenticated user (protected)

All protected routes require a valid JWT token in the `Authorization: Bearer <token>` header (the client automatically adds this when logged in).

## Deployment (recommended)

Two recommended services:

- Render (or Railway) for the server
- Vercel (or Netlify) for the client

High-level steps (Render + Vercel):

1. Push the repo to GitHub.
2. Create a MongoDB Atlas cluster and obtain `MONGO_URI`.
3. On Render: create a Web Service for the `server` folder. Set `START` to `node server.js` and add `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`, and `OPENAI_API_KEY` as environment variables.
4. On Vercel: import the `client` folder as a project. Set `VITE_API_URL` to `https://<your-server>/api` in Vercel's environment variables.
5. Update `CLIENT_URL` on the server to your Vercel domain and redeploy.

Alternatively you can serve the built client from the Node server (one host): build the client (`npm run build` in `client`) and serve `client/dist` as static files from Express. I can add a small middleware to `server/server.js` if you prefer one-host deployment.

## Notes & next steps

- Data deletion: you can delete interviews from the dashboard (trash icon) — deletes are permanent. If you'd prefer soft-delete, I can add `deleted` flags instead.
- Resume functionality was removed from the UI due to reliability concerns; server-side files remain to make future fixes easier.
- Monitor server logs (Render) and client previews (Vercel) after deployment.

If you'd like, I can:

- Add an Express static middleware and a small production script so a single Render service serves both client and API.
- Prepare a `README.deploy.md` with exact Render/Vercel steps and screenshots.

---

If you want me to add the single-host static-serving middleware now, say "serve client from server" and I'll patch `server/server.js` and add the build instructions.
