// Entry point
document.addEventListener('DOMContentLoaded', () => {
    // Check if Wake Lock API is supported
    if ('wakeLock' in navigator) {
        let wakeLock = null;
        const requestWakeLock = async () => {
            try {
                wakeLock = await navigator.wakeLock.request('screen');
                console.log('Wake Lock is active');
            } catch (err) {
                console.error(`${err.name}, ${err.message}`);
            }
        };
        requestWakeLock();
        // Re-request wake lock when page becomes visible
        document.addEventListener('visibilitychange', async () => {
            if (wakeLock !== null && document.visibilityState === 'visible') {
                requestWakeLock();
            }
        });
    }

    // Initialize Game SAFELY
    try {
        if (window.Game) {
            window.Game.init();
        } else {
            console.error("Game object not found!");
        }
    } catch (e) {
        console.error("CRITICAL ERROR IN GAME INIT:", e);
        alert("Failed to start game logic: " + e.message + "\nUsing static fallback.");
    }
});
