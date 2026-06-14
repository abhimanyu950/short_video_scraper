let currentVideos = [];

function setStatus(message) {
    document.getElementById('status').textContent = message;
}

async function search() {
    const q = document.getElementById('query').value.trim();
    const count = document.getElementById('count').value;

    if (!q) return;

    const searchButton = document.getElementById('search-button');
    searchButton.disabled = true;
    searchButton.textContent = 'Searching...';
    setStatus('Searching...');

    document.getElementById('results').innerHTML = '';
    document.getElementById('download').style.display = 'none';

    try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}&count=${count}`);
        const data = await res.json();
        currentVideos = data.videos || [];

        if (currentVideos.length === 0) {
            setStatus('No videos found');
            return;
        }

        setStatus(`Found ${currentVideos.length} videos`);
        document.getElementById('download').style.display = 'block';
        renderVideos();
    } catch (error) {
        setStatus(`Error: ${error.message}`);
    } finally {
        searchButton.disabled = false;
        searchButton.textContent = 'Search';
    }
}

function renderVideos() {
    const grid = document.getElementById('results');
    grid.innerHTML = currentVideos.map((video, i) => `
        <div class="card">
            <img src="${video.thumbnail || ''}" alt="thumbnail">
            <div class="card-body">
                <h3>${video.title || 'Untitled'}</h3>
                <p class="source">${video.source || ''}</p>
                <button id="btn-${i}" onclick="downloadOne(${i})">Download</button>
            </div>
        </div>
    `).join('');
}

async function downloadOne(index) {
    const video = currentVideos[index];
    const button = document.getElementById(`btn-${index}`);
    
    button.disabled = true;
    button.textContent = 'Downloading...';

    try {
        const res = await fetch('/api/download', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: (video.link || video.source_link || video.url), title: video.title })
        });
        const data = await res.json();

        if (data.success) {
            button.textContent = 'Done';
            button.classList.add('done');
        } else {
            button.textContent = 'Failed';
            button.classList.add('error');
        }
    } catch (error) {
        button.textContent = 'Failed';
        button.classList.add('error');
    }
}

async function downloadAll() {
    setStatus('Downloading all videos...');
    for (let i = 0; i < currentVideos.length; i++) {
        const button = document.getElementById(`btn-${i}`);
        if (button.classList.contains('done')) continue;

        await downloadOne(i);
        setStatus(`Downloaded ${i + 1} of ${currentVideos.length}`);
    }
    setStatus('All downloads complete');
}

// Event Listeners
document.getElementById('search-button').addEventListener('click', search);
document.getElementById('download-all-button').addEventListener('click', downloadAll);
