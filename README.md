# AI Study Planner

Enter a subject, a timeframe of 1–365 days and a starting level. The Express API validates the request and asks Gemini for daily tasks and weekly milestones. The React app displays the plan. This version has no user accounts or database.

## Run locally

Use Node.js 22 and npm. From the repository root run the following commands.

```sh
npm run install:all
cp backend/.env.example backend/.env
```

Set `GEMINI_API_KEY` in `backend/.env`. Set `GEMINI_MODEL` to a model available to your account if the default in [the Gemini service](backend/src/services/gemini.service.ts) is unavailable. Keep the key on the server.

Run `npm run dev` and open [the frontend](http://localhost:5173). The API listens on port 5000 by default. Set `VITE_API_URL` for a different server.

## Verify the API

```sh
curl http://localhost:5000/api/health
curl -i -H 'Content-Type: application/json' -d '{}' http://localhost:5000/api/planner/generate
```

The health check should return 200 and the empty request should return 400 before any model call. Neither check confirms model availability. To generate a plan, send a request like this to `POST /api/planner/generate`.

```json
{"subject":"Machine Learning","timeframeDays":7,"currentLevel":"Beginner"}
```

Build each part with `npm run build --prefix backend` and `npm run build --prefix frontend`.
