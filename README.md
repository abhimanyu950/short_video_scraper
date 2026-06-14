# Short Video Scraper

This project provides a minimal Node.js backend that uses the SERP API to search Google Short Videos and a tiny frontend to trigger downloads via `yt-dlp`.

Prerequisites
- Node.js (install from https://nodejs.org)
- `yt-dlp` installed and available in PATH
- A SERP API key (set in `.env` as `API_KEY`)

Setup
1. Install npm dependencies:

```bash
npm install express serpapi dotenv
```

2. Set your SERP API key in `.env`:

```env
API_KEY=your_serpapi_key_here
```

3. Start the server:

```bash
npm start
```

4. Open `http://localhost:3000` in your browser.

Notes
- This project calls `yt-dlp` as a child process. Ensure `yt-dlp` is installed and on your PATH.
- Do not commit your real `.env` to source control.
