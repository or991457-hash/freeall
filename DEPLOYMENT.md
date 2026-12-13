# freeall — deployment notes

Ye file baad me continue karne ke liye hai. Isme koi password ya secret save nahi kiya gaya.

## Current status

- Public site ready
- Admin panel ready at `/admin`
- Ad-gated download flow ready
- Node server ready
- **Live public HTTPS URL (temporary tunnel):** `https://hcdsmo-ip-103-170-152-71.tunnelmole.net`
  - The current URL is always stored in `public-url.txt` inside the project folder.
  - It changes if the tunnel restarts and stops when the process/device stops.
- Dockerfile + `render.yaml` ready
- GitHub repo: `https://github.com/or991457-hash/freeall`
- Latest commit: `Build freeall directory with admin panel and ad-gated downloads`

## Public link restart karna ho

```bash
cd /data/user/0/ai.antigem/files/home/projects/free-all-apps
ADMIN_PASSWORD='apna-strong-password' bash public.sh
```

Ye server + tunnel dono chalayega aur naya public URL print karega. Ctrl+C se band hota hai.

> Permanent URL ke liye Render par deploy karna padega (neeche steps).

## Project location

```text
/data/user/0/ai.antigem/files/home/projects/free-all-apps
```

## Local par dekhna ho

```bash
cd /data/user/0/ai.antigem/files/home/projects/free-all-apps
ADMIN_PASSWORD='freeall123' node server.js
```

Open:

```text
http://127.0.0.1:8000
http://127.0.0.1:8000/admin
```

Local admin password: jo command me `ADMIN_PASSWORD` me diya ho.

Server band karne ke liye terminal me `Ctrl + C`.

## Public deploy plan

Render par permanent hosting.

### Step 1 — GitHub account

Agar account nahi hai:

```text
https://github.com/signup
```

### Step 2 — GitHub login

```bash
cd /data/user/0/ai.antigem/files/home/projects/free-all-apps
gh auth login
```

Choose:

- GitHub.com
- HTTPS
- Login with a web browser

### Step 3 — Repo create + push

```bash
gh repo create freeall --public --source=. --remote=origin --push
```

Naam taken ho to:

```bash
gh repo create freeall-apps --public --source=. --remote=origin --push
```

### Step 4 — Render account

```text
https://render.com
```

- Get Started
- Sign in with GitHub
- Authorize Render

### Step 5 — Deploy

1. Render dashboard
2. **New +**
3. **Blueprint**
4. `freeall` repo select karo
5. `render.yaml` auto-detect hoga
6. **ADMIN_PASSWORD** me strong password daalo
7. Plan choose karo:
   - **Free** — testing ke liye, data restart par reset ho sakta hai
   - **Starter + Disk** — permanent admin data ke liye
8. **Apply**
9. **Live** hone tak wait karo

URL milega:

```text
https://freeall-xxxx.onrender.com
```

Admin:

```text
https://freeall-xxxx.onrender.com/admin
```

## Deploy ke baad test

- [ ] Public site khul rahi hai
- [ ] `/admin` par login ho raha hai
- [ ] Ek app add karke Save changes kiya
- [ ] Public site refresh par naya app dikha
- [ ] Admin → Backup → Export JSON se backup liya

## Important

- Render free plan sleep kar sakta hai. First load slow ho sakta hai.
- Persistent disk ke liye Render paid instance chahiye.
- Bina disk ke admin changes redeploy/restart par reset ho sakte hain.
- Admin password Render ke `ADMIN_PASSWORD` env variable se set hota hai.
- Password change karne ke baad redeploy karna hoga.

## Strong password generate karna ho

```bash
node -e "const c=require('crypto');const a='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';let s='';for(let i=0;i<24;i++)s+=a[c.randomInt(a.length)];console.log(s)"
```

## Problem aaye to

- **Render me repo nahi dikh raha** → Render ko GitHub repo access do
- **Payment method maang raha hai** → disk wala paid plan select hua hai; free testing ke liye free plan lo
- **Deploy failed** → Render ke Logs tab ka error bhejo
- **Admin login nahi ho raha** → wahi password use karo jo Render ke `ADMIN_PASSWORD` me daala tha
- **Website slow** → free plan sleep mode

## Next step

Wapas aakar bas bolna:

```text
GitHub ready hai
```

Ya agar GitHub/Render me kahin atke ho to us step ka screenshot/error bhej dena.
