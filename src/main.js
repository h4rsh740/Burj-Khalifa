import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const canvas = document.getElementById('sequence-canvas');
const context = canvas.getContext('2d');

// Configuration
const CONFIG = {
    frameCount: 131, // 0 to 130
    imagePrefix: '/sequence_optimized/Feb_10__1848_13s_202602101916_owox9_',
    imageSuffix: '.jpg',
    scrollHeight: 5000 // Total scroll distance in px (adjust for speed)
};

// Button Handler
document.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
        const target = document.querySelector('#static-content');
        if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
});

const images = [];
const sequence = { frame: 0 };

// --- Resize Handler ---
// Mimic 'background-size: cover' for canvas
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    render(); // Re-render current frame
}
window.addEventListener('resize', resizeCanvas);


// --- Render Function ---
function render() {
    const frameIndex = Math.round(sequence.frame);
    const img = images[frameIndex];
    if (!img) return;

    // Clear
    context.clearRect(0, 0, canvas.width, canvas.height);

    // Calculate Aspect Ratio to Cover
    const canvasRatio = canvas.width / canvas.height;
    const imgRatio = img.width / img.height;

    let drawWidth, drawHeight, offsetX, offsetY;

    if (canvasRatio > imgRatio) {
        // Canvas is wider than image -> fit width
        drawWidth = canvas.width;
        drawHeight = canvas.width / imgRatio;
        offsetX = 0;
        offsetY = (canvas.height - drawHeight) / 2;
    } else {
        // Canvas is taller than image -> fit height
        drawHeight = canvas.height;
        drawWidth = canvas.height * imgRatio;
        offsetX = (canvas.width - drawWidth) / 2;
        offsetY = 0;
    }

    context.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
}


// --- Preloader ---
const loader = document.getElementById('loader');
const progressFill = document.getElementById('progress-fill');
const loadingText = document.getElementById('loading-text');

let loadedCount = 0;
let isStarted = false;
const START_THRESHOLD = 25; // Start after 25 frames

function preloadImages() {
    for (let i = 0; i < CONFIG.frameCount; i++) {
        const img = new Image();
        // Format: 000, 001, ... 130
        const frameIndex = i.toString().padStart(3, '0');
        img.src = `${CONFIG.imagePrefix}${frameIndex}${CONFIG.imageSuffix}`;

        img.onload = () => {
            loadedCount++;
            const progress = Math.round((loadedCount / CONFIG.frameCount) * 100);

            // Update UI only if still visible
            if (!isStarted) {
                progressFill.style.width = `${(loadedCount / START_THRESHOLD) * 100}%`;
                loadingText.innerText = `Loading Assets... ${Math.round((loadedCount / START_THRESHOLD) * 100)}%`;
            }

            // Start Early
            if (loadedCount >= START_THRESHOLD && !isStarted) {
                isStarted = true;
                loadingText.innerText = "Ready!";
                initAnimation();
            }
        };

        img.onerror = () => {
            console.warn(`Failed to load frame ${i}`);
            loadedCount++;
        };

        images.push(img);
    }
}

// --- Animation Initialization ---
function initAnimation() {
    // Hide Loader
    gsap.to(loader, {
        opacity: 0,
        duration: 1,
        onComplete: () => loader.remove()
    });

    // Initial Render
    resizeCanvas(); // Set initial size
    render();

    // ScrollTrigger for Sequence

    // Auto-calculate scroll height based on spacer
    // We don't need to manually set body height anymore if we have the spacer
    // document.body.style.height = `${CONFIG.scrollHeight}px`; 

    // Pin the canvas while scrolling through the spacer
    ScrollTrigger.create({
        trigger: "#main-header",
        start: "top top",
        endTrigger: "#animation-spacer", // Pin until the spacer ends
        end: "bottom bottom",
        pin: "#canvas-container",
        pinSpacing: false,
    });

    // Animate the Frame Index over the spacer distance
    gsap.to(sequence, {
        frame: CONFIG.frameCount - 1,
        snap: "frame",
        ease: "none",
        scrollTrigger: {
            trigger: "#scroll-content", // Start animating when content starts
            start: "top top",
            endTrigger: "#animation-spacer", // End when spacer ends
            end: "bottom bottom",
            scrub: 0.5
        },
        onUpdate: render
    });

    // Animate Text Sections
    // Fade them in when they enter viewport
    const sections = document.querySelectorAll('.scroll-section');
    sections.forEach((section) => {
        gsap.fromTo(section,
            { opacity: 0, y: 50 },
            {
                opacity: 1,
                y: 0,
                duration: 1,
                scrollTrigger: {
                    trigger: section,
                    start: "top 80%",
                    end: "top 30%",
                    scrub: 1,
                    toggleActions: "play reverse play reverse"
                }
            }
        );
    });
}

// Start
preloadImages();
