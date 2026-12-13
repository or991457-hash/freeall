# freeall — Great apps. Zero price tag.

A modern, responsive app discovery site for free and open-source Android apps — with a password-protected admin panel and an ad-gated download flow.

> This is **not** a MOD APK or cracked-app directory. Every download button links to an official developer/project page. No APK files are hosted here.

## What's inside

- **Curated app catalogue** across essentials, privacy, media, navigation, communication, tools, and personalization
- Search, category filters, sort controls, and a live result count
- App detail modals with ratings, size, license, features, and official download links
- **Ad gate** — tapping a download plays a short house ad, then unlocks the official download button
- **Admin panel** — add, edit, and remove apps, change the ad copy/timer, and export/import the catalogue
- Spotlight feature, install guide, FAQ accordion, and a "Surprise me" pick
- Fully responsive dark UI with glass panels, aurora glows, grain, and scroll reveals
- Zero npm dependencies — just Node.js

## Run it

The public site works as a static page, but the admin panel and ad settings need the included Node server.

```bash
cd free-all-apps
ADMIN_PASSWORD='choose-a-strong-password' node server.js
```

Then visit:

```text
http://127.0.0.1:8000          Public site
http://127.0.0.1:8000/admin    Admin panel
```

If `ADMIN_PASSWORD` is not set, the development password is `freeall-admin`. **Set a real password before exposing the server publicly.**

Optional environment variables:

```bash
PORT=8000 HOST=0.0.0.0 ADMIN_PASSWORD='...' node server.js
```

### Public HTTPS link (quick)

For a shareable HTTPS URL without any hosting account:

```bash
ADMIN_PASSWORD='choose-a-strong-password' bash public.sh
```

The script starts the server, opens a Tunnelmole HTTPS tunnel, prints the public URL, and writes it to `public-url.txt`. It also reconnects automatically if the tunnel drops. Keep the terminal open — closing it takes the site offline. This is a demo-grade tunnel, not a permanent deployment.

For a permanent site see [DEPLOYMENT.md](DEPLOYMENT.md).

### Static-only mode

You can still open `index.html` directly or serve it with `python3 -m http.server`. In that mode the catalogue falls back to the built-in list in `app.js`, and the ad gate uses the default settings. Changes made in the admin panel will not be available.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Public page structure, app modal, ad-gate modal |
| `styles.css` | Public design system, responsive layout, ad-gate styles |
| `app.js` | Catalogue loading, filtering, app modal, ad gate, downloads |
| `admin.html` | Admin login and dashboard shell |
| `admin.css` | Admin design system and responsive layout |
| `admin.js` | Admin login, CRUD, ad settings, save/export/import |
| `server.js` | Zero-dependency Node server, auth, catalogue API, static files |
| `data/catalog.json` | The live catalogue and ad settings (created from the bundled seed) |

## Admin panel

Open `/admin` and sign in with your admin password.

- **Apps** — search, add, edit, delete, feature, and choose categories
- **Ad gate** — enable/disable the gate, set the timer, edit the headline, body, CTA, image, and accent colour with a live preview
- **Backup** — export the catalogue as JSON or import a previous export
- Press **Save changes** to publish (or `Ctrl/Cmd + S`)

New apps need a name and a valid `http(s)` download URL. Changes are saved atomically to `data/catalog.json`; the public site reads the same file through `/api/catalog`.

### Adding an app without the admin panel

Edit `data/catalog.json` and add an object to the `apps` array:

```json
{
  "id": "my-app",
  "name": "My App",
  "developer": "Developer Name",
  "category": "Tools",
  "categoryKey": "tools",
  "tagline": "A short one-line pitch.",
  "description": "A longer description shown in the app detail modal.",
  "rating": 4.6,
  "downloads": "1M+",
  "size": "24 MB",
  "version": "1.0",
  "license": "GPLv3",
  "updated": "Jun 2026",
  "color1": "#1e88e5",
  "color2": "#5bb8ff",
  "icon": "package",
  "featured": false,
  "added": 20260613,
  "features": ["Feature one", "Feature two"],
  "tags": ["Tag", "Another tag"],
  "url": "https://official-download-page.example/"
}
```

Available `icon` keys: `package`, `browser`, `shield`, `key`, `lock`, `shieldKey`, `play`, `map`, `podcast`, `chat`, `video`, `devices`, `sync`, `terminal`, `globe`, `grid`.

The bundled fallback catalogue still lives in the `FALLBACK_APPS` array in `app.js`. It is used when the API is unavailable.

## Download + ad flow

1. A visitor opens an app and taps **Download from official site** (or the spotlight download button).
2. If the ad gate is enabled, the ad modal appears with the configured timer and creative.
3. The download button stays disabled until the timer completes.
4. When the timer finishes, **Download now** unlocks and opens the official URL in a new tab.
5. If the ad gate is disabled in the admin panel, downloads open immediately.

The included ad is a **house ad** — it does not load third-party trackers or ad-network scripts. You can later replace the creative fields with a compliant ad provider if you want, but keep the download destination clear and never disguise the eventual official link.

## Put it on the internet

A public deployment needs a Node host, a strong `ADMIN_PASSWORD`, and a persistent volume for `data/catalog.json`. Without a persistent disk, admin changes disappear whenever the app restarts or redeploys.

### Render

1. Push this folder to a GitHub repository.
2. In Render, create a **New Web Service** from the repo.
3. Use:
   - **Runtime:** Node
   - **Build command:** `echo "No build step"`
   - **Start command:** `node server.js`
   - **Health check path:** `/api/health`
4. Add environment variables:
   - `ADMIN_PASSWORD` → your strong password
   - `HOST` → `0.0.0.0`
   - `TRUST_PROXY` → `1`
   - `DATA_DIR` → `/var/data`
5. Add a **persistent disk** mounted at `/var/data`.
6. Deploy and open the generated `https://…onrender.com` URL. Admin is at `/admin`.

`render.yaml` in this folder automates the same setup. Persistent disks require a paid Render plan.

### Railway

1. Create a Railway project from the GitHub repo.
2. Add a **volume** mounted at `/data`.
3. Set:
   - `ADMIN_PASSWORD` → your strong password
   - `HOST` → `0.0.0.0`
   - `TRUST_PROXY` → `1`
   - `DATA_DIR` → `/data`
4. Start command: `node server.js`
5. Generate a public domain from Railway's networking settings.

### VPS with Docker

On any Linux VPS with Docker:

```bash
docker build -t freeall .
docker run -d --name freeall \
  -p 127.0.0.1:8000:8000 \
  -e ADMIN_PASSWORD='your-strong-password' \
  -e TRUST_PROXY=1 \
  -v freeall-data:/data \
  --restart unless-stopped \
  freeall
```

Then put Caddy or Nginx in front for HTTPS. Example Caddyfile:

```text
your-domain.com {
  reverse_proxy 127.0.0.1:8000
}
```

### Temporary public link from this device

For a quick demo only:

```bash
ADMIN_PASSWORD='strong-password' bash public.sh
```

That uses Tunnelmole and prints a `https://…tunnelmole.net` URL. The URL changes if the tunnel restarts, and it dies when the terminal, phone, or server process stops. Never use the development password on a public URL.

### Public launch checklist

- [ ] `ADMIN_PASSWORD` is long, unique, and not `freeall-admin`
- [ ] HTTPS is enabled by the host or reverse proxy
- [ ] `DATA_DIR` points at a persistent volume
- [ ] `TRUST_PROXY=1` is set only when running behind a trusted proxy
- [ ] Catalogue backup exported from `/admin` → Backup
- [ ] Admin URL is not linked publicly
- [ ] Download links still point to official developer/project pages

## API

| Method | Route | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | — | Health check |
| `GET` | `/api/catalog` | — | Public catalogue + ad settings |
| `POST` | `/api/admin/login` | — | Password login, sets an `HttpOnly` session cookie |
| `POST` | `/api/admin/logout` | Session | Clear session |
| `GET` | `/api/admin/session` | — | Check session status |
| `GET` | `/api/admin/catalog` | Session | Full catalogue for the dashboard |
| `PUT` | `/api/admin/catalog` | Session | Validate and save the catalogue |

Sessions live in memory for 8 hours and expire on server restart. Login attempts are rate-limited per IP.

## Notes

- Google Fonts are loaded from the web; system fonts are used as fallbacks.
- All external project links are opened in a new tab.
- The public site fetches the catalogue from the API, so admin changes appear on reload.
- Keep backups before large edits — the admin panel's Backup tab makes this easy.
