# Sinai Ops & Compliance Hub - Live Demo Script

A timed, clickable walkthrough (~6 minutes) designed to surprise: it shows a
problem, fixes it live in the app, and proves the numbers and exports follow.

## Setup (before the meeting)

1. Start the server: `npm run dev -- --webpack`, open http://localhost:3000.
2. In a private/incognito window, sign in (creds are pre-filled).
3. Click the moon icon to toggle dark mode once, then back to light, so both
   themes are proven during the demo without fumbling.
4. Open the sidebar "Reset demo data" and confirm it resets, so the demo starts
   from a pristine dataset.

## 1. The one-line pitch (0:00-0:30)

> "Sinai runs on a stack of spreadsheets a VA keeps alive by hand. This is what
> it looks like when every DBS, NMC PIN, training competency, care-plan review
> and policy date lives in one always-audit-ready workspace. It's a compliance
> hub, not a care-plan system - it complements what you already use."

Land on the **Dashboard** while saying this. Point at the four KPI cards.

## 2. The problem, made visible (0:30-1:30)

- Point at the red alert: "{N} renewal items are overdue" (the actual count on
  screen).
- Scroll "Needs attention now": name two real items out loud, e.g. an NMC PIN
  for a nurse and a training competency. Mention that right now this lives in a
  spreadsheet and this list has to be chased by hand.
- Click the **Review** link into the Tracker.

## 3. The payoff: one-click renew, everything follows (1:30-3:30)

- On the **Expiry & Compliance Tracker**, filter to **Overdue** (or the widest
  window) and sort so the most urgent item is on top.
- Pick one overdue item owned by a named staff member or client.
- Click **Mark renewed**. It flips green instantly - same page, no save button,
  no refresh.
- Narrate: "That single click just updated the staff record, the client
  record, every dashboard KPI, and the CQC report."

### Prove it (2:30-4:30) - the "surprise" part

1. Click the owner's name (it's a link) -> their detail page now shows the
   renewed item as valid/current. Say "no more dead-end records".
2. Go to **Dashboard**: the overdue count dropped by one and the alert banner
   updated. Scroll the compliance chart and watchlist.
3. Go to **Reports**: the CQC readiness score moved. Point at the number before
   and after to make the change obvious.

## 4. They can use it, not just look at it (4:30-5:30)

- On **Staff Centre**, click **Add staff** and type one plausible row (first
  name + role is enough). It appears immediately in the list.
- Click the new record's name: it opens a full detail page (no 404 - the added
  record is first-class).
- Do the same once on **Client Centre** if time allows.
- Mention: "Everything you just added or renewed is stored in this browser, so
  the demo always resets cleanly. The real build swaps this for a database."

## 5. Audit story, closing line (5:30-6:00)

- On **Reports**, hit **Download PDF** (or Excel). Hold up the branded PDF.
- Final line: "Before an inspection, the registered manager opens this page and
  prints the audit-ready report - CQC-style, no spreadsheet archaeology."

## Optional flexes (if they're engaged)

- **Dark mode**: flip the toggle mid-demo, show the charts re-theme cleanly.
- **Reset**: click "Reset demo data" in the sidebar and show the tracker return
  to the pristine overdue list - "zero cleanup between prospects".
- **Excel export** on the Tracker for the compliance officer who asks about
  reporting.

## Anti-anti-demo checklist

- Always click "Reset demo data" before each prospect so counts are identical.
- Don't deep-dive into Supabase/env vars during the demo; keep it UI-first.
- If a question needs a code answer, say "that's a build detail - happy to show
  the schema after" and keep moving.

## Demo creds

- Email: `demo@sinaihealthcare.co.uk` (pre-filled)
- Password: `sinai123` (pre-filled)
