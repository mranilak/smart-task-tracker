/* ==========================================
   NOTIFICATION SOUND
   ========================================== */

const NOTIFICATION_SOUND_KEY = "taskTrackerNotificationSound";

let notificationSoundEnabled =
    localStorage.getItem(NOTIFICATION_SOUND_KEY) !== "false";

let notificationAudio = null;

function createNotificationAudio() {
    if (!notificationAudio) {
        notificationAudio = new Audio("assets/sounds/notification.wav");
        notificationAudio.preload = "auto";
        notificationAudio.volume = 0.55;
    }

    return notificationAudio;
}

function setNotificationSoundEnabled(enabled) {
    notificationSoundEnabled = Boolean(enabled);
    localStorage.setItem(
        NOTIFICATION_SOUND_KEY,
        String(notificationSoundEnabled)
    );
    updateNotificationSoundUI();
}

function isNotificationSoundEnabled() {
    return notificationSoundEnabled;
}

/*
 * Call this from a real user click.
 * This unlocks the audio element in browsers that require
 * user interaction before media playback.
 */
async function unlockNotificationSound() {
    if (!notificationSoundEnabled) return false;

    try {
        const audio = createNotificationAudio();
        audio.currentTime = 0;

        await audio.play();
        audio.pause();
        audio.currentTime = 0;

        return true;
    } catch (_) {
        return false;
    }
}

async function playNotificationSound() {
    if (!notificationSoundEnabled) return false;

    try {
        const audio = createNotificationAudio();
        audio.currentTime = 0;

        const playPromise = audio.play();

        if (playPromise && typeof playPromise.catch === "function") {
            await playPromise;
        }

        return true;
    } catch (_) {
        return false;
    }
}

function updateNotificationSoundUI() {
    const status = document.getElementById("notificationSoundStatus");
    const button = document.getElementById("notificationSoundToggle");

    if (status) {
        status.textContent = notificationSoundEnabled
            ? "Sound is on"
            : "Sound is off";
    }

    if (button) {
        button.textContent = notificationSoundEnabled ? "ON" : "OFF";
        button.setAttribute(
            "aria-pressed",
            String(notificationSoundEnabled)
        );
    }
}

function setupNotificationSoundControls() {

    const toggleButton =
        document.getElementById("notificationSoundToggle");

    toggleButton?.addEventListener("click", async () => {
        const next = !notificationSoundEnabled;
        setNotificationSoundEnabled(next);

        if (next) {
            await unlockNotificationSound();
        }
    });

    updateNotificationSoundUI();
}

window.setNotificationSoundEnabled = setNotificationSoundEnabled;
window.isNotificationSoundEnabled = isNotificationSoundEnabled;
window.playNotificationSound = playNotificationSound;
window.unlockNotificationSound = unlockNotificationSound;

document.addEventListener(
    "DOMContentLoaded",
    setupNotificationSoundControls
);
