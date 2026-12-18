# Code walkthrough — be ready to explain this

The email says: *"AI-generated code that you cannot validate or explain will not be considered a successful implementation."* Read every file, and be able to answer the questions below without looking.

## Backend (server/)

**`server.js` vs `app.js`** — `app.js` builds the Express app (middleware + routes) but does not start it. `server.js` connects to MongoDB and calls `listen`. They are separate so the tests can import `app` and use Supertest without opening a real port.

**Middleware order in `app.js`** — `cors` → `express.json` (parses the body) → `morgan` (logs) → routes → `notFound` → `errorHandler`. The error handler must be last and has 4 arguments `(err, req, res, next)`. That is how Express recognises it as an error handler.

**`asyncHandler`** — Express 4 does not catch errors from `async` functions. Without this wrapper, a failed `await` would cause an unhandled rejection and the request would hang. The wrapper does `.catch(next)`, which sends the error to `errorHandler`.

**`ApiError`** — an Error with a `statusCode`. Controllers `throw new ApiError(404, '...')` and the error handler turns it into a JSON response.

**`errorHandler`** — maps known errors to status codes: Mongoose `CastError` → 400, `ValidationError` → 400, duplicate key `11000` → 409, bad JSON → 400, everything else → 500 (message hidden in production).

**Authentication flow**
1. Register: validate → check email not taken → `User.create` → the `pre('save')` hook hashes the password with bcrypt (10 salt rounds) → sign a JWT containing `{ id }` → return token.
2. Login: find the user with `.select('+password')`, because the password field has `select: false` and is not returned by default. Then `bcrypt.compare`. The error message is the same for "no such email" and "wrong password", so attackers can't tell which emails are registered.
3. `protect` middleware: reads `Authorization: Bearer <token>`, `jwt.verify`, loads the user, sets `req.user`.

**Why is every query `{ _id: id, user: req.user._id }`?** — authorization. Being logged in isn't enough; the user must also own the document. Another user's id returns 404, not 403, so we don't even reveal that the document exists.

**`pickEditable`** — a whitelist of fields a client may set. Prevents "mass assignment": without it, someone could send `"user": "<other id>"` and move data to another account.

**Validation in two layers** — express-validator checks the request shape before the controller runs (clear field-level messages). Mongoose schema validators are the last line of defence at the database level. `update` uses `doc.save()` instead of `findByIdAndUpdate` so schema validators run on updates too.

**`escapeRegex` in search** — user input goes into `new RegExp(...)`. Without escaping, `C++` throws an "invalid regex" error, and crafted input could make slow queries.

**Pagination** — `skip((page-1)*limit).limit(limit)` plus `countDocuments` for the total. Both run in parallel with `Promise.all`. `limit` is capped at 50 so nobody can request a million rows.

**Stats aggregation** — `$match` (only this user) → `$group` by status with `$sum: 1`. The results are merged into an object that starts at 0 for every status, so missing statuses still show 0.

**Indexes** — `{ user: 1, createdAt: -1 }` matches the most common query: this user's items, newest first. The unique index on `email` enforces no duplicate accounts at database level.

**Route order** — `/stats` is declared before `/:id`, otherwise Express would treat "stats" as an id.

## Frontend (client/)

**`api/client.js`** — one Axios instance. A request interceptor adds the token to every call. A response interceptor logs the user out on 401 (expired token). `getErrorMessage` turns server errors (`message` / `details`) into readable text.

**`AuthContext`** — global logged-in state via React Context. On page load, if a token exists, it calls `/auth/me` to restore the session. That's what the `loading` flag is for: so `ProtectedRoute` doesn't redirect to login before that check finishes.

**`ProtectedRoute`** — while loading, shows "Loading…". With no user it redirects to `/login`. Otherwise it renders the page.

**`DashboardPage`** — owns filters, page, data and stats state. `load` is wrapped in `useCallback` with `[filters, page]`, so the `useEffect` refetches whenever filters or page change. Changing a filter resets to page 1. If you delete the last item on the last page, it steps back one page.

**`Filters`** — debounced search: a `setTimeout` of 400 ms, cleared on every keystroke by the effect cleanup, so the API is called only after typing stops.

**`ApplicationForm`** — controlled inputs. Client-side validation gives instant feedback, but the server validates again because a client can be bypassed (e.g. with Postman). Dates are converted to `YYYY-MM-DD` for `<input type="date">`.

**Vite proxy** — `/api` is forwarded to `localhost:5000` in development, so the browser sees the same origin and there are no CORS problems.

## Likely interview questions
1. Why JWT instead of sessions? What's inside the token? Where is it stored, and what's the risk? (XSS can read localStorage; httpOnly cookies are safer.)
2. How do you stop one user from seeing another's data?
3. Why hash passwords? Why bcrypt and not SHA-256? (bcrypt is slow on purpose and salted.)
4. What happens if MongoDB is down when the server starts? (`connectDB` logs and exits.)
5. Walk through what happens when the user clicks "Add".
6. How did you test? How do you know your tests actually catch bugs?
7. What would you improve with more time? (refresh tokens, frontend tests, deployment, Docker, email reminders, a Kanban board view)
