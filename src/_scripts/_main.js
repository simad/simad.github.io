import './alpine'
import { createFlingDropFrames, getFlingTrigger } from './fling.js'
import { themeToggleLabel } from './theme.js'

const themeToggle = document.querySelector('#dark-mode-toggle');

function activateDarkMode() {
    document.querySelector('html').classList.add('dark')
    document.querySelector('#auto-toggle').classList.add("opacity-0");
    document.querySelector('#auto-toggle').classList.remove("opacity-100");
    document.querySelector('#sun-toggle').classList.add("opacity-0");
    document.querySelector('#sun-toggle').classList.remove("opacity-100");
    document.querySelector('#moon-toggle').classList.add("opacity-100");
    document.querySelector('#moon-toggle').classList.remove("opacity-0");
    themeToggle.setAttribute('aria-label', themeToggleLabel('dark'));
    localStorage.setItem("theme", "dark");
}

function activateAutoMode() {
    const sunToggle = document.querySelector('#sun-toggle');
    const moonToggle = document.querySelector('#moon-toggle');
    const autoToggle = document.querySelector('#auto-toggle');
    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    if (isDark) document.querySelector('html').classList.add('dark')
    else document.querySelector('html').classList.remove('dark')
    autoToggle.classList.add('opacity-100');
    autoToggle.classList.remove('opacity-0');
    sunToggle.classList.add("opacity-0");
    sunToggle.classList.remove("opacity-100");
    moonToggle.classList.add("opacity-0");
    moonToggle.classList.remove("opacity-100");
    themeToggle.setAttribute('aria-label', themeToggleLabel('auto'));
    localStorage.removeItem("theme");
}

function activateLightMode() {
    document.querySelector('html').classList.remove('dark')
    document.querySelector('#auto-toggle').classList.add("opacity-0");
    document.querySelector('#auto-toggle').classList.remove("opacity-100");
    document.querySelector('#sun-toggle').classList.add("opacity-100");
    document.querySelector('#sun-toggle').classList.remove("opacity-0");
    document.querySelector('#moon-toggle').classList.add("opacity-0");
    document.querySelector('#moon-toggle').classList.remove("opacity-100");
    themeToggle.setAttribute('aria-label', themeToggleLabel('light'));
    localStorage.setItem("theme", "light");
}

function checkUserPreferences() {
    const hasChosen = localStorage.getItem("theme");
    if (hasChosen) {
        if (hasChosen === "dark") activateDarkMode()
        else activateLightMode()
        return
    }
    activateAutoMode()
}
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
    checkUserPreferences()
});

checkUserPreferences()

themeToggle.addEventListener('click', function() {
    const hasChosen = localStorage.getItem("theme");
    if (hasChosen === "dark") activateLightMode();
    else if (hasChosen === "light") activateAutoMode();
    else activateDarkMode()
});

// Hovering deliberately (or tapping on a touch device) flings a sticker off the map.
// A short intent delay prevents a quick pointer pass from clearing the page.
const flingArmedAt = performance.now() + 1500;
const hoverIntentDelay = 140;
const hoverCapable = window.matchMedia('(hover: hover) and (pointer: fine)');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const stickers = [...document.querySelectorAll('.boxes')];
let fallen = 0;

function fling(box) {
    if (
        box.classList.contains('flung')
        || reducedMotion.matches
    ) return;

    const rect = box.getBoundingClientRect();
    const frames = createFlingDropFrames(
        rect,
        { width: window.innerWidth, height: window.innerHeight },
    );

    const flyer = box.cloneNode(true);
    box.classList.add('flung');
    box.style.visibility = 'hidden';
    flyer.setAttribute('aria-hidden', 'true');
    Object.assign(flyer.style, {
        animation: 'none',
        left: `${rect.left}px`,
        margin: 0,
        pointerEvents: 'none',
        position: 'fixed',
        top: `${rect.top}px`,
        width: `${rect.width}px`,
        willChange: 'translate, rotate, opacity',
        zIndex: 20,
    });
    document.body.appendChild(flyer);

    const flight = flyer.animate(frames, {
        duration: 700,
        easing: 'cubic-bezier(.25, .1, .45, 1)',
        fill: 'forwards',
    });

    flight.addEventListener('finish', () => {
        flyer.remove();

        if (++fallen === stickers.length) {
            const container = box.parentElement;
            container.style.position = 'relative';
            const okThen = document.createElement('p');
            okThen.className = 'ok-then';
            okThen.textContent = 'ok then. Nothing to see here.';
            container.appendChild(okThen);
        }
    });
}

stickers.forEach(box => {
    let hoverTimer;

    box.addEventListener('pointerenter', event => {
        const trigger = getFlingTrigger(event.pointerType, hoverCapable.matches);
        if (trigger !== 'hover' || performance.now() < flingArmedAt) return;
        hoverTimer = window.setTimeout(() => fling(box), hoverIntentDelay);
    });
    box.addEventListener('pointerleave', () => {
        window.clearTimeout(hoverTimer);
    });
    box.addEventListener('pointerup', event => {
        const trigger = getFlingTrigger(event.pointerType, hoverCapable.matches);
        if (trigger === 'tap') fling(box);
    });
});
