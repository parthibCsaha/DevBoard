# DevBoard API

A production-style REST API for team task management, built with Express and MongoDB.

## Features

- JWT authentication (`access` + `refresh` token flow)
- User profile management
- Project management with member roles (`owner`, `member`)
- Task management with status/priority filters
- Task comments
- Request validation with Zod
- Global/auth rate limiting
- Centralized error handling

## Tech Stack

- Node.js + Express
- MongoDB + Mongoose
- JWT (`jsonwebtoken`)
- Zod validation
- `helmet`, `cors`, `morgan`, `express-rate-limit`

## Project Structure

- `src/server.js` — server bootstrap + DB connect
- `src/app.js` — middleware and route registration
- `src/config/db.js` — MongoDB connection
- `src/controllers/*` — route handlers
- `src/models/*` — Mongoose schemas
- `src/routes/*` — API routes
- `src/middleware/*` — auth, validation, rate-limit, error handler
- `src/validators/*` — Zod schemas

## Environment Variables

Copy `.env.example` to `.env` and set values:

- `PORT` (default: `3000`)
- `NODE_ENV` (`development`/`production`)
- `MONGODB_URI` (example: `mongodb://localhost:27017/devboard`)
- `CORS_ORIGIN` (example: `http://localhost:5173`)
- `ACCESS_TOKEN_SECRET`
- `ACCESS_TOKEN_EXPIRY` (example: `15m`)
- `REFRESH_TOKEN_SECRET`
- `REFRESH_TOKEN_EXPIRY` (example: `7d`)

## Local Setup

### 1) Install dependencies

```bash
npm install
```

### 2) Start MongoDB (Docker)

```bash
docker compose up -d
```

### 3) Run API

Development:

```bash
npm run dev
```

Production mode:

```bash
npm start
```

Health check:

```bash
curl http://localhost:3000/health
```

## Scripts

- `npm run dev` — start with `nodemon`
- `npm start` — start with `node`

## API Base URL

`/api/v1`

## Authentication

Protected routes require:

```http
Authorization: Bearer <accessToken>
```

## Main Endpoints

### Auth

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/logout` (protected)

### Users

- `GET /api/v1/users/me` (protected)
- `PATCH /api/v1/users/me` (protected)

### Projects

- `GET /api/v1/projects` (protected)
- `POST /api/v1/projects` (protected)
- `GET /api/v1/projects/:id` (protected)
- `PATCH /api/v1/projects/:id` (protected, owner)
- `DELETE /api/v1/projects/:id` (protected, owner)
- `POST /api/v1/projects/:id/members` (protected, owner)
- `DELETE /api/v1/projects/:id/members/:userId` (protected, owner)

### Tasks

- `GET /api/v1/projects/:projectId/tasks` (protected)
- `POST /api/v1/projects/:projectId/tasks` (protected)
- `GET /api/v1/projects/:projectId/tasks/:taskId` (protected)
- `PATCH /api/v1/projects/:projectId/tasks/:taskId` (protected)
- `DELETE /api/v1/projects/:projectId/tasks/:taskId` (protected; creator or owner)

Query filters for task list:

- `status=todo|in_progress|in_review|done`
- `priority=low|medium|high|critical`
- `assignee=<userId>`

### Comments

- `GET /api/v1/projects/:projectId/tasks/:taskId/comments` (protected)
- `POST /api/v1/projects/:projectId/tasks/:taskId/comments` (protected)
- `DELETE /api/v1/projects/:projectId/tasks/:taskId/comments/:commentId` (protected; author or owner)

## Response Format

Successful responses use:

```json
{
  "statusCode": 200,
  "data": {},
  "message": "Success",
  "success": true
}
```

Error responses use:

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": []
}
```

## Notes

- If `PORT=3000` is busy, run with another port (example: `PORT=3001 npm start`).
- Keep `.env` private; only commit `.env.example`.

## License

MIT
