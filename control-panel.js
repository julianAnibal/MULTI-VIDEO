document.addEventListener('DOMContentLoaded', () => {
    const activeScreensList = document.getElementById('active-screens');
    const playAllBtn = document.getElementById('play-all');
    const pauseAllBtn = document.getElementById('pause-all');
    const restartAllBtn = document.getElementById('restart-all');
    const volumeUpBtn = document.getElementById('volume-up');
    const volumeDownBtn = document.getElementById('volume-down');
    const quitBtn = document.getElementById('quit-app');

    // --- Global Controls ---
    playAllBtn.addEventListener('click', () => window.electronAPI.playAll());
    pauseAllBtn.addEventListener('click', () => window.electronAPI.pauseAll());
    restartAllBtn.addEventListener('click', () => window.electronAPI.restartAll());
    volumeUpBtn.addEventListener('click', () => window.electronAPI.volumeUp());
    volumeDownBtn.addEventListener('click', () => window.electronAPI.volumeDown());
    quitBtn.addEventListener('click', () => window.electronAPI.quitApp());

    // --- Individual Controls (via delegation) ---
    activeScreensList.addEventListener('click', (event) => {
        const target = event.target;
        const screenItem = target.closest('.screen-control-item');
        if (!screenItem) return;

        const screenId = parseInt(screenItem.dataset.screenId, 10);
        if (!screenId) return;

        if (target.classList.contains('play-pause-btn')) {
            const isPlaying = target.textContent === 'Pause';
            if (isPlaying) {
                window.electronAPI.pauseOne(screenId);
                target.textContent = 'Play';
            } else {
                window.electronAPI.playOne(screenId);
                target.textContent = 'Pause';
            }
        } else if (target.classList.contains('restart-btn')) {
            window.electronAPI.restartOne(screenId);
            // Ensure play/pause button is in 'Pause' state after restart
            const playPauseBtn = screenItem.querySelector('.play-pause-btn');
            if(playPauseBtn) playPauseBtn.textContent = 'Pause';
        } else if (target.classList.contains('mute-btn')) {
            window.electronAPI.toggleMute(screenId);
            target.textContent = target.textContent === 'Mute' ? 'Unmute' : 'Mute';
        }
    });

    // --- Panel Initialization ---
    window.electronAPI.onPanelInit((activeScreens) => {
        console.log('Control panel initialized with screens:', activeScreens);
        if (!activeScreensList) return;

        activeScreensList.innerHTML = ''; // Clear list

        activeScreens.forEach((screenConfig, index) => {
            const item = document.createElement('li');
            item.className = 'screen-control-item';
            item.setAttribute('data-screen-id', screenConfig.screenId);

            const screenName = document.createElement('span');
            screenName.textContent = `Screen ${index + 1}: ${screenConfig.videoPath.split(/[\\/]/).pop()}`;

            const controls = document.createElement('div');
            controls.style.display = 'flex';
            controls.style.gap = '8px';

            const playPauseButton = document.createElement('button');
            playPauseButton.textContent = 'Pause'; // Assuming it starts playing
            playPauseButton.className = 'play-pause-btn';
            controls.appendChild(playPauseButton);

            const restartButton = document.createElement('button');
            restartButton.textContent = 'Restart';
            restartButton.className = 'restart-btn';
            controls.appendChild(restartButton);

            const muteButton = document.createElement('button');
            muteButton.textContent = 'Mute'; // Initial state
            muteButton.className = 'mute-btn';
            controls.appendChild(muteButton);

            item.appendChild(screenName);
            item.appendChild(controls);
            activeScreensList.appendChild(item);
        });
    });
});
