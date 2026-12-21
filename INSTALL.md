# 140Guard — Installation Guide

140Guard is a free web app for international students in Germany who work alongside their studies. It tracks your student work limits: the 140 full / 280 half days per year account (§16b AufenthG), the 20h/week Werkstudent meter, monthly earnings, and document expiry dates.

**No account. No tracking. No payment. Your data stays on your device** (browser localStorage).

> Guidance only, not legal advice. Always confirm your personal limits with your Ausländerbehörde / university.

---

## Option 1 — Use it online (easiest, 10 seconds)

1. Open **https://novachandunadendla.github.io/140guard/** in any browser (phone or computer).
2. Click **Load demo data** to see how it works, or add your first real shift.
3. That's it — nothing to install.

### Add it to your phone home screen (works like an app)

**iPhone (Safari):**
1. Open the link above in Safari.
2. Tap the **Share** button (square with arrow up).
3. Tap **Add to Home Screen** → **Add**.
4. 140Guard now opens full-screen from your home screen.

**Android (Chrome):**
1. Open the link above in Chrome.
2. Tap the **⋮ menu** (top right).
3. Tap **Add to Home screen** / **Install app** → confirm.
4. 140Guard now opens like a normal app.

**Mac / Windows (Chrome or Edge):**
1. Open the link above.
2. Click the **install icon** in the address bar (or ⋮ menu → Save and share → Install page as app).
3. 140Guard opens in its own window.

---

## Option 2 — Run it locally (offline, from source)

Requirements: any modern browser. No build step, no dependencies.

```bash
git clone https://github.com/novachandunadendla/140guard.git
cd 140guard
```

Then either:

- **Simplest:** double-click `index.html` to open it in your browser, or
- **Local server (recommended):**
  ```bash
  python3 -m http.server 8000
  ```
  Open http://localhost:8000 in your browser.

### Run the tests

```bash
node test.js
# Expected: ALL TESTS PASSED (9 assertions)
```

---

## Option 3 — Host your own copy free (GitHub Pages)

1. Fork this repository, or create a new public repo and upload: `index.html`, `app.js`, `styles.css`, `impressum.html`, `README.md`, `INSTALL.md`.
2. In your repo go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
4. Wait 1–3 minutes. Your copy is live at `https://<your-username>.github.io/<repo-name>/`.

Other free hosts work the same way: Cloudflare Pages, Netlify, or Vercel — drag and drop the folder.

---

## First use

1. **Add a shift:** date, start/end time, break, hourly wage, job type (Minijob / Werkstudent / HiWi / other).
2. **Check your day account:** 140Guard automatically uses the counting method that is favourable to you (daily vs. weekly) and shows remaining full/half days.
3. **Watch the 20h meter** during lecture weeks and the monthly earnings total.
4. **Add document expiry dates** (residence permit, enrolment certificate, courier bag certification, etc.) to get countdowns.
5. **Export CSV** anytime for your own records. **Clear all** deletes everything from the device.

## Privacy

- All data is stored only in your browser's localStorage on your device.
- No account, no analytics, no ads, no tracking, no server.
- Clearing browser site data deletes your 140Guard data — export CSV first if you need a backup.

## Troubleshooting

- **Page not loading after publishing:** GitHub Pages can take a few minutes; hard-refresh (Ctrl/Cmd + Shift + R).
- **Data disappeared:** you may have opened it in a different browser/incognito window, or cleared site data. Data is per-browser, per-device.
- **Wrong day count:** check shift dates/times and job type; HiWi (university) work is treated as exempt in the app logic. When in doubt, ask your Ausländerbehörde.

## License / status

Free beta by Nova Chandu Nadendla, Mülheim an der Ruhr. Feedback: ncnadendla@gmail.com
