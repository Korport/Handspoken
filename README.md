# Handspoken — ASL Word-by-Word Translator

Type English words or phrases and watch ASL signs play in sequence. Uses the Sign With Robert GIPHY channel for signs, with automatic fingerspelling fallback.

---

## Table of Contents

1. [Getting a GIPHY API Key](#1-getting-a-giphy-api-key)
2. [Local Development](#2-local-development)
3. [Project Structure](#3-project-structure)
4. [How the Sign Fallback Chain Works](#4-how-the-sign-fallback-chain-works)
5. [Creating the Azure VM](#5-creating-the-azure-vm)
6. [DNS & HTTPS with Caddy](#6-dns--https-with-caddy)
7. [GitHub Secrets & CI/CD Pipeline](#7-github-secrets--cicd-pipeline)
8. [Deploying](#8-deploying)

---

## 1. Getting a GIPHY API Key

1. Go to [developers.giphy.com](https://developers.giphy.com/) and create a free account.
2. Click **Create an App** → choose **API** (not SDK).
3. Give it a name like "Handspoken", agree to terms.
4. Copy your **API Key** — it looks like `abc123xyz...`.
5. Add it to your `.env` file as `GIPHY_API_KEY=abc123xyz...`.

The free tier allows 1,000 requests/hour, which is more than enough. Every successful lookup is cached so repeat words never hit GIPHY again.

---

## 2. Local Development

### Prerequisites
- Node.js 18+
- npm

### Setup

```bash
# Clone the repo
git clone https://github.com/YOUR_GITHUB_USERNAME/handspoken.git
cd handspoken

# Copy and fill in env vars
cp .env.example .env
# Edit .env: set GIPHY_API_KEY to your key from step 1
```

### Run backend (Express API)

```bash
cd server
npm install
npm run dev       # starts on http://localhost:3001
```

### Run frontend (React + Vite) — in a second terminal

```bash
cd client
npm install
npm run dev       # starts on http://localhost:5173
```

The Vite dev server proxies `/api/*` to `localhost:3001`, so you only ever open `localhost:5173`.

### Run backend tests

```bash
cd server
npm test
```

---

## 3. Project Structure

```
handspoken/
├── client/                  # React + Vite PWA
│   ├── public/
│   │   ├── asl-alphabet/    # 26 SVGs for fingerspelling (a.svg … z.svg)
│   │   └── icons/           # PWA icons
│   ├── src/
│   │   ├── App.jsx           # Root component
│   │   ├── components/       # SearchBar, SignPlayer, FingerSpell, Controls, WordHistory
│   │   └── hooks/            # useTranslate, usePlayer
│   └── vite.config.js
├── server/                  # Express API
│   ├── src/
│   │   ├── index.js          # Express app with /api/translate, /api/health
│   │   ├── giphy.js          # GIPHY API calls (sign-with-robert + general ASL)
│   │   ├── translate.js      # Phrase splitting + 3-tier fallback chain
│   │   └── cache.js          # JSON-file cache (survives restarts via Docker volume)
│   └── __tests__/           # Jest tests for translate logic
├── docker-compose.yml
├── Caddyfile
├── .github/workflows/deploy.yml
├── deploy/setup-vm.sh
└── .env.example
```

---

## 4. How the Sign Fallback Chain Works

For each word in a phrase:

1. **Check cache** — if found, return immediately (no GIPHY call).
2. **Tier 1 – Sign With Robert** — searches GIPHY with `@signwithrobert <word>`. Validates that the result title/slug contains the searched word. Returns MP4 (preferred) or GIF URL.
3. **Tier 2 – General ASL search** — searches GIPHY with `<word> ASL sign language` and applies the same relevance check.
4. **Tier 3 – Fingerspell** — if both GIPHY tiers miss or GIPHY is unreachable, the word is fingerspelled letter-by-letter using the bundled SVG handshape images.

Multi-word common phrases ("thank you", "good morning", etc.) are tried as a unit before splitting.

Every successful lookup (including fingerspell decisions) is cached to `data/cache.json` (mounted as a Docker volume) so repeat lookups are instant.

---

## 5. Creating the Azure VM

**Recommended size:** B2ats_v2 (2 vCPU, 4 GB RAM, ~$30/mo) or B1s (1 vCPU, 1 GB RAM, ~$8/mo) is sufficient for personal use.

**OS:** Ubuntu 22.04 LTS (Ubuntu Server image)

1. In the Azure Portal, go to **Virtual Machines → Create**.
2. Select your subscription and resource group.
3. Name: `handspoken-vm`, Region: nearest to you.
4. Image: **Ubuntu Server 22.04 LTS**
5. Size: **B2ats_v2** or **B1s**
6. Authentication: SSH public key (recommended) — paste your public key.
7. **Networking**: Allow **SSH (port 22)**.
8. Click **Review + Create**.

After the VM is created:

### Open ports 80 and 443 in the NSG

Go to: **VM → Networking → Add inbound port rule**
- Port 80 (HTTP), Protocol TCP, Priority 100, Name: HTTP
- Port 443 (HTTPS), Protocol TCP, Priority 110, Name: HTTPS

> **Important:** Azure NSG is the primary firewall. The VM's UFW is configured by the setup script but Azure NSG rules take precedence.

### Run the setup script

```bash
# SSH into your VM
ssh azureuser@<VM_PUBLIC_IP>

# On the VM, download and run the setup script
curl -sO https://raw.githubusercontent.com/YOUR_GITHUB_USERNAME/handspoken/main/deploy/setup-vm.sh
bash setup-vm.sh https://github.com/YOUR_GITHUB_USERNAME/handspoken.git

# Edit .env with your real values
nano ~/handspoken/.env

# Start the app (first time)
cd ~/handspoken
docker compose up -d
```

---

## 6. DNS & HTTPS with Caddy

1. In your DNS registrar, create an **A record**: `yourdomain.com → <VM_PUBLIC_IP>`
2. Set `DOMAIN=yourdomain.com` in `~/handspoken/.env` on the VM.
3. Restart: `docker compose down && docker compose up -d`
4. Caddy automatically obtains a Let's Encrypt TLS certificate. This requires ports 80 and 443 to be publicly reachable.

### HTTP-only fallback (no domain yet)

If you don't have a domain, edit `Caddyfile` and replace `{$DOMAIN}` with `:80`:

```
:80 {
    reverse_proxy /api/* server:3001
    reverse_proxy client:80
}
```

Then access the app at `http://<VM_PUBLIC_IP>`. You won't get HTTPS without a domain, but everything else works.

---

## 7. GitHub Secrets & CI/CD Pipeline

The GitHub Actions workflow (`.github/workflows/deploy.yml`) deploys on every push to `main`.

### Required GitHub Secrets

Go to your GitHub repo → **Settings → Secrets and variables → Actions → New repository secret**:

| Secret | Value |
|--------|-------|
| `VM_HOST` | VM's public IP address |
| `VM_USER` | SSH username (e.g., `azureuser`) |
| `VM_SSH_KEY` | Contents of your SSH private key (`~/.ssh/id_rsa` or equivalent) |

### How the pipeline works

1. **test** job: installs server deps, runs Jest tests.
2. **deploy** job (only on `main`, after tests pass): SSHes into the VM, runs `git pull`, rebuilds Docker images, restarts containers, and verifies `/api/health` responds.

---

## 8. Deploying

### First deploy

```bash
# On your local machine
cd handspoken
git init
git add -A
git commit -m "initial commit"
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/handspoken.git
git push -u origin main
```

This triggers the CI/CD pipeline. Check progress at **GitHub → Actions**.

### Subsequent deploys

Just push to `main`:

```bash
git add -A
git commit -m "your change"
git push
```

GitHub Actions handles the rest.

### Manual deploy (from VM)

```bash
ssh azureuser@<VM_HOST>
cd ~/handspoken
git pull
docker compose build --no-cache
docker compose up -d
```

---

## Environment Variables Reference

| Variable | Default | Description |
|----------|---------|-------------|
| `GIPHY_API_KEY` | — | Required. Get from developers.giphy.com |
| `DOMAIN` | — | Your domain, used by Caddy for TLS |
| `PORT` | 3001 | Express server port |
| `CLIENT_ORIGIN` | `http://localhost:5173` | CORS origin for the frontend |
| `CACHE_PATH` | `./data/cache.json` | Path to the lookup cache file |

---

## Attribution

- Signs via [GIPHY](https://giphy.com) and the [Sign With Robert](https://www.youtube.com/@signwithrobert) channel.
- "Powered by GIPHY" badge shown in UI per GIPHY API terms of service.
- ASL fingerspelling SVGs are original illustrations bundled with this repo.

## Disclaimer

This app shows word-by-word signs (Signed English style), not true ASL grammar translation. ASL has its own distinct grammar and syntax. This is a learning aid, not a certified interpreter.
