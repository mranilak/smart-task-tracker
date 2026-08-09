// ===========================
// Theme Functions
// ===========================

function updateThemeIcon() {

    const themeIcon =
        document.getElementById("themeIcon");

    if (!themeIcon) {
        return;
    }

    if (document.body.classList.contains("dark")) {

        themeIcon.src = "assets/icons/sun.svg";
        themeIcon.alt = "Light Mode";

    } else {

        themeIcon.src = "assets/icons/moon.svg";
        themeIcon.alt = "Dark Mode";

    }

}


// ===========================
// Load Saved Theme
// ===========================

function loadTheme() {

    const savedTheme =
        localStorage.getItem("theme");

    if (savedTheme === "dark") {

        document.body.classList.add("dark");

    } else {

        document.body.classList.remove("dark");

    }

    updateThemeIcon();

}


// ===========================
// Toggle Theme
// ===========================

function toggleTheme() {

    const isDark =
        document.body.classList.toggle("dark");

    if (isDark) {

        localStorage.setItem(
            "theme",
            "dark"
        );

    } else {

        localStorage.setItem(
            "theme",
            "light"
        );

    }

    updateThemeIcon();

}