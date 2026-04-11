
# 🔍 DorkMaster — Ultimate Recon & Dorking Suite

## Overview
A professional-grade web reconnaissance tool combining Google Dorking, multi-platform OSINT, and recon automation — built for bug bounty hunters, pentesters, and OSINT researchers.

## Pages & Layout

### 1. **Dashboard / Home**
- Clean dark-themed command-center UI
- Target input (domain/IP) with quick-launch buttons
- Recent searches (localStorage-based)
- Stats overview (dorks available, categories, platforms)

### 2. **Dork Engine** (Core Feature)
- **150+ curated Google dorks** across 12+ categories:
  - SQL Injection vectors, XSS endpoints, LFI/RFI paths
  - Exposed login panels, admin pages, config files
  - Database dumps, backup files, log files
  - Sensitive directories, open redirects, SSRF targets
  - API keys & tokens, .env files, .git exposure
  - Camera/IoT devices, document leaks, email harvesting
- Enter target domain → instantly generates all dork queries
- One-click: opens dork in Google (new tab)
- Filter by category, risk level (Critical/High/Medium/Low), platform
- Copy individual dorks or bulk export

### 3. **Multi-Platform Search**
- **Google** — dorking queries via link
- **Shodan** — device/service discovery links
- **GitHub** — code/secret exposure search links
- **Censys** — certificate & host search
- **crt.sh** — subdomain discovery via certificate transparency
- **Web Archive (Wayback Machine)** — historical snapshots
- **Pastebin/GitHub Gist** — leaked data search
- **VirusTotal** — domain reputation
- Each platform: pre-built query templates, one-click launch

### 4. **Subdomain Finder**
- Uses crt.sh API to discover subdomains (free, no API key)
- Results table with subdomain, issuer, validity dates
- Export to CSV
- One-click dork generation for discovered subdomains

### 5. **Results Workspace** (API-powered, optional)
- If Firecrawl connector is enabled: scrape and display results directly in-app
- Markdown-rendered scraped content
- Save results to workspace for analysis

### 6. **Custom Dork Builder**
- Visual dork query builder with operators (site:, inurl:, intitle:, filetype:, ext:, intext:, cache:)
- Operator reference guide
- Save custom dorks to local collection
- Import/export dork lists (JSON)

### 7. **Cheat Sheet / Reference**
- Google dorking operator reference
- Shodan search filters guide
- Common file extensions & what they reveal
- Tips for effective recon

## Design
- **Dark theme** with hacker/cybersecurity aesthetic (dark navy/black backgrounds, neon green/cyan accents)
- Monospace fonts for queries, clean sans-serif for UI
- Responsive — works on desktop and tablet
- Smooth animations, terminal-inspired elements
- Risk-level color coding (red/orange/yellow/green)

## Tech Details
- All dork data stored as structured TypeScript constants (no backend required for core features)
- localStorage for search history, favorites, custom dorks
- crt.sh API for subdomain discovery (free, CORS-friendly)
- Optional Firecrawl integration for in-app scraping
- No authentication required — instant access

## Key Differentiators vs Existing Tools
- Modern, polished React UI (not a basic HTML page)
- Combined dorking + multi-platform OSINT in one tool
- Visual dork builder (not just a list)
- Risk-level categorization for prioritized hunting
- Subdomain discovery with automatic dork generation
- Export capabilities (CSV, JSON)
