# Setup on Windows (Antigravity)

Folder: `C:\Users\jobel\Projects\Inmobi-Design-Task` (already created with the kit). Same flow as Navi-Design-Task.

## 1. Create the GitHub repo and push the kit (5 min)
1. On github.com → **New repository** → name **`Inmobi-Design-Task`** → **Public** (free GitHub Pages needs public) → **no** README, .gitignore or license → Create.
2. In Antigravity: **File → Open Folder → `C:\Users\jobel\Projects\Inmobi-Design-Task`**, then **Terminal → New Terminal** (PowerShell):
```powershell
git init -b main
git add .
git commit -m "Add Glance AI Stylist starter kit"
git remote add origin https://github.com/jobeljiji-glitch/Inmobi-Design-Task.git
git push -u origin main
```
3. On GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions.**

## 2. Configure Antigravity (same as Navi)
- Agent settings: **Review-driven development**; terminal execution **Request review** at first.
- Conversation mode **Planning**. Pick your model.
- New conversation → ask: *"Which rule files are you following in this workspace? Summarise them in 3 lines."* It should mention GEMINI.md, AGENTS.md and .agents/rules/. If not, the open folder is wrong.

## 3. Run the prompts
For `prompts/antigravity/00-setup.md` → `10-case-study.md`: open the file, copy all, **new agent conversation**, paste, review the plan, approve, check the walkthrough screenshots, tick Acceptance, `git push`, check the live link on your Android phone.

Images: generate with `docs/IMAGE_PROMPTS.md`, drop the PNGs into `public/img/**` with the exact names in the READMEs there, before prompt 08.

## Troubleshooting
| Symptom | Fix |
| --- | --- |
| Live page blank / 404 | Vite `base` must be `/Inmobi-Design-Task/` (case-sensitive) |
| Refreshing a sub-page 404s | Must use hash routes (`/#/lock/1`) |
| Action fails at `npm ci` | Commit `package-lock.json` |
| Action fails at deploy | Pages source isn't GitHub Actions |
| `npm` blocked in PowerShell | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| Agent scaffolds into a subfolder | "Scaffold in the repo root; keep docs/, prompts/, public/img/ and the rule files" |
