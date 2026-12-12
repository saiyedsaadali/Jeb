# Jeb - Apna Hisaab

Personal money app: ledger, wallets, reports, Jeb AI, Jeb Invest (PSX), Gold, Travel, Plots, Committee, Kiraya, Zakat, yearly events planner. English and Roman Urdu.

- Live app: `index.html` (GitHub Pages). Open it on the phone and use "Add to Home Screen". On a computer it opens a desktop layout.
- Your data stays in your browser. Google login adds Drive backup/sync (any Gmail's Drive, any folder) and reading broker emails from Gmail.
- `version.json` tells open copies that a newer build is out; the app updates itself.

## Working on the code
The app is still one file for the user, but the source is split:

```
src/index.html        page shell with markers
src/styles/*.css      styles
src/parts/icons.svg   icon set
src/js/**             app code, joined in the order of src/js/order.json
tools/build.js        node tools/build.js index.html   -> builds the app
tools/check-files.js  every source file parses on its own
tools/lint.js         eslint over the joined code
tests/                node ai.test.js ../index.html build1-reference.html
                      node b6.test.js ../index.html
docs/                 notes (brokers, architecture)
```

Tests need `jsdom` (`cd tests && npm install`). Never commit keys; only the public Supabase anon key is in the app.
