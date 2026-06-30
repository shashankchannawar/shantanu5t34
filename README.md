# 🎁 Birthday Surprise Website

A 7-chapter story that unlocks **one chapter per day, July 1 → July 7**.
Each chapter needs the **password from her book**, and the story text is **encrypted**
so she can't read ahead (even by "View Source").

## Files
- `index.html` — the website she opens
- `chapters.js` — the chapters (titles, unlock dates, encrypted story) — **you edit this**
- `setup.html` — a private tool to encrypt each chapter (you use this once, don't share it)
- `README.md` — this guide

---

## Step 1 — Put in your story + passwords

1. Decide the **7 passwords** (these go in her printed book — one per day).
2. Open **`setup.html`** in your browser (double-click it).
3. For each chapter:
   - Pick the **Day number** (1–7)
   - Type that day's **password**
   - Paste the **chapter text** (blank line between paragraphs)
   - Click **Encrypt**, then **Copy**
4. Open **`chapters.js`** in any text editor and, for the matching day,
   replace `enc: ""` with the `enc: "...."` line you copied.
   You can also change each `title` and `teaser`.
5. Repeat for all 7 chapters.

> Tip: also set `HOME_TITLE` and `HOME_SUBTITLE` at the bottom of `chapters.js`.

## Step 2 — Test it
Open `index.html`. Locked chapters show a countdown; today's chapter asks for a password.
To test before July, temporarily change a chapter's `date` in `chapters.js` to today,
enter the password — then change it back.

## Step 3 — Put it online (free)
Pick one:
- **Netlify Drop (easiest):** go to https://app.netlify.com/drop and drag the whole
  `birthday-surprise` folder in. You get a link instantly. (Optional: rename the site.)
- **GitHub Pages / Cloudflare Pages / Vercel:** also work — upload the folder.

Send her **only the link** + give her the **book of passwords** by courier.

---

## How the locking works
- **Date lock:** each chapter opens on its date, based on **real internet time**
  (so changing the phone/laptop clock won't unlock it early). If she's fully offline,
  it falls back to the device clock.
- **Password lock:** the story is AES-encrypted; the password is the decryption key.
  Wrong password = nothing opens, and the text is never visible in the page source.
- Once she opens a chapter it's saved on her device so she can re-read it any time.

## Honest note
She'll have all 7 passwords (from the book) on day 1. The only thing stopping her from
reading ahead is the date lock, which is enforced by internet time. This is great for a
trusting surprise. If you ever need it to be 100% un-bypassable, that needs a small server —
tell me and I'll add one. For a birthday gift, this setup is perfect. ❤
