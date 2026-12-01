# Apology Generator — Software Engineering Project

**Course:** Software Engineering · **Section:** C3B · **Instructor:** Sir Umer Mehmood

**Team:** Ramza Naz (F25CSC053) · Ahmed Raza (F25CSC085) · Tabassum Batool (F25CSC091)

Apology Generator is a local-first, responsive web application that helps users prepare thoughtful apologies, compare **three different versions**, check six suggested elements of an effective apology, revise wording, save drafts, and set in-app reminders.

> **Important scope disclosure:** The default **fully working, zero-cost** mode is rule-based and runs offline; it is **not a trained AI model**. The original course proposal described an AI-based application, so an **optional** external provider integration is included but requires the project owner's separately supplied credentials and a provider model ID. The external provider integration has **not been live-tested** in this packaged submission.

## Quick start — Windows / macOS / Linux

1. Install **Node.js 18 or later** from https://nodejs.org/ (Node.js 22 is used in the tested environment).
2. Download the complete repository and extract it to a folder.
3. Open a terminal / PowerShell in the repository root (the folder containing `package.json`).
4. Run:

   ```bash
   npm start
   ```

   Alternatively, double-click `START_WINDOWS.bat` on Windows, or run `sh START_MAC_LINUX.sh` on macOS/Linux.
5. Visit **http://localhost:3000** in a browser.

**No `npm install` is required** for the default mode: it uses only built-in Node.js modules and plain HTML/CSS/JavaScript. Port can be changed via `PORT=3001` (macOS/Linux) or `set PORT=3001` (Windows CMD) before starting the server.

## Main features

- Enter a situation, optional affected-person name, and impact.
- Choose recipient relationship, tone, response length, message format, and language.
- Get **3 distinct**, locally generated drafts in **English, Roman Urdu, or Urdu script**.
- Edit the selected draft; view six writing-quality checklist elements.
- Improve missing sections without overwriting the original until the user chooses the revision.
- Copy the current text or **Export PDF** through the browser's *Print → Save as PDF* dialog. PDF export is a browser workflow, not automatic server-side file creation.
- Save/reopen/delete drafts in session-separated local storage.
- Add, view, and remove **in-app** reminder dates; reminders **do not** send email/push notifications or run when the app is closed.
- Optional external AI generation if the project owner configures credentials.

## Tests

```bash
npm test
```

Runs **8 Node.js automated tests** covering HTTP startup, invalid input, generation in three languages, meaningful tone/length/format options, checklist and improvements, presets, session-separated CRUD and reminders, and error handling. An execution log of the actual test run is in [`testing/AUTOMATED_TEST_RESULTS.txt`](testing/AUTOMATED_TEST_RESULTS.txt). **Automated browser interaction and live provider tests are not claimed**; see the Testing Report for manual tests to complete on the instructor's machine.

## Folder structure

```text
Apology_Generator_FINAL_Submission/
├── README.md                    # Setup, execution, features, limitations
├── package.json                 # Node.js commands (zero dependencies)
├── package-lock.json
├── START_WINDOWS.bat
├── START_MAC_LINUX.sh
├── .env.example                 # Optional provider configuration, no secrets
├── .gitignore
├── backend/
│   ├── server.js                # Node HTTP server + same-origin APIs
│   ├── generator.js             # Offline templates + checklist + improve
│   ├── ai-service.js            # Optional external provider integration
│   └── storage.js               # JSON CRUD, session separated
├── frontend/
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   └── favicon.svg
├── documentation/              # SRS, diagrams, stories, technologies, report
│   └── diagrams/               # Editable .dot, .svg and .png diagrams
├── evidence/                   # User-provided original Trello screenshot
├── screenshots/                # Screenshot instructions; live captures pending
├── testing/
│   ├── app.test.js
│   └── AUTOMATED_TEST_RESULTS.txt
└── SUBMISSION_CHECKLIST.md
```

`data/drafts.json` is created automatically when a draft is saved. This file contains user text; it is **excluded from GitHub** by `.gitignore`. It is local demonstration data, not a secure hosted database.

## API summary

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Health / generation mode |
| GET | `/api/situations` | Suggested situations |
| POST | `/api/generate` | Three drafts |
| POST | `/api/checklist` | Six writing-element checks |
| POST | `/api/improve` | Suggested revision |
| GET, POST | `/api/drafts` | List / create session drafts |
| PUT, DELETE | `/api/drafts/:id` | Update / delete draft |
| POST, DELETE | `/api/drafts/:id/reminder` | Add / remove reminder |
| GET | `/api/reminders/due` | Due in-app reminders |

Sessions use a random HttpOnly `SameSite=Strict` cookie. Saved drafts are separated by session, but **there are no registered accounts or passwords**, and people sharing a browser profile may share the same session. Do not host the app publicly without HTTPS, authentication, proper security review, and production data storage.

## Optional external AI (not required to run)

The project includes optional integration in `backend/ai-service.js`. Set **both** `ANTHROPIC_API_KEY` and `ANTHROPIC_MODEL` in your environment before starting the server. **Do not place actual keys in the repository or screenshots.** External API usage can incur provider charges, and model availability changes. When the provider fails, the system falls back to the tested local mode and discloses the fallback in the response. The integration needs independent live verification if used for the presentation.

## Documentation and evidence

- `documentation/01_Software_Requirements_Specification.*` — **revised to follow the 24 November 2026 instructor-provided 12-section SRS template**, including Document Control, use cases, measurable NFRs, risk register, RTM and Appendices A–C. Current status: Draft / instructor sign-off pending.
- `documentation/SRS_INSTRUCTOR_TEMPLATE_COMPLIANCE.md` — template-by-template crosswalk and open verification steps.
- `documentation/02_Functional_Nonfunctional_Requirements.*` — FR/NFR with statuses.
- `documentation/03_User_Stories_Acceptance_Criteria.*` — 14 user stories.
- `documentation/04_System_Modeling_Diagrams.*` — 6 updated core diagrams; `09_Supplementary_Class_and_MDA_Models.*` adds 2 conceptual diagrams.
- `documentation/05_Tools_Technologies_Evidence.*` — technologies, evidence and limits.
- `documentation/06_Testing_Report.*` — real automated outcomes + manual checklist.
- `documentation/07_User_Manual.*` — user walkthrough.
- `documentation/08_Change_Log_Submission_Status.*` — changes and outstanding external steps.

**Github/LMS:** The ZIP is **ready for repository upload**, but it has **not** been uploaded to GitHub or submitted to LMS by the assistant. Follow `GITHUB_UPLOAD_GUIDE.md` and verify repository access from an incognito browser before LMS submission.

## Academic context and references

The project was based on the team's October 2026 proposal. The six-element checklist draws on the Lewicki, Polin & Lount (2016) apology research cited in the original proposal. The checklist detects wording patterns only and must not be described as a reliable measure of a person's emotional sincerity. This application is a learning/demo tool.
