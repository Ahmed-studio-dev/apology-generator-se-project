# Upload to GitHub and submit through LMS

## Before upload (local machine)
1. Extract this project ZIP, keeping the folder structure intact.
2. Install Node.js 18+ and open Command Prompt/PowerShell in the extracted project folder.
3. Run `npm start`; open http://localhost:3000; generate 3 drafts, save/delete one, and test checklist, language and print-to-PDF manually.
4. In another terminal window run `npm test` and capture the actual output on your laptop. It should pass.
5. Take real screenshots from your machine for `screenshots/`: running frontend, editor/checklist, saved reminders, VS Code files, terminal tests. Add brief descriptions to `documentation/05_Tools_Technologies_Evidence.docx` if changed.
6. Update `Paid_Tools_Links.txt` **only to state tools that your group actually used**. Do not add API secrets.

## GitHub website (no Git CLI required)
1. Sign in at https://github.com/ and create a new repository named e.g. `apology-generator-se-project`.
2. Choose an instructor-accessible visibility setting. A public repo is simplest for instructor viewing; if private, invite the instructor as an allowed collaborator.
3. From the extracted project folder select/upload the **contents** (README.md, package.json, backend, frontend, documentation, testing, evidence, screenshots etc), preserving paths. GitHub's web upload cannot always reliably upload a whole nested directory in every browser; use the Git CLI instructions below if it drops folder structure.
4. Confirm all files are actually present in repository and README appears at root.
5. On GitHub, verify repository URL in another browser/incognito session (public case) or the instructor's invited account (private case).
6. Paste that **actual** GitHub URL into your university LMS submission field.

## Recommended Git CLI alternative
```bash
git init
git add .
git commit -m "Final Apology Generator SE project"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git push -u origin main
```
Create an empty GitHub repository first and replace the placeholder URL with your real URL. `git push` needs you to authenticate with GitHub. If the initial repository already has a README, merge or use a fresh empty repository.

## Important
- Never upload an actual `.env`, API key, `data/drafts.json`, personal apologies or `node_modules/`.
- This ZIP is **not itself** a GitHub repository link. Uploading a ZIP to LMS will not satisfy a requirement that specifically asks for the GitHub repo URL.
- A repository link and LMS submission must be verified by the student; neither has been performed here.

**Instructor SRS:** Upload the updated `documentation/01_Software_Requirements_Specification.pdf` and `.docx` together. Do not replace them with the older SRS or mark instructor sign-off completed without approval.
