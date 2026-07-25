const body = document.body;
const logoTrigger = document.querySelector('.master-logo');
const canvas = document.getElementById('graffiti-wall');
const ctx = canvas.getContext('2d');
const comicSpread = document.querySelector('.comic-spread');
const btnSave = document.getElementById('btn-save');
const btnErase = document.getElementById('btn-erase');
const swatches = document.querySelectorAll('.swatch');

// Default starting color (Miles Red)
let currentSprayColor = '#ff003c';

// 1. Sizing the canvas correctly
function resizeCanvas() {
    canvas.width = comicSpread.offsetWidth;
    canvas.height = comicSpread.offsetHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas(); // Set initial size

// 2. Dynamic SVG Cursor Logic (For Desktop)
function updateCursor(color) {
    const safeColor = color.replace('#', '%23');
    const cursorSVG = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="${safeColor}" stroke="%23ffffff" stroke-width="2"><path d="M7 8h10v12a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2V8z"/><path d="M12 8V4"/><path d="M10 4h4"/><circle cx="12" cy="2" r="1"/></svg>`;
    canvas.style.cursor = `url('${cursorSVG}') 12 2, crosshair`;
}

// 3. Handle Color Palette Selection
swatches.forEach(swatch => {
    swatch.addEventListener('click', (e) => {
        swatches.forEach(s => s.classList.remove('active'));
        e.target.classList.add('active');
        
        currentSprayColor = e.target.getAttribute('data-color');
        updateCursor(currentSprayColor);
    });
});

// 4. Enter Graffiti Mode
logoTrigger.addEventListener('click', () => {
    body.classList.add('is-drawing');
    resizeCanvas(); 
    updateCursor(currentSprayColor); 
});

// 5. Spray Paint Mechanics (UPDATED FOR MOBILE/TOUCH)
let isDrawing = false;

// Helper function to get coordinates for BOTH mouse and touch
function getCoordinates(e) {
    if (e.touches && e.touches.length > 0) {
        return {
            clientX: e.touches[0].clientX,
            clientY: e.touches[0].clientY
        };
    }
    return {
        clientX: e.clientX,
        clientY: e.clientY
    };
}

function startPosition(e) {
    isDrawing = true;
    spray(e);
}

function endPosition() {
    isDrawing = false;
}

function spray(e) {
    if (!isDrawing) return;

    // Get exact coordinates relative to the canvas
    const coords = getCoordinates(e);
    const rect = canvas.getBoundingClientRect();
    const x = coords.clientX - rect.left;
    const y = coords.clientY - rect.top;

    const density = 45; 
    const radius = 18;  
    
    ctx.fillStyle = currentSprayColor;

    for (let i = 0; i < density; i++) {
        const angle = Math.random() * Math.PI * 2;
        const r = Math.random() * radius;
        const offsetX = Math.cos(angle) * r;
        const offsetY = Math.sin(angle) * r;
        
        ctx.fillRect(x + offsetX, y + offsetY, 1.5, 1.5);
    }
}

// MOUSE Event Listeners (Desktop)
canvas.addEventListener('mousedown', startPosition);
canvas.addEventListener('mouseup', endPosition);
canvas.addEventListener('mousemove', spray);
canvas.addEventListener('mouseleave', endPosition);

// TOUCH Event Listeners (Mobile & Tablets)
canvas.addEventListener('touchstart', (e) => {
    if(e.cancelable) e.preventDefault(); // Stop screen from zooming/scrolling on tap
    startPosition(e);
}, { passive: false });

canvas.addEventListener('touchmove', (e) => {
    if(isDrawing && e.cancelable) e.preventDefault(); // Stop screen from scrolling while dragging finger
    spray(e);
}, { passive: false });

canvas.addEventListener('touchend', endPosition);
canvas.addEventListener('touchcancel', endPosition);

// 6. UI Controls (SAVE and ERASE)
btnSave.addEventListener('click', () => {
    body.classList.remove('is-drawing');
});

btnErase.addEventListener('click', () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    body.classList.remove('is-drawing');
});
