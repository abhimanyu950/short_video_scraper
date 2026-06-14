require('dotenv').config();
const express = require('express');
const path = require('path');
const fs = require('fs');
const { execFile } = require('child_process');
const { getJson } = require('serpapi');

const app = express();
const port = process.env.PORT || 3000;
const API_KEY = process.env.API_KEY;
// Prefer yt-dlp from virtualenv if available
const defaultYtDlp = path.join(__dirname, '.venv', 'Scripts', 'yt-dlp.exe');
const YT_DLP = process.env.YT_DLP_PATH || (fs.existsSync(defaultYtDlp) ? defaultYtDlp : 'yt-dlp');

// Ensure downloads directory exists before server starts
const downloadsDir = path.join(__dirname, 'downloads');
if (!fs.existsSync(downloadsDir)) {
    fs.mkdirSync(downloadsDir);
}

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/downloads', express.static(downloadsDir));

// Search Endpoint
app.get('/api/search', (req, res) => {
    const q = req.query.q;
    const count = parseInt(req.query.count) || 5;

    if (!q) {
        return res.status(400).json({ error: 'Query parameter Q is required' });
    }

    getJson({
        engine: 'google_short_videos',
        q: q,
        api_key: API_KEY
    }, (json) => {
        const videos = json.short_video_results || [];
        res.json({ videos: videos.slice(0, count) });
    });
});

// Download Endpoint
app.post('/api/download', (req, res) => {
    const { url, title } = req.body;
    
    if (!url) {
        return res.status(400).json({ error: 'URL is required' });
    }

    // Sanitize the file name
    const safeName = (title || 'video').replace(/[^a-zA-Z0-9]/g, '_').substring(0, 60);
    const outputTemplate = path.join(downloadsDir, `${safeName}.%(ext)s`);

    // Run yt-dlp as a child process
    const args = [
        '-o', outputTemplate,
        '--no-playlist',
        '--merge-output-format', 'mp4',
        url
    ];
    console.log('Executing:', YT_DLP, args.join(' '));
    execFile(YT_DLP, args, { timeout: 120000 }, (error, stdout, stderr) => {
        if (error) {
            console.error('yt-dlp error:', error);
            console.error('stdout:', stdout);
            console.error('stderr:', stderr);
            return res.status(500).json({ error: 'Failed to download video', details: stderr || stdout || String(error) });
        }

        console.log('yt-dlp finished successfully');
        console.log('stdout:', stdout);
        console.log('stderr:', stderr);

        // Look for the downloaded file in the directory
        const files = fs.readdirSync(downloadsDir);
        const downloaded = files.find(f => f.startsWith(safeName));

        if (downloaded) {
            res.json({ success: true, fileName: downloaded, fileUrl: `/downloads/${downloaded}` });
        } else {
            res.json({ success: true, message: 'Download completed but file not found' });
        }
    });
});

app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
