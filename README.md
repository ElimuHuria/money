# My Money

A simple personal money tracker. Add **income** and **expenses**, browse them by month, and read a **monthly report**. All amounts are in **TZS**.

## Features
- Add income and expenses with a date and a note
- Browse entries month by month, delete entries
- Monthly report: bar chart + table (income, expenses, balance)
- Download the report as CSV (opens in Excel), download all entries as CSV
- Print or save the report as PDF
- Light and dark mode
- Installable on your phone as an app (PWA), works offline
- Data is saved in your browser (localStorage), no server needed

## Files
```
index.html   page structure
style.css    styles (light/dark, print)
app.js       app logic, charts, CSV export
```

## Run locally
Open `index.html` in your browser. That's it.

## Publish with GitHub Pages
1. Create a new repository on GitHub (e.g. `my-money`).
2. Upload these files (or `git push` them).
3. Go to **Settings → Pages**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`, then Save.
4. Your site will be live at `https://YOUR-USERNAME.github.io/my-money/`.

## Push from the terminal
```bash
git init
git add .
git commit -m "My Money tracker"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/my-money.git
git push -u origin main
```

## Notes
- Data lives only in the browser you use. Clearing browser data erases it, so download your CSV regularly as a backup.
- Next step idea: add login and online storage with Supabase.

## Install as an app (free)
Open your GitHub Pages link in Chrome on Android, tap the **⋮ menu → Install app** (or **Add to Home screen**). It then opens full screen like a normal app, even offline.
On iPhone: open the link in Safari → **Share → Add to Home Screen**.
