# Jeb regression tests

Run before **every** publish. Publish only when it says `0 failed`.

    node /mnt/project-files/jeb/tests/run.js /path/to/new/Jeb-app.html

- `seed.js`: fixed test data (an existing user, Jun–Dec 2026, English category names like the old app) and the expected totals.
- `run.js`: opens the app in Chrome with the clock frozen at 7 Dec 2026, in English and Roman Urdu, and checks:
  - Jeb AI chats, including saad's 7 Dec bug (food last 6 months → "month and category wise" → "last 6 months months and category wise"), follow-ups, group words (grocery, khane peene, food, bills, petrol), typos, English phrasing, year/month/period totals, loans, portfolio, gold, PDF button, entry intent.
  - Swipe: months (Wallets, Reports, Invest Hisaab, History) and tabs (Summary → next tab, New Entry type tabs, Invest Portfolio tabs); never on Menu, strips that scroll sideways, open dialogs, Gold/Plots/Travel.
  - App flows: language picker, new-user wallets/categories, language switch from Menu, add an expense, all five apps open, grouped Categories, no JavaScript errors.
- When fixing a bug: first add a test that fails on the old file, then fix until everything passes.

- Committee + Rent basics (seed.cmtRentState): open from Menu, committee instalment/members/turn, rent monthly + late, add forms, back to Jeb, EN title Rent / UR Kiraya.
- Jeb AI fixes (seed.fixState) and month moves (seed.moveState): preview, Haan, undo, contra balances.
- Live PSX rates from Supabase (2026-12-08): REST read with public key on GitHub, Supabase connector (execute_sql) in the Claude artifact; updates, LDCP as prev close, hand-rate priority, errors, bad symbols. Suite 283.
- Stock Analysis + Dividend Prediction (from saad's other chat, 2026-12-08): Analytics tabs open via UI. NOTE: all app code is inside one { } block, so tests must drive the UI (window.anaV etc. are stale Annex-B copies; async functions are not on window). Suite 288.
- Delete account (2026-12-08): Menu → Delete account (type DELETE, + PIN if set). Deletes only this user's Drive "Jeb data <PID>" files (+ Jeb folder if empty; GitHub = permanent DELETE, Claude = trash), Claude db docs of this user, revokes Google token (GitHub), wipes hk_* keys (all if last user). Tests via window.__jebDel. Suite 305.
- 2026-12-08: language scan (every main screen fully English or fully Roman Urdu, no Urdu script; Jeb AI replies), swipe animation (follows finger, slide-in, rubber band, sheet drag back), desktop layout (side bar, wide 2 columns, right-side sheet panel) vs mobile, logos, stock tap analysis+dividend, dividend calendar all stocks + filter + nearest first (mocked history via window.__jebPSXMock), rates time, broker cash. Suite 350.

- 2026-12-09: chart price axis + volume bars + visible Target/Stop; Type tags, ranges, circuit watch (up/down/none), volume reading, 3 time frames, hold advice, detail fetch (REST + connector), language purity of new text; version row, What's new, update bar, version.json matches APPV. Suite 650. Needs version.json next to the app.
