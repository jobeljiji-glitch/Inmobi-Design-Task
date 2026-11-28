# 14 · "Get opinions": any group, learned primary action (Claude Code)

Follow CLAUDE.md and AGENTS.md. Plan mode first. Log decisions in docs/decisions.md. Also commit the pending docs/BUILD_KIT.md change from 13d if it is still uncommitted.

## Why
"Ask family" as the fixed primary button is tuned to one persona. The brief's app surface says "ask someone": that can be friends, a colleague, a flatmate. "Share" is the wrong verb (Android share = send, no reply expected; it also hints at public posting). The user wants a verdict back.

## Changes
1. **Label.** "Ask family" becomes **"Get opinions"** everywhere it is an action (Look hub bar, A2 title becomes "Get opinions", reviewer copy). Keep "Ask again" → "Ask again".
2. **Recipients.** A2 pre-selects the most likely group ("Family (WhatsApp)" for Sanjay) with a **Change** button opening a small sheet: recent chats/groups (Family (WhatsApp), College friends (WhatsApp), Work friends (WhatsApp)) and "Pick contacts". Single choice for the prototype. The vote page, counts and majority rule use the chosen group's size (majority = more than half of the people asked). Privacy line unchanged.
3. **Learned primary action.** Add `decisionStyle: 'asksFirst' | 'decidesAlone'` to the settings/profile (derived in a real product from whether he asked someone before most past purchases). Sanjay = 'asksFirst'.
   - asksFirst, before a majority yes: primary "Get opinions", secondary "Buy".
   - decidesAlone: primary "Buy in L · ₹1,699", secondary "Get opinions".
   - Any style, after a majority yes: primary "Buy in L · ₹1,699", secondary "Ask again".
   Put the rule in src/logic with tests for all three. Add a reviewer-panel switch "Decides alone (no asking first)".
4. **Lock copy (no names, counts only).** LS2 yes: headline "They said yes", sub "3 of 3" (or "2 of 3", real counts; the vote count stays readable). Try-another: "They'd pick another", sub "2 of 3 suggest another jacket". Ambient/other copy that says "family" on the lock screen becomes neutral. Inside the app, A1 status line names the group ("Family voted · 3 of 3").
5. **Case study.** Replace the family-vote decision line with: "The main action follows how he decides. Sanjay asks before he buys, so 'Get opinions' leads until most say yes, then Buy does. Anyone can be asked: family, friends, a colleague." Stay ≤ 700 words; regenerate the 2-page PDF.
6. Update docs/BUILD_KIT.md? No (write-protected): note the supersession in decisions.md.

## Verify
npm test, tsc, build, lint. Screenshots at 360×800: A1 (asksFirst, decidesAlone, after yes), A2 with the Change sheet, LS2 yes and try-another, W1. Read them, fix issues. Re-run the live QA walk + all edge toggles after deploy and update docs/qa-report.md. Commit 14, push, verify live. Low memory: reuse :5173, stop anything you start.
