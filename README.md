# ApplyTrack — Job & Internship Application Tracker (MERN)

## 1. Project description

**Problem:** Students and freshers apply to many jobs and internships through portals, emails and referrals. After a few weeks it becomes hard to remember where you applied, what stage each application is at, and when to follow up.

**Solution:** ApplyTrack is a full-stack web app where a user can sign up, record every application, move it through a hiring pipeline (Wishlist → Applied → Interview → Offer / Rejected), set follow-up dates, and see a summary of their job search at a glance.

## 2. Features

- **Accounts** — register, log in, log out (JWT authentication, passwords hashed with bcrypt).
- **Application CRUD** — add, view, edit and delete applications (company, role, status, location, job link, applied date, follow-up date, notes).
- **Quick status change** — change status directly from the list.
- **Search, filter, sort** — debounced search by company/role/location, filter by status, sort by newest/oldest/applied date/company.
- **Pagination** — server-side pagination.
- **Dashboard stats** — counts per status and number of follow-ups due.
- **Follow-up reminders** — overdue follow-ups for Applied/Interview items are highlighted.
- **Data privacy between users** — every query is scoped to the logged-in user.
- **Validation** — client-side checks, server-side validation (express-validator) and Mongoose schema validation.
- **Error handling** — every API error returns `{ message, details? }` with the correct status code (400, 401, 404, 409, 500). If the stats request fails, the list still loads and a message is shown.

### User workflows
1. A new user registers and lands on an empty dashboard with a hint to add the first application.
2. The user adds an application; it appears in the list and the stats update.
3. After an interview call, the user changes the status to *Interview* and sets a follow-up date.
4. The user searches or filters to find specific applications.
5. The user edits notes or deletes applications no longer needed.

## 3. Technologies used

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router 6, Axios, Vite |
| Backend | Node.js, Express 4 |
| Database | MongoDB Atlas with Mongoose 8 |
| Auth | JSON Web Tokens (jsonwebtoken), bcryptjs |
| Validation | express-validator, Mongoose schema validators |
| Testing | Jest, Supertest, mongodb-memory-server |
| AI tool | Code0 (CodeZero) VS Code extension |

## 4. Architecture

```
React (Vite)  ──/api──►  Express API (:5000)  ──Mongoose──►  MongoDB Atlas
 pages/components          routes → validators → controllers → models
 AuthContext (JWT)         middleware: auth, validate, errorHandler
```

```
applytrack/
├── server/
│   ├── src/
│   │   ├── app.js            # Express app: middleware, routes, error handling
│   │   ├── server.js         # Loads .env, connects DB, starts server
│   │   ├── config/db.js      # MongoDB connection
│   │   ├── models/           # User, Application (Mongoose schemas)
│   │   ├── routes/           # authRoutes, applicationRoutes
│   │   ├── validators/       # express-validator rules
│   │   ├── controllers/      # Request handling / business logic
│   │   ├── middleware/       # auth (JWT), validate, errorHandler
│   │   └── utils/            # ApiError, asyncHandler
│   └── tests/                # Jest + Supertest API tests
├── client/src/
│   ├── api/client.js         # Axios instance, token handling, API calls
│   ├── context/AuthContext.jsx
│   ├── pages/                # Login, Register, Dashboard
│   └── components/           # StatsBar, Filters, ApplicationForm, ApplicationList, Pagination
└── docs/
    ├── screenshots/          # App, test and Code0 screenshots
    ├── CODE0_LOG.md          # Code0 usage plan
    └── WALKTHROUGH.md        # Code walkthrough
```

**Request flow — `PUT /api/applications/:id`:**
`protect` (verifies JWT, loads user) → `idRule` + `updateRules` (validate input) → `validate` (returns 400 on errors) → `update` controller (finds the application owned by this user, applies only allowed fields, saves) → JSON response. Errors go to `errorHandler`.

### REST API

All `/api/applications` routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Health check |
| POST | `/api/auth/register` | Create account → `{ token, user }` |
| POST | `/api/auth/login` | Log in → `{ token, user }` |
| GET | `/api/auth/me` | Current user |
| GET | `/api/applications?status=&search=&sort=&page=&limit=` | List (filtered, paginated) |
| GET | `/api/applications/stats` | Counts by status, due follow-ups |
| POST | `/api/applications` | Create |
| GET | `/api/applications/:id` | Get one |
| PUT | `/api/applications/:id` | Update (partial) |
| DELETE | `/api/applications/:id` | Delete |

## 5. Setup and installation

**Prerequisites:** Node.js 18+ and a MongoDB database (local MongoDB or a free MongoDB Atlas cluster).

```bash
git clone https://github.com/Hruthika-Reddy/applytrack.git
cd applytrack

# Backend
cd server
npm install
copy .env.example .env     # macOS/Linux: cp .env.example .env
# edit .env: set MONGO_URI and a long random JWT_SECRET

# Frontend
cd ../client
npm install
```

## 6. Running the application

```bash
# Terminal 1 — API on http://localhost:5000
cd server
npm run dev

# Terminal 2 — React app on http://localhost:5173
cd client
npm run dev
```

Open the URL shown by Vite (usually http://localhost:5173), create an account and start adding applications.

### Running the tests

```bash
cd server
npm test
```

The tests use a temporary in-memory MongoDB (downloaded on the first run), so they never touch real data.

**Result: 20 tests, all passing.** They cover registration, login, duplicate email, wrong password, token checks, 404 and malformed-JSON handling, create/list/update/delete, validation errors, status filter, search (including special characters like `C++`), pagination, malformed vs. missing ids, stats, and that one user cannot read, change or delete another user's applications. The tests check the database directly, not only the API responses.

## 7. Screenshots

### Login
![Login](docs/screenshots/login.png)

### Dashboard
![Dashboard](docs/screenshots/dashboard.png)

### Add / edit application
![Application form](docs/screenshots/form.png)

### Error handling — stats request fails, list still loads
![Stats failure handling](docs/screenshots/stats-failure.png)

### Automated tests — 20 passing
![Tests passing](docs/screenshots/tests-passing.png)

## 8. AI development experience — Code0

I used the Code0 (CodeZero) VS Code extension with its free OpenRouter model, connected to this GitHub repository. I used it to explain code, review a component, propose a fix and write a test.

My rule was to treat every Code0 answer as a suggestion: read it, compare it with the actual code, run the tests, and check `git diff` before committing. This turned out to be important. Code0 was helpful, but in each of the three tasks below it also made a mistake that I had to find and correct: a wrong description, an incorrect review finding and a null-handling bug, and an unrequested change that broke an existing test.

The free model was also sometimes slow. My first, longer question did not get an answer after several minutes, so I started a new session with a shorter, more specific question, which worked.

## 9. Tasks where I used Code0

### Task 1 — Understanding the application routes
- **What I asked Code0:** "What does server/src/routes/applicationRoutes.js do?"
- **How it helped:** It read the file and listed every endpoint (GET /, GET /stats, POST /, GET/PUT/DELETE /:id), noted that the `protect` middleware runs before every route, and pointed out that `/stats` must be registered before `/:id`.
- **What I verified independently:** I opened the routes, validators and controller files and checked each point. The endpoint list and the route-order note were correct. However, Code0 described the file as managing "application rules". This is wrong: `listRules`, `createRules` and `idRule` are express-validator rule arrays from `validators/index.js`, while the resource being managed is job applications (the `Application` model, handled in `applicationController.js`).
- **Final outcome:** Confirmed the route structure and middleware order. No code change was needed.

![Code0 task 1](docs/screenshots/code0-task1-routes.png)

### Task 2 — Code review of DashboardPage.jsx and a fix for stats failures
- **What I asked Code0:** "Review client/src/pages/DashboardPage.jsx for bugs or improvements." Then: "Only fix the Promise.all issue: if /stats fails, the application list should still load and show. Use Promise.allSettled."
- **How it helped:** Its review raised one real issue: the list and stats were loaded with `Promise.all`, so a failure of the stats request also stopped the list from showing. It proposed using `Promise.allSettled`.
- **What I verified independently:**
  - I checked each finding against the code and rejected most of them. The "blocker" (stale data after stepping back a page) is not a bug, because `setPage` changes `page`, which recreates `load` and triggers the `useEffect` to refetch. The "no empty state" finding is wrong, because `ApplicationList` already shows an empty-state message. `LIMIT = 8` is sent to the backend as a query parameter, so it cannot get out of sync. It also described the `Promise.all` behaviour backwards.
  - I reviewed Code0's diff before keeping it. It set `list` to `null` when the list request failed and then called `setData(null)`, which would crash the page at `data.items`. If stats failed, they disappeared with no message.
- **Final outcome:** I kept the `Promise.allSettled` idea but rewrote the logic. A failed list request now goes to the `catch` block and shows an error. A failed stats request keeps the list visible and shows "Could not load statistics". I tested it by temporarily renaming the `/stats` route so the request failed (see the error-handling screenshot in section 7), then restored it.

Code0's proposed diff:
![Code0 task 2 diff](docs/screenshots/code0-task2-diff.png)

Code0's applied edit (sets `list` and `stats` to `null` on failure, which I then corrected):
![Code0 task 2 edit](docs/screenshots/code0-task2-edit.png)

### Task 3 — Writing a test for cross-user access
- **What I asked Code0:** "Add one Jest + Supertest test to server/tests/applications.test.js that checks a user cannot change the status of another user's application (should return 404 and the status in the database must stay unchanged). Follow the style of the existing tests. Don't change any other file."
- **How it helped:** It wrote a correct test: a second user tries to update and delete the first user's application, gets 404 both times, sees an empty list, and the database record is unchanged.
- **What I verified independently:** After the change, `npm test` showed **1 failing test** in the existing stats test (expected 3 applications, received 1). Using `git diff`, I found that Code0 had also, without being asked, removed `.set(auth(token))` from two lines in the stats test. Those requests were then rejected with 401, so only one application was created.
- **Final outcome:** I kept Code0's new test, restored the two removed authentication lines, and confirmed that all **20 tests pass**.

![Code0 task 3](docs/screenshots/code0-task3-test.png)

### Code0 response time
The free model was sometimes slow. This first question got no answer after about 7 minutes, so I started a new session with a shorter question:

![Code0 slow response](docs/screenshots/code0-slow-response.png)

## Testing and debugging notes

**Edge cases handled (each covered by a test):**
- Search input with regex characters like `C++` is escaped before building the query.
- `/api/applications/stats` is registered before `/:id`, so "stats" is not treated as an id.
- A request body containing `"user": "<someone else's id>"` is ignored; only whitelisted fields are copied.
- A malformed id returns 400; a valid but missing id returns 404.
- Users cannot read, update or delete another user's applications (returns 404).

**Bugs found and fixed:**
- The dashboard did not show the list if the stats request failed → switched to `Promise.allSettled` with proper error handling (Task 2).
- Code0's first version of that fix could set the list data to `null` and crash the page → corrected (Task 2).
- An AI-generated edit removed authentication from two requests in the stats test → found with the test suite and `git diff`, and restored (Task 3).

## Known limitations

- The JWT is stored in `localStorage` (simple for a demo; a production app would use httpOnly cookies and refresh tokens).
- No password reset or email verification.
- Search uses a case-insensitive regex, which is fine for one user's data but would need a text index at large scale.
- Follow-up reminders appear only inside the app; there are no email notifications.
- Delete confirmation uses the browser's `window.confirm`, and the loading state is plain text; both could be made more accessible.
- No automated frontend tests; the UI was tested manually through the workflows above.
- The list of statuses is defined in both the server model and `client/src/constants.js` and must be kept in sync.