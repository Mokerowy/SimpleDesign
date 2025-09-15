// const unsplashAccessKey = 'FvC9oXeIug8MEc-L2ZqTAvUJlhbq8jivNz2QyXfb3Xo';

document.addEventListener("DOMContentLoaded", () => {
    // === CZĘŚĆ 1: DEFINICJA SUBTELNYCH PALET I KOLORÓW ===
    let SUBTLE_PREDEFINED_COLORS = {};

    function generateSubtlePalette(color) {
        const hsl = rgbToHsl(color.r, color.g, color.b);
        const hue = hsl.h;
        const saturation = hsl.s * 100;
        const lightness = hsl.l * 100;

        const palette = {
            '--brand-color': `hsl(${hue}, ${saturation}%, ${lightness}%)`,
            '--background-color': `hsl(${hue}, ${Math.min(saturation, 20)}%, 97%)`,
            '--border-color': `hsl(${hue}, ${Math.min(saturation, 15)}%, 94%)`,
            '--text-color': `hsl(${hue}, ${Math.min(saturation, 10)}%, 25%)`,
            '--subtle-text-color': `hsl(${hue}, ${Math.min(saturation, 5)}%, 50%)`,
        };
        return palette;
    }

    function applyPalette(palette) {
        const root = document.documentElement;
        for (const [key, value] of Object.entries(palette)) {
            root.style.setProperty(key, value);
        }
    }

  

    function fallbackToPicsum() {
        const imagePlaceholder = document.getElementById('random-image-placeholder');
        const heroSection = document.getElementById('hero-section');
        if (imagePlaceholder) imagePlaceholder.src = 'https://picsum.photos/400/500';
        if (heroSection) heroSection.style.backgroundImage = `url(https://picsum.photos/1600/900)`;
    }

    // === CZĘŚĆ 3: NASŁUCHIWANIE NA KLIKNIĘCIA Z ANIMACJĄ ===
    const checkboxes = document.querySelectorAll('.colorType');

    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', (event) => {
            if (event.target.checked) {
                checkboxes.forEach(cb => {
                    if (cb !== event.target) {
                        cb.checked = false;
                    }
                });

                const selectedColorKey = event.target.id;
                const targetColorHsl = SUBTLE_PREDEFINED_COLORS[selectedColorKey];
                const targetColorRgb = hslToRgb(targetColorHsl);
                
                animateColorChange(targetColorRgb);
            }
        });
    });

    // === NOWA FUNKCJA: MIESZANIE I ANIMACJA KOLORÓW ===
    let animationFrameId = null;

    function animateColorChange(targetColorRgb) {
        if (animationFrameId) {
            cancelAnimationFrame(animationFrameId);
        }

        const root = document.documentElement;
        const style = getComputedStyle(root);
        const currentColorHsl = style.getPropertyValue('--brand-color');
        const currentColorRgb = hslToRgb(currentColorHsl);

        const duration = 1500;
        const startTime = performance.now();

        function step(timestamp) {
            const elapsed = timestamp - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            const mixedColor = {
                r: Math.round(currentColorRgb.r + (targetColorRgb.r - currentColorRgb.r) * progress),
                g: Math.round(currentColorRgb.g + (targetColorRgb.g - currentColorRgb.g) * progress),
                b: Math.round(currentColorRgb.b + (targetColorRgb.b - currentColorRgb.b) * progress)
            };
            
            const newPalette = generateSubtlePalette(mixedColor);
            applyPalette(newPalette);

            if (progress < 1) {
                animationFrameId = requestAnimationFrame(step);
            } else {
                fetchAndSetImagesByColor(newPalette['--brand-color']);
            }
        }
        
        animationFrameId = requestAnimationFrame(step);
    }
    
    // === INICJALIZACJA: USTAW DOMYŚLNĄ PALETĘ I LOSOWE KOLORY CHECKBOXÓW ===
    function initializeColors() {
        const colorOptions = document.querySelectorAll('.color-label');
        const usedHues = new Set(); // Używamy Set, aby przechowywać unikalne odcienie

        colorOptions.forEach((label, index) => {
            let randomHue;
            do {
                randomHue = Math.floor(Math.random() * 360);
            } while (usedHues.has(randomHue)); // Powtarzaj, dopóki nie znajdziesz unikalnego odcienia

            usedHues.add(randomHue);
            
            const randomHsl = `hsl(${randomHue}, 50%, 65%)`;
            const checkboxId = `color${index + 1}`;
            
            // Przypisz wylosowany kolor do globalnej zmiennej
            SUBTLE_PREDEFINED_COLORS[checkboxId] = randomHsl;
            
            // Zaktualizuj styl tła dla etykiety
            label.style.backgroundColor = randomHsl;

            // Upewnij się, że atrybut for jest poprawny
            label.setAttribute('for', checkboxId);

            // Upewnij się, że ID checkboxa jest poprawny
            const checkbox = document.getElementById(checkboxId);
            if (checkbox) {
                checkbox.setAttribute('id', checkboxId);
            }
        });

        const initialHue = parseInt(SUBTLE_PREDEFINED_COLORS['color1'].match(/\d+/)[0]);
        const initialColorRgb = hslToRgb(`hsl(${initialHue}, 50%, 65%)`);
        const initialPalette = generateSubtlePalette(initialColorRgb);
        applyPalette(initialPalette);
      
    }

    initializeColors();


    // === FUNKCJE POMOCNICZE: Konwersja kolorów ===
    function hslToRgb(hsl) {
        let sep = hsl.indexOf(",") > -1 ? "," : " ";
        hsl = hsl.substr(4).split(")")[0].split(sep);
        let h = parseInt(hsl[0]), s = parseInt(hsl[1].substr(0, hsl[1].length - 1)) / 100, l = parseInt(hsl[2].substr(0, hsl[2].length - 1)) / 100;
        let c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2, r = 0, g = 0, b = 0;
        if (0 <= h && h < 60) { r = c; g = x; b = 0; } else if (60 <= h && h < 120) { r = x; g = c; b = 0; } else if (120 <= h && h < 180) { r = 0; g = c; b = x; } else if (180 <= h && h < 240) { r = 0; g = x; b = c; } else if (240 <= h && h < 300) { r = x; g = 0; b = c; } else if (300 <= h && h < 360) { r = c; g = 0; b = x; }
        return {
            r: Math.round((r + m) * 255),
            g: Math.round((g + m) * 255),
            b: Math.round((b + m) * 255)
        };
    }

    function rgbToHsl(r, g, b) {
        r /= 255, g /= 255, b /= 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        let h, s, l = (max + min) / 2;

        if (max === min) {
            h = s = 0;
        } else {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                case g: h = (b - r) / d + 2; break;
                case b: h = (r - g) / d + 4; break;
            }
            h /= 6;
        }

        return {
            h: h * 360,
            s: s,
            l: l
        };
    }

    function hslToHex(hsl) {
        const rgb = hslToRgb(hsl);
        let r = rgb.r.toString(16), g = rgb.g.toString(16), b = rgb.b.toString(16);
        if (r.length === 1) r = "0" + r;
        if (g.length === 1) g = "0" + g;
        if (b.length === 1) b = "0" + b;
        return "#" + r + g + b;
    }
});