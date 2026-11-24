"use strict";

const root = document.documentElement;
root.classList.add("js");

// localStorage throws when a browser blocks site data; the page still works without it.
function load(key) {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

function save(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch {
        // Preference simply won't be remembered.
    }
}

/* ---------- Skins ---------- */
const skinButtons = [...document.querySelectorAll("[data-set-skin]")];

function setSkin(skin) {
    root.dataset.skin = skin;
    for (const button of skinButtons) {
        button.setAttribute("aria-pressed", String(button.dataset.setSkin === skin));
    }
}

const savedSkin = load("skin");
setSkin(skinButtons.some((b) => b.dataset.setSkin === savedSkin) ? savedSkin : "midnight");

for (const button of skinButtons) {
    button.addEventListener("click", () => {
        setSkin(button.dataset.setSkin);
        save("skin", button.dataset.setSkin);
    });
}

/* ---------- Home page widgets (missing on other pages) ---------- */
const counter = document.getElementById("counter");

if (counter) {
    const visits = (Number.parseInt(load("visits"), 10) || 0) + 1;
    save("visits", String(visits));
    counter.textContent = String(visits).padStart(6, "0");
}

const clock = document.getElementById("clock");

if (clock) {
    const tick = () => {
        const now = new Date();
        clock.textContent = `${now.toLocaleDateString()} ${now.toLocaleTimeString()}`;
    };
    tick();
    setInterval(tick, 1000);
}

const ticker = document.querySelector(".ticker");

if (ticker) {
    const toggle = document.getElementById("ticker-toggle");
    toggle.hidden = false;
    toggle.addEventListener("click", () => {
        const paused = ticker.classList.toggle("paused");
        toggle.textContent = paused ? ">" : "||";
        toggle.setAttribute("aria-label", paused ? "Play ticker" : "Pause ticker");
    });
}

/* ---------- Cursor sparkles ---------- */
const sparkles = document.getElementById("sparkles");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let lastSparkle = 0;

sparkles.checked = load("sparkles") !== "off";
sparkles.addEventListener("change", () => save("sparkles", sparkles.checked ? "on" : "off"));

document.addEventListener("pointermove", (event) => {
    if (!sparkles.checked || reducedMotion.matches || event.pointerType !== "mouse") return;
    if (event.timeStamp - lastSparkle < 50) return;
    lastSparkle = event.timeStamp;

    const star = document.createElement("span");
    star.className = "sparkle";
    star.setAttribute("aria-hidden", "true");
    star.textContent = Math.random() < 0.5 ? "+" : "*";
    star.style.left = `${event.clientX + Math.random() * 14}px`;
    star.style.top = `${event.clientY + Math.random() * 14}px`;
    document.body.append(star);
    setTimeout(() => star.remove(), 700);
});
