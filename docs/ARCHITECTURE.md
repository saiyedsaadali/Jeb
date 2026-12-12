# Jeb architecture (build 6)

- **One shared scope.** `tools/build.js` puts every file from `src/js/order.json` inside one `{ … }` block. Function declarations are hoisted, so files can call each other. `const`/`let` at the top level run in order, so `Object.assign(ACT,…)` or `Object.assign(CHG,…)` must come after `app/actions.js`.
- **Actions.** Buttons use `data-act="name"`, inputs `data-chg="name"`. Handlers live in `ACT` and `CHG`.
- **Sheets.** `openSheet({title,html,live,lang,wide})`. `live` redraws on data change, `lang` redraws on language change, `wide` gives a wider side panel on a computer.
- **Text.** New text uses `tr(en,ur)`. App messages go through `msgL()` so toasts and dialogs follow the language.
- **Data.** `S` is saved in localStorage and, with Google login, to Drive (`google/drive-sync.js`, second account in `google/drive-account.js`).
- **Market data.** Supabase project tables `psx_rates`, `psx_company`, `psx_financials`, `psx_dividends`, `psx_announcements`, and `psx_screen` (index, Shariah, ratings) read with the public anon key. The app shows "data not available yet" when a table is empty.
- **Jeb AI.** Local answers first (`ai/*`, `apps/planner.js` `chPlanner`, `invest/stock-ai.js` `chStock`), then Gemini with the user's own key.
- **Desktop.** `styles/desktop.css` from 900px: side menu, wide pages, two or three column stock lists, sheets as side panels.
