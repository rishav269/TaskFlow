# TaskFlow – Smart Task Management System

A MERN application for organising personal tasks, tracking progress, setting priorities and watching deadlines.

## Problem statement
Tasks kept in notes, chats and memory are easy to lose, and it is hard to see what is urgent. TaskFlow keeps each user's tasks in one private place and shows progress, priorities and upcoming or missed deadlines.

## Features
- Registration, login and logout with bcrypt hashing and a JWT in an HTTP-only cookie
- Dashboard: totals by status, completion percentage, open tasks by priority, overdue count, recent tasks, upcoming deadlines
- Create, view, edit and delete tasks; quick status change; priority, description and due date
- Title search, status / priority / overdue filters, sorting by creation or due date, pagination
- Filters kept in the URL, so a view can be bookmarked
- Loading, empty and error states, toasts, delete confirmation
- Responsive layout for desktop, tablet and phone

## Technology stack
| Layer | Tools |
|---|---|
| Frontend | React 19, Vite, React Router, Axios, Lucide, plain CSS |
| Backend | Node.js, Express 5, Zod, Helmet, express-rate-limit |
| Data | MongoDB, Mongoose 9 |
| Auth | jsonwebtoken, bcrypt |
| Tests | node:test, Supertest |

## Architecture
```mermaid
flowchart LR
  R[React app] -->|/api + cookie| M[Middleware: origin, auth, validation]
  M --> C[Controllers] --> D[Mongoose models] --> DB[(MongoDB)]
```
The server follows MVC, with the React app as the view. Routes declare endpoints and middleware, controllers hold business logic, and models define data.

### Implementation decisions
- **Ownership** is part of every database filter. Another user's task returns `404`, so its existence is not revealed.
- **Validation** uses strict Zod schemas: unknown fields such as `user` are rejected. Mongoose `sanitizeFilter` is a second guard against query injection.
- **Logout** increments the user's `tokenVersion`, so a copied token stops working. This signs out all devices.
- **CSRF**: `SameSite=Lax` cookies plus an `Origin` check on write requests.
- **Dates**: due dates are calendar days stored at UTC midnight. The browser sends its local `today`, so "overdue" is correct in any time zone.

## Folder structure
```
server/
  config/       environment and database
  controllers/  auth and task logic
  middleware/   auth, validation, security, errors
  models/       User, Task
  routes/       endpoint definitions
  utils/        schemas, query builder, AppError
  tests/        API tests
  app.js        Express app (importable by tests)
  server.js     startup
client/src/
  components/   layout, dialogs, task list, filters
  pages/        Login, Register, Dashboard, Tasks, Profile
  services/     API client, date helpers
  context/      auth and toasts
  hooks/        useFetch
  assets/       styles
```

## Installation
Requires Node.js 22+ and MongoDB (local, Atlas, or `docker compose up -d`).
```bash
npm run install:all
cp server/.env.example server/.env      # then set JWT_SECRET
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## Environment variables
| File | Variable | Purpose |
|---|---|---|
| server/.env | `MONGO_URI` | Database connection string (required) |
| | `JWT_SECRET` | Signing secret, 32+ characters (required) |
| | `PORT` | API port, default 5000 |
| | `CLIENT_URL` | Allowed frontend origins, comma-separated |
| | `NODE_ENV` | `production` serves the built client and sets Secure cookies |
| | `COOKIE_SECURE`, `COOKIE_SAMESITE`, `TRUST_PROXY` | Deployment overrides |
| | `MONGO_URI_TEST` | Test database. **It is dropped**; name must end in `_test` |
| client/.env | `VITE_API_URL` | API origin if hosted separately |
| | `API_PROXY_TARGET` | Dev proxy target, default `http://localhost:5000` |

## Running
```bash
npm run dev                          # API on :5000, app on http://localhost:5173
npm run build && NODE_ENV=production npm start   # single server on :5000
```
For production use HTTPS (set `TRUST_PROXY=1` behind a reverse proxy). To try the production build over plain HTTP locally, set `COOKIE_SECURE=false`.
If the frontend and API are on different *sites*, set `COOKIE_SAMESITE=none` with `COOKIE_SECURE=true`.

## API documentation
JSON in and out. Errors look like `{ "message": "...", "details": [] }`. All task routes need the session cookie.

| Method | Path | Body / query | Success |
|---|---|---|---|
| POST | `/api/auth/register` | `name, email, password` (8+, a letter and a number) | 201 `{user}` |
| POST | `/api/auth/login` | `email, password` | 200 `{user}` |
| POST | `/api/auth/logout` | – | 204 |
| GET | `/api/auth/me` | – | 200 `{user}` |
| GET | `/api/tasks` | `search, status, priority, overdue=true, sort, page, limit (max 50), today` | 200 `{tasks, pagination}` |
| POST | `/api/tasks` | `title` (required), `description, status, priority, dueDate` | 201 `{task}` |
| GET | `/api/tasks/stats` | `today` | 200 statistics |
| GET | `/api/tasks/:id` | – | 200 `{task}` |
| PUT | `/api/tasks/:id` | any task fields; omitted fields are kept | 200 `{task}` |
| DELETE | `/api/tasks/:id` | – | 204 |

`status`: `Pending`, `In Progress`, `Completed`. `priority`: `Low`, `Medium`, `High`. `sort`: `newest`, `oldest`, `due_asc`, `due_desc`. `dueDate`: `YYYY-MM-DD`, or `""`/`null` to clear.
Other status codes: 400 invalid, 401 not logged in, 403 bad origin, 404 not found, 409 email in use, 429 too many attempts, 503 database unavailable.

## Testing
```bash
npm test
```
Needs a running MongoDB. The 15 tests cover registration, login, bad credentials, CRUD, search/filter/sort, statistics, invalid input, unauthorised access, user isolation and logout.

## Screenshots
Taken from the running app with test data. (The sandbox could not load Google Fonts, so a fallback font may appear.)

![Login](docs/screenshots/login.png)
![Dashboard](docs/screenshots/dashboard.png)
![All tasks](docs/screenshots/tasks.png)
![Tablet](docs/screenshots/tablet.png)
![Mobile](docs/screenshots/mobile.png)

## Known limitations
- No password reset, email verification or password change; the profile page is read-only.
- Logout signs out every device; there are no refresh tokens.
- Rate limiting is in memory and applies per server instance.
- Title search uses a regex, which suits personal task lists but not very large collections.
- No frontend unit tests or CI pipeline.
- Registration reveals whether an email is already in use.

## AI development tools
## AI-Assisted Development – Code0

Code0 was used as part of the development and review workflow for TaskFlow.

### Code0 Activities

1. **Project Architecture Analysis:** Used Code0 to understand the overall MERN stack architecture, including the separation between the React frontend and Node.js/Express backend.

2. **Codebase Exploration:** Reviewed the project structure and examined the responsibilities of different components, controllers, routes, models, and services.

3. **API Workflow Analysis:** Examined how frontend requests communicate with backend REST APIs and how task management operations are processed.

4. **Authentication and Security Review:** Reviewed the authentication workflow, password hashing, JWT-based authorization, and protected routes.

5. **Code Quality and Testing Review:** Used Code0 to identify potential improvements in code organization, input validation, error handling, and testing.

### AI Tools Used

- **Claude:** Assisted with initial project implementation and code generation.
- **Code0:** Used for codebase exploration, architecture understanding, and code review.

All generated code and suggested improvements were reviewed and tested before being considered part of the project.
