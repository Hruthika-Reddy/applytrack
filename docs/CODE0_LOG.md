# Code0 usage plan and log

Frigga Cloud requires real use of the Code0 extension and gives it 15% of the marks. They will also check that you can explain everything. So **don't invent entries.** Do each activity below in VS Code with Code0, then write down what actually happened. Keep screenshots of the Code0 chat. They make good evidence in the README.

Install: VS Code → Extensions → search "Code0" (publisher: frigga) → Install → sign in.

---

## Suggested activities (pick 4–5, ideally spread across the stack)

### A. Understand the project structure
- **Ask Code0:** "Explain how a request to PUT /api/applications/:id flows through this Express app, file by file."
- **Verify yourself:** open each file it mentions, check the order of middleware in `applicationRoutes.js`, then call the endpoint with Postman/Thunder Client (or check the test).
- **Log:** Did it get the order right? Did it miss `validate` or `protect`?

### B. Build or improve the validators
- **Ask Code0:** "Write express-validator rules for creating a job application: company and role required, status must be one of …, jobLink must be a URL."
- **Verify yourself:** compare with `src/validators/index.js`, send bad input (empty company, `status: "Hired"`, `jobLink: "abc"`) and confirm you get a 400 with field details.
- **Log:** what you kept, what you changed (e.g. `optional({ values: 'falsy' })` so an empty job link is allowed).

### C. Database: the stats aggregation
- **Ask Code0:** "Write a MongoDB aggregation that counts a user's applications grouped by status."
- **Verify yourself:** run it, add 3 applications with different statuses, compare `/stats` with what you see in MongoDB Compass.
- **Log:** whether it remembered the `$match` on `user` first. Without it you'd count *everyone's* data, which is a privacy bug.

### D. Debug a real error
- When something breaks (a CORS error, `Cannot read properties of undefined`, a failing test, MongoDB not connecting), paste the error into Code0 and ask for the cause.
- **Verify yourself:** reproduce, apply the fix, rerun.
- **Log:** the exact error, Code0's diagnosis, whether it was right, the final fix.

### E. Write tests
- **Ask Code0:** "Write a Jest + Supertest test that checks a user cannot read or delete another user's application."
- **Verify yourself:** run `npm test`. Then deliberately break the code (remove `user: userId` from `findOwned`) and confirm the test fails. This proves the test actually catches the bug.
- **Log:** what Code0 produced and whether the test failed when it should.

### F. Refactor / review
- **Ask Code0:** "Review DashboardPage.jsx for bugs or improvements."
- **Verify yourself:** judge each suggestion. Accept some, reject others, and say why.
- **Log:** at least one suggestion you rejected and your reason. This shows independent judgement.

---

## Log template (copy into README section 9)

### Task N — <short title>
- **What I asked Code0:** <the actual prompt>
- **How it helped:** <explanation / generated code / found the bug>
- **What I verified independently:** <ran tests, checked DB in Compass, read the docs, tried bad inputs>
- **What I changed from its suggestion:** <if anything>
- **Final outcome:** <what ended up in the code, commit link>
