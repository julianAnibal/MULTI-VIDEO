document.addEventListener('DOMContentLoaded', () => {
    const video = document.getElementById('video-player');
    let config = null; // Store config for retries and restarts
    let startAt = 0;

    // --- Helper functions for error handling ---
    function showErrorOverlay(message) {
        let overlay = document.getElementById('error-overlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'error-overlay';
            overlay.style.position = 'absolute';
            overlay.style.top = '0';
            overlay.style.left = '0';
            overlay.style.width = '100%';
            overlay.style.height = '100%';
            overlay.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
            overlay.style.color = 'white';
            overlay.style.display = 'flex';
            overlay.style.flexDirection = 'column';
            overlay.style.justifyContent = 'center';
            overlay.style.alignItems = 'center';
            overlay.style.textAlign = 'center';
            overlay.style.fontFamily = 'system-ui, sans-serif';
            overlay.style.fontSize = '2em';
            overlay.style.padding = '20px';
            overlay.innerHTML = `<div></div>`; // Inner div for content
            document.body.appendChild(overlay);
        }
        overlay.querySelector('div').innerHTML = message;
        overlay.style.display = 'flex';
    }

    function hideErrorOverlay() {
        const overlay = document.getElementById('error-overlay');
        if (overlay) {
            overlay.style.display = 'none';
        }
    }

    function attemptReload() {
        if (!config || !video) return;
        console.log(`Attempting to reload video: ${config.videoPath}`);
        hideErrorOverlay();
        // Changing src and calling load() is the most reliable way to force a reload
        video.src = config.videoPath; // Re-assign to trigger load
        video.load();
        video.play().catch(e => console.error("Autoplay on retry failed:", e));
    }

    // 1. One-time setup when the player window is initialized
    window.playerAPI.onVideoInit((receivedConfig) => {
        config = receivedConfig; // Store for later use
        console.log('Initializing player with config:', config);

        startAt = config.startAt || 0;

        video.src = config.videoPath;
        video.volume = config.volume;
        video.loop = config.loop;
        video.muted = config.muted;
        video.playbackRate = config.playbackRate;
        video.style.objectFit = config.fit;
        video.style.transform = `rotate(${config.rotation}deg)`;

        video.addEventListener('loadedmetadata', () => {
            video.currentTime = startAt;
        });

        video.addEventListener('canplay', () => {
            // If we can play the video, it means loading was successful, so hide any previous error.
            hideErrorOverlay();
        });

        video.addEventListener('error', (e) => {
            console.error('Video Error:', e);
            const videoErrorCode = e.target.error ? e.target.error.code : 0;
            let errorMessage = 'An unknown error occurred.';
            switch(videoErrorCode) {
                case 1: errorMessage = 'Video download was aborted.'; break;
                case 2: errorMessage = 'A network error occurred.'; break;
                case 3: errorMessage = 'Video decoding failed.'; break;
                case 4: errorMessage = 'Video format not supported or file could not be found.'; break;
            }

            const safePath = config.videoPath.replace(/</g, "&lt;").replace(/>/g, "&gt;");
            showErrorOverlay(`${errorMessage}<br><small style="font-size: 0.6em; word-break: break-all;">${safePath}</small><br><br>Retrying in 10 seconds...`);

            setTimeout(attemptReload, 10000);
        });
    });

    // 2. Listen for global playback controls
    window.playerAPI.onVideoPlay(() => {
        video.play().catch(e => console.error("Play command failed:", e));
    });

    window.playerAPI.onVideoPause(() => {
        video.pause();
    });

    window.playerAPI.onVideoRestart(() => {
        video.currentTime = startAt;
        video.play().catch(e => console.error("Restart command failed:", e));
    });

    window.playerAPI.onToggleMute(() => {
        video.muted = !video.muted;
    });

    const VOLUME_STEP = 0.1;

    window.playerAPI.onVolumeUp(() => {
        video.volume = Math.min(1.0, video.volume + VOLUME_STEP);
    });

    window.playerAPI.onVolumeDown(() => {
        video.volume = Math.max(0.0, video.volume - VOLUME_STEP);
    });
});
