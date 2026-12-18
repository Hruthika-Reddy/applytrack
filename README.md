# ApplyTrack — Job & Internship Application Tracker (MERN)

## 1. Project description

**Problem:** Students and freshers apply to dozens of jobs and internships through portals, emails and referrals. Within a few weeks it becomes hard to remember where you applied, what stage each application is at, and when you should follow up. Most people end up with a messy spreadsheet or nothing at all.

**Solution:** ApplyTrack is a small full-stack web app where a user can sign up, record every application, move it through a hiring pipeline (Wishlist → Applied → Interview → Offer / Rejected), set follow-up reminders, and see a summary of their job search at a glance.

## 2. Features

- **Accounts** — register, log in, log out (JWT authentication, passwords hashed with bcrypt).
- **Application CRUD** — add, view, edit and delete applications (company, role, status, location, job link, applied date, follow-up date, notes).
- **Quick status change** — change status straight from the list without opening the form.
- **Search, filter, sort** — search by company/role/location (debounced), filter by status, sort by newest/oldest/applied date/company.
- **Pagination** — server-side pagination (8 per page in the UI).
- **Dashboard stats** — counts per status, plus how many follow-ups are due.
- **Follow-up reminders** — overdue follow-ups for Applied/Interview items are highlighted.
- **Data privacy between users** — every query is scoped to the logged-in user; one user can never see or change another user's data.
- **Validation everywhere** — instant client-side checks, plus server-side validation (express-validator) and schema validation (Mongoose).
- **Consistent error handling** — every API error returns `{ message, details? }` with the right HTTP status (400, 401, 404, 409, 500).

### User workflows
1. New user registers → lands on an empty dashboard with a hint to add the first application.
2. User adds an application → it appears in the list and the stats update.
3. User gets an interview call → changes status to *Interview* from the dropdown and sets a follow-up date.
4. User searches "Frigga" or filters by *Offer* to find specific applications.
5. User edits notes or deletes an application they no longer need.

## 3. Technologies used

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router 6, Axios, Vite |
| Backend | Node.js, Express 4 |
| Database | MongoDB with Mongoose 8 |
| Auth | JSON Web Tokens (jsonwebtoken), bcryptjs |
| Validation | express-validator (API), Mongoose schema validators |
| Testing | Jest, Supertest, mongodb-memory-server |
| AI tool | Code0 VS Code extension |

## 4. Architecture

```
React (Vite, :5173)  ──/api──►  Express API (:5000)  ──Mongoose──►  MongoDB
   pages/components             routes → validators → controllers → models
   AuthContext (JWT)            middleware: auth, validate, errorHandler
```

```
applytrack/
├── server/
│   ├── src/
│   │   ├── app.js                 # Express app: middleware, routes, error handling
│   │   ├── server.js              # Loads .env, connects DB, starts server
│   │   ├── config/db.js           # MongoDB connection
│   │   ├── models/                # User, Application (Mongoose schemas)
│   │   ├── routes/                # authRoutes, applicationRoutes
│   │   ├── validators/            # express-validator rules
│   │   ├── controllers/           # Request handling / business logic
│   │   ├── middleware/            # auth (JWT), validate, errorHandler
│   │   └── utils/                 # ApiError, asyncHandler
│   └── tests/                     # Jest + Supertest API tests
└── client/
    └── src/
        ├── api/client.js          # Axios instance, token handling, API calls
        ├── context/AuthContext.jsx# Logged-in user state
        ├── pages/                 # Login, Register, Dashboard
        └── components/            # StatsBar, Filters, ApplicationForm, ApplicationList, ...
```

**Request flow example — `PUT /api/applications/:id`:**
`protect` (verifies JWT, loads user) → `idRule` + `updateRules` (validate input) → `validate` (returns 400 on errors) → `update` controller (finds the application *owned by this user*, applies only allowed fields, saves) → JSON response. Any thrown error goes to `errorHandler`.

### REST API

All `/api/applications` routes need `Authorization: Bearer <token>`.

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

**Prerequisites:** Node.js 18+ and either a local MongoDB server or a free MongoDB Atlas cluster.

```bash
git clone https://github.com/<your-username>/applytrack.git
cd applytrack

# Backend
cd server
npm install
cp .env.example .env      # on Windows: copy .env.example .env
# edit .env: set MONGO_URI and a long random JWT_SECRET

# Frontend
cd ../client
npm install
```

## 6. Running the application

Open two terminals:

```bash
# Terminal 1 — API on http://localhost:5000
cd server
npm run dev

# Terminal 2 — React app on http://localhost:5173
cd client
npm run dev
```

Open http://localhost:5173, create an account and start adding applications.

### Running the tests

```bash
cd server
npm test
```

The tests start a temporary in-memory MongoDB (the first run downloads the MongoDB binary, so it needs internet and can take a minute). To use your own database instead: `TEST_MONGO_URI=mongodb://127.0.0.1:27017 npm test`.

**What is tested (19 tests):** registration, login, duplicate email, wrong password, token checks, 404 and malformed-JSON handling, create/list/update/delete, validation errors, status filter, search (including special characters like `C++`), pagination, malformed vs. missing ids, stats, and that users cannot access each other's data. The tests check the database directly, not only the API response.

## 7. Screenshots / demo

<!-- Replace with your own screenshots (put them in docs/screenshots/) -->
| Login | Dashboard | Add / edit |
|---|---|---|
| ![Login](docs/screenshots/login.png) | ![Dashboard](docs/screenshots/dashboard.png) | ![Form](docs/screenshots/form.png) |

Demo video: <!-- link to a 1–2 minute Loom / Google Drive / YouTube (unlisted) recording -->

## 8. AI development experience — Code0

<!--
Write this section yourself, in your own words, AFTER you have actually used Code0.
Be honest: what you asked, what it suggested, what you changed, and how you checked it.
Reviewers weigh "what you independently verified" heavily.
-->

I used the Code0 VS Code extension throughout development as an assistant, not as a replacement for understanding the code. My approach was: ask Code0 for an explanation or a first draft, read it line by line, test it, and change it where it did not fit the project.

## 9. Tasks where I used Code0

<!-- Fill 3–5 entries using docs/CODE0_LOG.md as a template. Example structure: -->

### Task 1 — <title>
- **What I asked Code0:**
- **How it helped:**
- **What I verified independently:**
- **Final outcome:**

### Task 2 — <title>
- **What I asked Code0:**
- **How it helped:**
- **What I verified independently:**
- **Final outcome:**

### Task 3 — <title>
- **What I asked Code0:**
- **How it helped:**
- **What I verified independently:**
- **Final outcome:**

## Testing and debugging notes

**Edge cases the code handles (each covered by a test):**
- Search input with regex characters like `C++` is escaped before building the query.
- `/api/applications/stats` is registered before `/:id`, so "stats" is not treated as an id.
- A request body containing `"user": "<someone else's id>"` is ignored — the controller copies only whitelisted fields.
- A malformed id returns 400; a valid but missing id returns 404.

**Bugs I found and fixed while building:**
<!-- Add real ones here as you hit them, e.g. a failing test, a console error, a CORS issue, and what fixed it. -->
- 

## Known limitations

- JWT is stored in `localStorage` (simple for a demo; a production app would use httpOnly cookies and refresh tokens).
- No password reset or email verification.
- Search uses a case-insensitive regex, which is fine for one user's data but would need a text index at large scale.
- Follow-up reminders are shown in the app only; there are no email notifications.
- No frontend unit tests; the UI was tested manually through the workflows above.
- The status list is defined in both the server model and `client/src/constants.js` and must be kept in sync.
