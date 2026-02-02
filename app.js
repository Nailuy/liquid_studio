/**
 * Liquid Studio - Brand & Meme Creator
 * Main Application Logic - Fixed Version
 */

// ============================================
// ASSET MANIFEST - Update these paths as needed
// ============================================
const ASSET_MANIFEST = {
    mascots: [
        { name: 'Resting', file: './Assets/Mascots/resting.png' },
        { name: 'Running', file: './Assets/Mascots/running.png' },
        { name: 'Sitting', file: './Assets/Mascots/sitting.png' },
        { name: 'Walking', file: './Assets/Mascots/walking.png' },
        { name: 'Waving', file: './Assets/Mascots/waving.png' }
    ],
    logos: [
        { name: 'Favicon 1', file: './Assets/Logos/Favicon1-4K.png' },
        { name: 'Favicon 2', file: './Assets/Logos/Favicon2-4K.png' },
        { name: 'Full Logo Dark', file: './Assets/Logos/Full-Logo-Offblack-4K.png' },
        { name: 'Full Logo Light', file: './Assets/Logos/Full-Logo-Offwhite-4K.png' },
        { name: 'Icon Dark', file: './Assets/Logos/Icon-Offblack-4K.png' },
        { name: 'Icon Light', file: './Assets/Logos/Icon-Offwhite-4K.png' }
    ],
    textures: [
        { name: 'Noise 1', file: './Assets/Textures/8165424.png' },
        { name: 'Noise 2', file: './Assets/Textures/81654241.png' }
    ]
};

// Canvas format presets - Working dimensions
const CANVAS_FORMATS = {
    '16:9': { width: 1920, height: 1080 },
    '1:1': { width: 1080, height: 1080 },
    '3:4': { width: 810, height: 1080 }
};

// 25 Gradient presets for backgrounds
const GRADIENT_PRESETS = [
    // Dark & Moody
    { name: 'Midnight', colors: ['#0f0c29', '#302b63', '#24243e'] },
    { name: 'Purple Haze', colors: ['#200122', '#6f0000'] },
    { name: 'Liquid', colors: ['#050505', '#7B61FF'] },
    { name: 'Mint Night', colors: ['#050505', '#00FF94'] },
    { name: 'Ocean Deep', colors: ['#0F2027', '#203A43', '#2C5364'] },
    { name: 'Charcoal', colors: ['#141E30', '#243B55'] },
    { name: 'Deep Space', colors: ['#000000', '#434343'] },
    { name: 'Obsidian', colors: ['#0a0a0a', '#1a1a2e', '#16213e'] },

    // Neon & Vibrant
    { name: 'Neon Purple', colors: ['#12062e', '#4a00e0', '#8e2de2'] },
    { name: 'Cyber Mint', colors: ['#0a2e1f', '#00bf8f', '#00FF94'] },
    { name: 'Electric Blue', colors: ['#0c1b33', '#1e3c72', '#2a5298'] },
    { name: 'Hot Pink', colors: ['#1f0014', '#c31432', '#ff0844'] },
    { name: 'Toxic Green', colors: ['#0a1a0a', '#134e5e', '#71b280'] },

    // Sunset & Warm
    { name: 'Sunset', colors: ['#1a0a0a', '#c94b4b', '#ff8c00'] },
    { name: 'Ember', colors: ['#0f0a05', '#e44d26', '#f7b733'] },
    { name: 'Twilight', colors: ['#0f0c29', '#232526', '#414345'] },
    { name: 'Volcanic', colors: ['#1a0000', '#330000', '#660000'] },

    // Cool Blues
    { name: 'Arctic', colors: ['#0a1628', '#1e3a5f', '#3a7bd5'] },
    { name: 'Sapphire', colors: ['#070b34', '#141e30', '#3498db'] },
    { name: 'Glacier', colors: ['#0a1a2e', '#283e51', '#4b79a1'] },

    // Mixed & Special
    { name: 'Aurora', colors: ['#0a0a0a', '#7B61FF', '#00FF94'] },
    { name: 'Galaxy', colors: ['#0f0f23', '#3d1a78', '#8B5CF6', '#F472B6'] },
    { name: 'Nebula', colors: ['#0a0014', '#4c1d95', '#be185d'] },
    { name: 'Matrix', colors: ['#000000', '#003300', '#00FF00'] },
    { name: 'Void', colors: ['#000000', '#0a0a0a', '#111111'] }
];

// ============================================
// GLOBAL STATE
// ============================================
let canvas;
let currentFormat = '16:9';
let undoStack = [];
let redoStack = [];
let isUpdatingFromProps = false;
let originalScales = new Map(); // Store original scales for proper format switching

// ============================================
// THEME MANAGEMENT
// ============================================
function initTheme() {
    // Check for saved theme preference or system preference
    const savedTheme = localStorage.getItem('liquid-studio-theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
        document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }

    // Theme toggle button event
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }

    // Listen for system theme changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        if (!localStorage.getItem('liquid-studio-theme')) {
            if (e.matches) {
                document.documentElement.classList.add('dark');
            } else {
                document.documentElement.classList.remove('dark');
            }
        }
    });
}

function toggleTheme() {
    const html = document.documentElement;
    const isDark = html.classList.contains('dark');

    if (isDark) {
        html.classList.remove('dark');
        localStorage.setItem('liquid-studio-theme', 'light');
    } else {
        html.classList.add('dark');
        localStorage.setItem('liquid-studio-theme', 'dark');
    }

    // Animate the toggle with GSAP
    gsap.to('.theme-toggle', {
        scale: 0.9,
        duration: 0.1,
        yoyo: true,
        repeat: 1,
        ease: 'power2.inOut'
    });
}

// ============================================
// INITIALIZATION
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    // Initialize theme
    initTheme();

    initCanvas();
    loadAssets();
    loadGradientPresets();
    // Load saved state (Disabled for debugging)
    // loadState();
    bindEvents();

    // Entrance animations with GSAP
    gsap.from('.sidebar-tab', {
        duration: 0.5,
        opacity: 0,
        y: -20,
        stagger: 0.1,
        ease: 'power2.out'
    });

    gsap.from('#canvas-wrapper', {
        duration: 0.8,
        opacity: 0,
        scale: 0.9,
        ease: 'power2.out',
        delay: 0.3
    });

    gsap.from('#properties-panel', {
        duration: 0.5,
        opacity: 0,
        x: 50,
        ease: 'power2.out',
        delay: 0.5
    });

    // Initial state save
    setTimeout(() => saveState(), 100);
});

function initCanvas() {
    const format = CANVAS_FORMATS[currentFormat];
    const wrapper = document.getElementById('canvas-wrapper');
    const container = document.getElementById('canvas-container');

    // Calculate scale to fit
    const maxWidth = container.clientWidth - 48;
    const maxHeight = container.clientHeight - 48;
    const scale = Math.min(maxWidth / format.width, maxHeight / format.height, 0.8);

    const displayWidth = Math.floor(format.width * scale);
    const displayHeight = Math.floor(format.height * scale);

    // Set wrapper size
    wrapper.style.width = displayWidth + 'px';
    wrapper.style.height = displayHeight + 'px';

    // Create canvas with DISPLAY dimensions for clear preview
    canvas = new fabric.Canvas('main-canvas', {
        width: displayWidth,
        height: displayHeight,
        preserveObjectStacking: true,
        selection: true, // Re-enable selection to test if this was the culprit
        renderOnAddRemove: true,
        enableRetinaScaling: true
    });

    // Set background color explicitly and render
    canvas.backgroundColor = '#ffffff';
    canvas.overlayImage = null; // Ensure no overlay
    canvas.backgroundImage = null; // Ensure no background image (only color)
    canvas.renderAll();

    // Initialize Fabric
    fabric.Object.prototype.transparentCorners = false;
    fabric.Object.prototype.cornerColor = '#7B61FF';
    fabric.Object.prototype.cornerStyle = 'circle';
    fabric.Object.prototype.borderColor = '#7B61FF';
    fabric.Object.prototype.cornerSize = 10;
    fabric.Object.prototype.padding = 10;
    // Disable object caching to fix potential rendering artifacts
    fabric.Object.prototype.objectCaching = false;

    // Store the actual format dimensions for export
    canvas.formatWidth = format.width;
    canvas.formatHeight = format.height;
    canvas.displayScale = scale;

    // Canvas event listeners
    canvas.on('selection:created', updatePropertiesPanel);
    canvas.on('selection:updated', updatePropertiesPanel);
    canvas.on('selection:cleared', () => showPropertiesPanel('none'));
    canvas.on('object:modified', saveState);

    // Enable text editing on double-click
    canvas.on('mouse:dblclick', (e) => {
        if (e.target && e.target.type === 'i-text') {
            canvas.setActiveObject(e.target);
            e.target.enterEditing();
        }
    });

    // Rotation with snapping and indicator
    canvas.on('object:rotating', handleObjectRotation);
    canvas.on('object:modified', hideRotationIndicator);

    // Smart alignment guides
    canvas.on('object:moving', handleObjectMoving);
    canvas.on('object:modified', hideAlignmentGuides);
    canvas.on('mouse:up', hideAlignmentGuides);
}

function resizeCanvas() {
    if (!canvas) return;

    const format = CANVAS_FORMATS[currentFormat];
    const wrapper = document.getElementById('canvas-wrapper');
    const container = document.getElementById('canvas-container');

    // Calculate scale to fit
    const maxWidth = container.clientWidth - 48;
    const maxHeight = container.clientHeight - 48;
    const scale = Math.min(maxWidth / format.width, maxHeight / format.height, 0.8);

    const displayWidth = Math.floor(format.width * scale);
    const displayHeight = Math.floor(format.height * scale);

    // Animate wrapper resize
    gsap.to(wrapper, {
        width: displayWidth,
        height: displayHeight,
        duration: 0.3,
        ease: 'power2.out'
    });

    // Update canvas to display dimensions
    canvas.setWidth(displayWidth);
    canvas.setHeight(displayHeight);
    canvas.displayScale = scale;
    canvas.renderAll();
}

// ============================================
// ROTATION SNAPPING & INDICATOR
// ============================================
const SNAP_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315, 360];
const SNAP_THRESHOLD = 5; // degrees

function handleObjectRotation(e) {
    const obj = e.target;
    let angle = obj.angle % 360;
    if (angle < 0) angle += 360;

    // Check for snapping
    let snapped = false;
    for (const snapAngle of SNAP_ANGLES) {
        if (Math.abs(angle - snapAngle) < SNAP_THRESHOLD) {
            obj.set('angle', snapAngle === 360 ? 0 : snapAngle);
            snapped = true;
            break;
        }
    }

    // Update rotation indicator
    showRotationIndicator(obj, snapped);
}

function showRotationIndicator(obj, snapped) {
    const indicator = document.getElementById('rotation-indicator');
    const valueSpan = document.getElementById('rotation-value');
    if (!indicator || !valueSpan) return;

    // Get object's center position
    const objCenter = obj.getCenterPoint();
    const wrapper = document.getElementById('canvas-wrapper');
    const wrapperRect = wrapper.getBoundingClientRect();
    const canvasEl = canvas.getElement();
    const canvasRect = canvasEl.getBoundingClientRect();

    // Calculate position relative to wrapper
    const x = objCenter.x;
    const y = objCenter.y - (obj.getScaledHeight() / 2) - 30;

    // Update indicator
    let displayAngle = Math.round(obj.angle) % 360;
    if (displayAngle < 0) displayAngle += 360;
    valueSpan.textContent = `${displayAngle}°`;

    indicator.style.left = `${x}px`;
    indicator.style.top = `${y}px`;
    indicator.classList.remove('hidden');

    if (snapped) {
        indicator.classList.add('snapped');
    } else {
        indicator.classList.remove('snapped');
    }
}

function hideRotationIndicator() {
    const indicator = document.getElementById('rotation-indicator');
    if (indicator) {
        indicator.classList.add('hidden');
        indicator.classList.remove('snapped');
    }
}

// ============================================
// SMART ALIGNMENT GUIDES
// ============================================
const ALIGN_THRESHOLD = 8; // pixels

function handleObjectMoving(e) {
    const movingObj = e.target;
    const movingCenter = movingObj.getCenterPoint();
    const movingBounds = movingObj.getBoundingRect();

    // Get all other objects
    const allObjects = canvas.getObjects().filter(o => o !== movingObj);

    // Canvas center
    const canvasCenterX = canvas.width / 2;
    const canvasCenterY = canvas.height / 2;

    // Guide lines elements
    const guideH = document.getElementById('guide-line-h');
    const guideV = document.getElementById('guide-line-v');
    const guideCenterH = document.getElementById('guide-line-center-h');
    const guideCenterV = document.getElementById('guide-line-center-v');

    let showH = false, showV = false, showCH = false, showCV = false;
    let snapX = null, snapY = null;

    // Check canvas center alignment
    if (Math.abs(movingCenter.x - canvasCenterX) < ALIGN_THRESHOLD) {
        showCV = true;
        snapX = canvasCenterX;
        if (guideCenterV) {
            guideCenterV.style.left = `${canvasCenterX}px`;
            guideCenterV.classList.remove('hidden');
        }
    }

    if (Math.abs(movingCenter.y - canvasCenterY) < ALIGN_THRESHOLD) {
        showCH = true;
        snapY = canvasCenterY;
        if (guideCenterH) {
            guideCenterH.style.top = `${canvasCenterY}px`;
            guideCenterH.classList.remove('hidden');
        }
    }

    // Check alignment with other objects
    for (const obj of allObjects) {
        const objCenter = obj.getCenterPoint();
        const objBounds = obj.getBoundingRect();

        // Vertical center alignment
        if (!showV && Math.abs(movingCenter.x - objCenter.x) < ALIGN_THRESHOLD) {
            showV = true;
            snapX = objCenter.x;
            if (guideV) {
                guideV.style.left = `${objCenter.x}px`;
                guideV.classList.remove('hidden');
            }
        }

        // Horizontal center alignment
        if (!showH && Math.abs(movingCenter.y - objCenter.y) < ALIGN_THRESHOLD) {
            showH = true;
            snapY = objCenter.y;
            if (guideH) {
                guideH.style.top = `${objCenter.y}px`;
                guideH.classList.remove('hidden');
            }
        }

        // Edge alignments - left edges
        if (!showV && Math.abs(movingBounds.left - objBounds.left) < ALIGN_THRESHOLD) {
            showV = true;
            if (guideV) {
                guideV.style.left = `${objBounds.left}px`;
                guideV.classList.remove('hidden');
            }
        }

        // Edge alignments - right edges
        if (!showV && Math.abs((movingBounds.left + movingBounds.width) - (objBounds.left + objBounds.width)) < ALIGN_THRESHOLD) {
            showV = true;
            if (guideV) {
                guideV.style.left = `${objBounds.left + objBounds.width}px`;
                guideV.classList.remove('hidden');
            }
        }

        // Edge alignments - top edges
        if (!showH && Math.abs(movingBounds.top - objBounds.top) < ALIGN_THRESHOLD) {
            showH = true;
            if (guideH) {
                guideH.style.top = `${objBounds.top}px`;
                guideH.classList.remove('hidden');
            }
        }

        // Edge alignments - bottom edges
        if (!showH && Math.abs((movingBounds.top + movingBounds.height) - (objBounds.top + objBounds.height)) < ALIGN_THRESHOLD) {
            showH = true;
            if (guideH) {
                guideH.style.top = `${objBounds.top + objBounds.height}px`;
                guideH.classList.remove('hidden');
            }
        }
    }

    // Apply snapping
    if (snapX !== null) {
        movingObj.set('left', snapX - (movingObj.width * movingObj.scaleX / 2) + movingObj.width * movingObj.scaleX / 2);
    }
    if (snapY !== null) {
        movingObj.set('top', snapY - (movingObj.height * movingObj.scaleY / 2) + movingObj.height * movingObj.scaleY / 2);
    }

    // Hide guides that aren't being used
    if (!showH && guideH) guideH.classList.add('hidden');
    if (!showV && guideV) guideV.classList.add('hidden');
    if (!showCH && guideCenterH) guideCenterH.classList.add('hidden');
    if (!showCV && guideCenterV) guideCenterV.classList.add('hidden');
}

function hideAlignmentGuides() {
    const guides = ['guide-line-h', 'guide-line-v', 'guide-line-center-h', 'guide-line-center-v'];
    guides.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.classList.add('hidden');
    });
}

// ============================================
// ASSET LOADING
// ============================================
function loadAssets() {
    const mascotsGrid = document.getElementById('mascots-grid');
    const logosGrid = document.getElementById('logos-grid');
    const texturesGrid = document.getElementById('textures-grid');

    // Load mascots with animation delay
    ASSET_MANIFEST.mascots.forEach((mascot, i) => {
        const item = createAssetItem(mascot);
        item.style.opacity = '0';
        mascotsGrid.appendChild(item);

        gsap.to(item, {
            opacity: 1,
            duration: 0.3,
            delay: i * 0.1,
            ease: 'power2.out'
        });
    });

    // Load logos with animation delay
    ASSET_MANIFEST.logos.forEach((logo, i) => {
        const item = createAssetItem(logo);
        item.style.opacity = '0';
        logosGrid.appendChild(item);

        gsap.to(item, {
            opacity: 1,
            duration: 0.3,
            delay: 0.5 + i * 0.1,
            ease: 'power2.out'
        });
    });

    // Load textures with animation delay
    if (ASSET_MANIFEST.textures && texturesGrid) {
        ASSET_MANIFEST.textures.forEach((texture, i) => {
            const item = createTextureItem(texture);
            item.style.opacity = '0';
            texturesGrid.appendChild(item);

            gsap.to(item, {
                opacity: 1,
                duration: 0.3,
                delay: 0.8 + i * 0.1,
                ease: 'power2.out'
            });
        });
    }
}

function createAssetItem(asset) {
    const div = document.createElement('div');
    div.className = 'asset-item aspect-square rounded-xl border border-gray-200 overflow-hidden bg-white flex items-center justify-center p-2';

    const img = document.createElement('img');
    img.src = asset.file;
    img.alt = asset.name;
    img.className = 'max-w-full max-h-full object-contain';
    img.title = asset.name;
    img.draggable = false;

    // Placeholder on error
    img.onerror = () => {
        div.innerHTML = `
            <div class="text-center">
                <div class="w-8 h-8 mx-auto mb-1 rounded bg-gray-100 flex items-center justify-center">
                    <svg class="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                    </svg>
                </div>
                <span class="text-xs text-gray-500">${asset.name}</span>
            </div>
        `;
    };

    div.appendChild(img);

    // Click to add to canvas with animation feedback
    div.addEventListener('click', () => {
        gsap.to(div, {
            scale: 0.9,
            duration: 0.1,
            yoyo: true,
            repeat: 1,
            ease: 'power2.inOut'
        });
        addImageToCanvas(asset.file);
    });

    return div;
}

// Create texture item that adds as overlay
function createTextureItem(texture) {
    const div = document.createElement('div');
    div.className = 'asset-item aspect-square rounded-xl border border-gray-200 overflow-hidden bg-white flex items-center justify-center p-2 relative';

    const img = document.createElement('img');
    img.src = texture.file;
    img.alt = texture.name;
    img.className = 'max-w-full max-h-full object-cover opacity-50';
    img.title = texture.name + ' (Overlay)';
    img.draggable = false;

    // Overlay badge
    const badge = document.createElement('span');
    badge.className = 'absolute top-1 right-1 text-[8px] bg-liquid-purple/80 px-1 rounded';
    badge.textContent = 'OVR';

    img.onerror = () => {
        div.innerHTML = `<div class="text-center"><span class="text-xs text-gray-500">${texture.name}</span></div>`;
    };

    div.appendChild(img);
    div.appendChild(badge);

    // Click to add texture as overlay
    div.addEventListener('click', () => {
        gsap.to(div, {
            scale: 0.9,
            duration: 0.1,
            yoyo: true,
            repeat: 1,
            ease: 'power2.inOut'
        });
        addTextureOverlay(texture.file);
    });

    return div;
}

// Add texture as top overlay layer
function addTextureOverlay(src) {
    fabric.Image.fromURL(src, (img) => {
        if (!img) return;

        // Scale to cover full canvas
        const scaleX = canvas.width / img.width;
        const scaleY = canvas.height / img.height;
        const scale = Math.max(scaleX, scaleY);

        img.set({
            scaleX: scale,
            scaleY: scale,
            left: canvas.width / 2,
            top: canvas.height / 2,
            originX: 'center',
            originY: 'center',
            opacity: 0.3,
            selectable: true,
            evented: true
        });

        // Apply blend mode via global composite operation
        img.globalCompositeOperation = 'overlay';

        canvas.add(img);
        // Move to top
        canvas.bringToFront(img);
        canvas.setActiveObject(img);
        canvas.renderAll();

        // Animation
        gsap.from(img, {
            opacity: 0,
            duration: 0.3,
            ease: 'power2.out',
            onUpdate: () => canvas.renderAll()
        });

        saveState();
    }, { crossOrigin: 'anonymous' });
}

function loadGradientPresets() {
    const container = document.getElementById('gradient-presets');

    GRADIENT_PRESETS.forEach((preset, i) => {
        const div = document.createElement('div');
        div.className = 'gradient-preset';
        div.style.background = `linear-gradient(135deg, ${preset.colors.join(', ')})`;
        div.title = preset.name;
        div.style.opacity = '0';

        div.addEventListener('click', () => {
            gsap.to(div, {
                scale: 0.8,
                duration: 0.1,
                yoyo: true,
                repeat: 1,
                ease: 'power2.inOut'
            });
            setCanvasGradientBackground(preset.colors);
        });

        container.appendChild(div);

        gsap.to(div, {
            opacity: 1,
            duration: 0.2,
            delay: i * 0.03,
            ease: 'power2.out'
        });
    });
}

// ============================================
// CANVAS OPERATIONS
// ============================================
function addImageToCanvas(src) {
    fabric.Image.fromURL(src, (img) => {
        if (!img) {
            console.error('Failed to load image:', src);
            return;
        }

        // Scale image to fit nicely on canvas
        const maxSize = Math.min(canvas.width, canvas.height) * 0.4;
        const scale = Math.min(maxSize / img.width, maxSize / img.height);

        img.set({
            left: canvas.width / 2,
            top: canvas.height / 2,
            originX: 'center',
            originY: 'center',
            scaleX: scale,
            scaleY: scale
        });

        // Store original scale for format switching
        originalScales.set(img, { scaleX: scale, scaleY: scale });

        canvas.add(img);
        canvas.setActiveObject(img);
        canvas.renderAll();

        // Animation feedback
        gsap.from(img, {
            scaleX: scale * 0.5,
            scaleY: scale * 0.5,
            opacity: 0,
            duration: 0.4,
            ease: 'back.out(1.5)',
            onUpdate: () => canvas.renderAll()
        });
        saveState();
    }, { crossOrigin: 'anonymous' });
}

function addShape(type) {
    let shape;
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    // Size relative to canvas
    const baseSize = Math.min(canvas.width, canvas.height) * 0.15;

    switch (type) {
        case 'rect':
            shape = new fabric.Rect({
                left: centerX, top: centerY, originX: 'center', originY: 'center',
                width: baseSize * 1.5, height: baseSize,
                fill: '#7B61FF', strokeWidth: 0, stroke: '#FFFFFF', rx: 4, ry: 4
            });
            break;

        case 'square':
            shape = new fabric.Rect({
                left: centerX, top: centerY, originX: 'center', originY: 'center',
                width: baseSize, height: baseSize,
                fill: '#7B61FF', strokeWidth: 0, stroke: '#FFFFFF'
            });
            break;

        case 'roundedRect':
            shape = new fabric.Rect({
                left: centerX, top: centerY, originX: 'center', originY: 'center',
                width: baseSize * 1.5, height: baseSize,
                fill: '#00FF94', strokeWidth: 0, stroke: '#FFFFFF', rx: baseSize * 0.2, ry: baseSize * 0.2
            });
            break;

        case 'circle':
            shape = new fabric.Circle({
                left: centerX, top: centerY, originX: 'center', originY: 'center',
                radius: baseSize * 0.5,
                fill: '#00FF94', strokeWidth: 0, stroke: '#FFFFFF'
            });
            break;

        case 'oval':
            shape = new fabric.Ellipse({
                left: centerX, top: centerY, originX: 'center', originY: 'center',
                rx: baseSize * 0.7, ry: baseSize * 0.4,
                fill: '#7B61FF', strokeWidth: 0, stroke: '#FFFFFF'
            });
            break;

        case 'triangle':
            shape = new fabric.Triangle({
                left: centerX, top: centerY, originX: 'center', originY: 'center',
                width: baseSize * 1.2, height: baseSize,
                fill: '#7B61FF', strokeWidth: 0, stroke: '#FFFFFF'
            });
            break;

        case 'pentagon':
            shape = new fabric.Polygon(createPolygonPoints(5, baseSize * 0.6), {
                left: centerX, top: centerY, originX: 'center', originY: 'center',
                fill: '#7B61FF', strokeWidth: 0, stroke: '#FFFFFF'
            });
            break;

        case 'hexagon':
            shape = new fabric.Polygon(createPolygonPoints(6, baseSize * 0.6), {
                left: centerX, top: centerY, originX: 'center', originY: 'center',
                fill: '#00FF94', strokeWidth: 0, stroke: '#FFFFFF'
            });
            break;

        case 'octagon':
            shape = new fabric.Polygon(createPolygonPoints(8, baseSize * 0.6), {
                left: centerX, top: centerY, originX: 'center', originY: 'center',
                fill: '#7B61FF', strokeWidth: 0, stroke: '#FFFFFF'
            });
            break;

        case 'diamond':
            shape = new fabric.Polygon([
                { x: 0, y: -baseSize * 0.6 },
                { x: baseSize * 0.6, y: 0 },
                { x: 0, y: baseSize * 0.6 },
                { x: -baseSize * 0.6, y: 0 }
            ], {
                left: centerX, top: centerY, originX: 'center', originY: 'center',
                fill: '#00FF94', strokeWidth: 0, stroke: '#FFFFFF'
            });
            break;

        case 'parallelogram':
            shape = new fabric.Polygon([
                { x: baseSize * 0.3, y: 0 },
                { x: baseSize * 1.3, y: 0 },
                { x: baseSize, y: baseSize * 0.7 },
                { x: 0, y: baseSize * 0.7 }
            ], {
                left: centerX, top: centerY, originX: 'center', originY: 'center',
                fill: '#7B61FF', strokeWidth: 0, stroke: '#FFFFFF'
            });
            break;

        case 'trapezoid':
            shape = new fabric.Polygon([
                { x: baseSize * 0.2, y: 0 },
                { x: baseSize * 0.8, y: 0 },
                { x: baseSize, y: baseSize * 0.6 },
                { x: 0, y: baseSize * 0.6 }
            ], {
                left: centerX, top: centerY, originX: 'center', originY: 'center',
                fill: '#00FF94', strokeWidth: 0, stroke: '#FFFFFF'
            });
            break;

        case 'line':
            shape = new fabric.Line([centerX - baseSize, centerY, centerX + baseSize, centerY], {
                stroke: '#00FF94', strokeWidth: 4, originX: 'center', originY: 'center'
            });
            break;

        case 'dashedLine':
            shape = new fabric.Line([centerX - baseSize, centerY, centerX + baseSize, centerY], {
                stroke: '#7B61FF', strokeWidth: 4, strokeDashArray: [15, 10], originX: 'center', originY: 'center'
            });
            break;

        case 'arrow':
            const arrowPath = `M ${-baseSize} 0 L ${baseSize * 0.5} 0 L ${baseSize * 0.5} ${-baseSize * 0.3} L ${baseSize} 0 L ${baseSize * 0.5} ${baseSize * 0.3} L ${baseSize * 0.5} 0`;
            shape = new fabric.Path(arrowPath, {
                left: centerX, top: centerY, originX: 'center', originY: 'center',
                fill: '#00FF94', stroke: '#00FF94', strokeWidth: 4
            });
            break;

        case 'doubleArrow':
            const dblArrowPath = `M ${-baseSize} 0 L ${-baseSize * 0.5} ${-baseSize * 0.3} L ${-baseSize * 0.5} ${-baseSize * 0.1} L ${baseSize * 0.5} ${-baseSize * 0.1} L ${baseSize * 0.5} ${-baseSize * 0.3} L ${baseSize} 0 L ${baseSize * 0.5} ${baseSize * 0.3} L ${baseSize * 0.5} ${baseSize * 0.1} L ${-baseSize * 0.5} ${baseSize * 0.1} L ${-baseSize * 0.5} ${baseSize * 0.3} Z`;
            shape = new fabric.Path(dblArrowPath, {
                left: centerX, top: centerY, originX: 'center', originY: 'center',
                fill: '#7B61FF', strokeWidth: 0
            });
            break;

        case 'curvedLine':
            const curvePath = `M ${-baseSize} ${baseSize * 0.5} Q 0 ${-baseSize * 0.5} ${baseSize} ${baseSize * 0.5}`;
            shape = new fabric.Path(curvePath, {
                left: centerX, top: centerY, originX: 'center', originY: 'center',
                fill: '', stroke: '#00FF94', strokeWidth: 4
            });
            break;

        case 'cornerArrow':
            const cornerPath = `M ${-baseSize * 0.8} 0 L 0 0 L 0 ${baseSize * 0.8} M ${baseSize * 0.3} 0 L 0 ${-baseSize * 0.3} M ${baseSize * 0.3} 0 L 0 ${baseSize * 0.3}`;
            shape = new fabric.Path(cornerPath, {
                left: centerX, top: centerY, originX: 'center', originY: 'center',
                fill: '', stroke: '#7B61FF', strokeWidth: 4
            });
            break;

        case 'star':
            shape = new fabric.Polygon(createStarPoints(5, baseSize * 0.6, baseSize * 0.3), {
                left: centerX, top: centerY, originX: 'center', originY: 'center',
                fill: '#FFD700', strokeWidth: 0, stroke: '#FFFFFF'
            });
            break;

        case 'heart':
            // Proper heart shape using bezier curves
            const s = baseSize * 0.6;
            const heartPathFixed = `M 0 ${s * 0.4} C ${-s * 0.1} ${s * 0.1} ${-s * 0.5} ${s * 0.1} ${-s * 0.5} ${-s * 0.2} C ${-s * 0.5} ${-s * 0.5} ${-s * 0.1} ${-s * 0.6} 0 ${-s * 0.3} C ${s * 0.1} ${-s * 0.6} ${s * 0.5} ${-s * 0.5} ${s * 0.5} ${-s * 0.2} C ${s * 0.5} ${s * 0.1} ${s * 0.1} ${s * 0.1} 0 ${s * 0.4} Z`;
            shape = new fabric.Path(heartPathFixed, {
                left: centerX, top: centerY, originX: 'center', originY: 'center',
                fill: '#FF6B9D', strokeWidth: 0
            });
            break;

        case 'cloud':
            // Create cloud using grouped circles for better shape
            const c1 = new fabric.Circle({ radius: baseSize * 0.25, left: 0, top: baseSize * 0.1, fill: '#87CEEB' });
            const c2 = new fabric.Circle({ radius: baseSize * 0.35, left: baseSize * 0.3, top: 0, fill: '#87CEEB' });
            const c3 = new fabric.Circle({ radius: baseSize * 0.3, left: baseSize * 0.7, top: baseSize * 0.05, fill: '#87CEEB' });
            const c4 = new fabric.Circle({ radius: baseSize * 0.2, left: baseSize * 0.95, top: baseSize * 0.15, fill: '#87CEEB' });
            const cBase = new fabric.Rect({ left: 0, top: baseSize * 0.25, width: baseSize * 1.15, height: baseSize * 0.25, fill: '#87CEEB' });
            shape = new fabric.Group([cBase, c1, c2, c3, c4], {
                left: centerX, top: centerY, originX: 'center', originY: 'center'
            });
            break;

        case 'drop':
            const dropPath = `M 0 ${-baseSize * 0.6} C ${baseSize * 0.4} ${-baseSize * 0.2} ${baseSize * 0.4} ${baseSize * 0.3} 0 ${baseSize * 0.5} C ${-baseSize * 0.4} ${baseSize * 0.3} ${-baseSize * 0.4} ${-baseSize * 0.2} 0 ${-baseSize * 0.6} Z`;
            shape = new fabric.Path(dropPath, {
                left: centerX, top: centerY, originX: 'center', originY: 'center',
                fill: '#00FF94', strokeWidth: 0
            });
            break;

        case 'lightning':
            shape = new fabric.Polygon([
                { x: baseSize * 0.1, y: -baseSize * 0.6 },
                { x: -baseSize * 0.4, y: baseSize * 0.1 },
                { x: 0, y: baseSize * 0.1 },
                { x: -baseSize * 0.1, y: baseSize * 0.6 },
                { x: baseSize * 0.4, y: -baseSize * 0.1 },
                { x: 0, y: -baseSize * 0.1 }
            ], {
                left: centerX, top: centerY, originX: 'center', originY: 'center',
                fill: '#FFD700', strokeWidth: 0
            });
            break;

        case 'speechBubble':
            const bubblePath = `M ${-baseSize * 0.6} ${-baseSize * 0.3} L ${baseSize * 0.6} ${-baseSize * 0.3} Q ${baseSize * 0.7} ${-baseSize * 0.3} ${baseSize * 0.7} ${-baseSize * 0.2} L ${baseSize * 0.7} ${baseSize * 0.2} Q ${baseSize * 0.7} ${baseSize * 0.3} ${baseSize * 0.6} ${baseSize * 0.3} L ${-baseSize * 0.3} ${baseSize * 0.3} L ${-baseSize * 0.5} ${baseSize * 0.5} L ${-baseSize * 0.4} ${baseSize * 0.3} L ${-baseSize * 0.6} ${baseSize * 0.3} Q ${-baseSize * 0.7} ${baseSize * 0.3} ${-baseSize * 0.7} ${baseSize * 0.2} L ${-baseSize * 0.7} ${-baseSize * 0.2} Q ${-baseSize * 0.7} ${-baseSize * 0.3} ${-baseSize * 0.6} ${-baseSize * 0.3} Z`;
            shape = new fabric.Path(bubblePath, {
                left: centerX, top: centerY, originX: 'center', originY: 'center',
                fill: '#7B61FF', strokeWidth: 0
            });
            break;

        case 'frame':
            shape = new fabric.Rect({
                left: centerX, top: centerY, originX: 'center', originY: 'center',
                width: baseSize * 1.2, height: baseSize * 1.2,
                fill: 'transparent', strokeWidth: baseSize * 0.1, stroke: '#00FF94', rx: 8, ry: 8
            });
            break;

        case 'cross':
            const crossPath = `M ${-baseSize * 0.15} ${-baseSize * 0.5} L ${baseSize * 0.15} ${-baseSize * 0.5} L ${baseSize * 0.15} ${-baseSize * 0.15} L ${baseSize * 0.5} ${-baseSize * 0.15} L ${baseSize * 0.5} ${baseSize * 0.15} L ${baseSize * 0.15} ${baseSize * 0.15} L ${baseSize * 0.15} ${baseSize * 0.5} L ${-baseSize * 0.15} ${baseSize * 0.5} L ${-baseSize * 0.15} ${baseSize * 0.15} L ${-baseSize * 0.5} ${baseSize * 0.15} L ${-baseSize * 0.5} ${-baseSize * 0.15} L ${-baseSize * 0.15} ${-baseSize * 0.15} Z`;
            shape = new fabric.Path(crossPath, {
                left: centerX, top: centerY, originX: 'center', originY: 'center',
                fill: '#7B61FF', strokeWidth: 0
            });
            break;

        case 'ring':
            // Create ring using circle with thick stroke and transparent fill
            shape = new fabric.Circle({
                left: centerX, top: centerY, originX: 'center', originY: 'center',
                radius: baseSize * 0.4,
                fill: 'transparent',
                stroke: '#00FF94',
                strokeWidth: baseSize * 0.15
            });
            break;
    }

    if (shape) {
        canvas.add(shape);
        canvas.setActiveObject(shape);
        canvas.renderAll();

        // Animation
        gsap.from(shape, {
            scaleX: 0, scaleY: 0, duration: 0.3, ease: 'back.out(1.7)',
            onUpdate: () => canvas.renderAll()
        });

        saveState();
    }
}

// Helper function to create regular polygon points
function createPolygonPoints(sides, radius) {
    const points = [];
    const angle = (2 * Math.PI) / sides;
    for (let i = 0; i < sides; i++) {
        points.push({
            x: radius * Math.cos(i * angle - Math.PI / 2),
            y: radius * Math.sin(i * angle - Math.PI / 2)
        });
    }
    return points;
}

// Helper function to create star points
function createStarPoints(points, outerRadius, innerRadius) {
    const starPoints = [];
    const angle = Math.PI / points;
    for (let i = 0; i < 2 * points; i++) {
        const r = i % 2 === 0 ? outerRadius : innerRadius;
        starPoints.push({
            x: r * Math.cos(i * angle - Math.PI / 2),
            y: r * Math.sin(i * angle - Math.PI / 2)
        });
    }
    return starPoints;
}

function addText(type) {
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    // Font size relative to canvas
    const baseFontSize = Math.min(canvas.width, canvas.height) * 0.05;

    const textConfig = {
        headline: {
            text: 'Your Headline',
            fontSize: baseFontSize * 1.5,
            fontWeight: 'bold'
        },
        subtext: {
            text: 'Add your subtext here',
            fontSize: baseFontSize * 0.7,
            fontWeight: 'normal'
        }
    };

    const config = textConfig[type];

    const text = new fabric.IText(config.text, {
        left: centerX,
        top: centerY,
        originX: 'center',
        originY: 'center',
        fontFamily: 'Inter',
        fontSize: config.fontSize,
        fontWeight: config.fontWeight,
        fill: '#FFFFFF',
        textAlign: 'center',
        editable: true
    });

    canvas.add(text);
    canvas.setActiveObject(text);
    canvas.renderAll();

    // Animation
    gsap.from(text, {
        opacity: 0,
        scaleX: 0.5,
        scaleY: 0.5,
        duration: 0.3,
        ease: 'back.out(1.7)',
        onUpdate: () => canvas.renderAll()
    });

    saveState();
}

function setCanvasBackground(color) {
    // Set background color directly (synchronous approach)
    canvas.backgroundColor = color;
    canvas.renderAll();
    saveState();

    // Update color pickers
    const bgColor = document.getElementById('bg-color');
    const bgColorValue = document.getElementById('bg-color-value');
    const canvasBgColor = document.getElementById('canvas-bg-color');
    const canvasBgValue = document.getElementById('canvas-bg-value');

    if (bgColor) bgColor.value = color;
    if (bgColorValue) bgColorValue.textContent = color;
    if (canvasBgColor) canvasBgColor.value = color;
    if (canvasBgValue) canvasBgValue.textContent = color;
}

function setCanvasGradientBackground(colors) {
    const gradient = new fabric.Gradient({
        type: 'linear',
        coords: {
            x1: 0,
            y1: 0,
            x2: canvas.width,
            y2: canvas.height
        },
        colorStops: colors.map((color, i) => ({
            offset: i / (colors.length - 1),
            color: color
        }))
    });

    canvas.setBackgroundColor(gradient, () => {
        canvas.renderAll();
        saveState();
    });
}

function changeCanvasFormat(format) {
    currentFormat = format;
    resizeCanvas();
    saveState();
}

// ============================================
// UNDO / REDO
// ============================================
function saveState() {
    if (isUpdatingFromProps) return;

    const json = JSON.stringify(canvas.toJSON());
    undoStack.push(json);
    redoStack = [];

    // Limit stack size
    if (undoStack.length > 50) {
        undoStack.shift();
    }
}

function undo() {
    if (undoStack.length <= 1) return;

    const current = undoStack.pop();
    redoStack.push(current);

    const previous = undoStack[undoStack.length - 1];
    canvas.loadFromJSON(previous, () => {
        canvas.renderAll();
    });
}

function redo() {
    if (redoStack.length === 0) return;

    const next = redoStack.pop();
    undoStack.push(next);

    canvas.loadFromJSON(next, () => {
        canvas.renderAll();
    });
}

// ============================================
// LAYER MANAGEMENT
// ============================================
function bringToFront() {
    const obj = canvas.getActiveObject();
    if (obj) {
        canvas.bringToFront(obj);
        canvas.renderAll();
        saveState();
    }
}

function sendToBack() {
    const obj = canvas.getActiveObject();
    if (obj) {
        canvas.sendToBack(obj);
        canvas.renderAll();
        saveState();
    }
}

function moveUp() {
    const obj = canvas.getActiveObject();
    if (obj) {
        canvas.bringForward(obj);
        canvas.renderAll();
        saveState();
    }
}

function moveDown() {
    const obj = canvas.getActiveObject();
    if (obj) {
        canvas.sendBackwards(obj);
        canvas.renderAll();
        saveState();
    }
}

// ============================================
// PROPERTIES PANEL
// ============================================
function updatePropertiesPanel() {
    const obj = canvas.getActiveObject();
    if (!obj) {
        showPropertiesPanel('none');
        return;
    }

    if (obj.type === 'i-text' || obj.type === 'text' || obj.type === 'textbox') {
        showPropertiesPanel('text');
        updateTextProperties(obj);
    } else if (obj.type === 'image') {
        showPropertiesPanel('image');
        updateImageProperties(obj);
    } else {
        showPropertiesPanel('shape');
        updateShapeProperties(obj);
    }
}

function showPropertiesPanel(type) {
    document.querySelectorAll('.props-content').forEach(el => {
        el.classList.add('hidden');
        el.style.opacity = '0';
    });

    const panel = document.getElementById(`props-${type}`);
    panel.classList.remove('hidden');

    gsap.to(panel, {
        opacity: 1,
        duration: 0.2,
        ease: 'power2.out'
    });
}

function updateShapeProperties(obj) {
    const fill = obj.fill || '#7B61FF';
    const stroke = obj.stroke || '#FFFFFF';

    document.getElementById('shape-fill').value = typeof fill === 'string' ? fill : '#7B61FF';
    document.getElementById('shape-fill-value').textContent = typeof fill === 'string' ? fill : 'Gradient';
    document.getElementById('shape-stroke').value = stroke;
    document.getElementById('shape-stroke-value').textContent = stroke;
    document.getElementById('shape-stroke-width').value = obj.strokeWidth || 0;
    document.getElementById('shape-stroke-width-value').textContent = `${obj.strokeWidth || 0}px`;
    document.getElementById('shape-opacity').value = (obj.opacity || 1) * 100;
    document.getElementById('shape-opacity-value').textContent = `${Math.round((obj.opacity || 1) * 100)}%`;
}

function updateTextProperties(obj) {
    document.getElementById('text-font').value = obj.fontFamily || 'Inter';
    document.getElementById('text-size').value = obj.fontSize || 48;
    document.getElementById('text-size-value').textContent = `${Math.round(obj.fontSize || 48)}px`;
    document.getElementById('text-color').value = obj.fill || '#FFFFFF';
    document.getElementById('text-color-value').textContent = obj.fill || '#FFFFFF';
    document.getElementById('text-opacity').value = (obj.opacity || 1) * 100;
    document.getElementById('text-opacity-value').textContent = `${Math.round((obj.opacity || 1) * 100)}%`;

    // Update bold/italic/underline button states
    document.getElementById('text-bold').classList.toggle('tab-active', obj.fontWeight === 'bold');
    document.getElementById('text-italic').classList.toggle('tab-active', obj.fontStyle === 'italic');

    const underlineBtn = document.getElementById('text-underline');
    if (underlineBtn) underlineBtn.classList.toggle('tab-active', obj.underline === true);

    // Letter spacing
    const letterSpacingInput = document.getElementById('text-letter-spacing');
    const letterSpacingValue = document.getElementById('text-letter-spacing-value');
    if (letterSpacingInput && letterSpacingValue) {
        letterSpacingInput.value = obj.charSpacing || 0;
        letterSpacingValue.textContent = obj.charSpacing || 0;
    }

    // Line height
    const lineHeightInput = document.getElementById('text-line-height');
    const lineHeightValue = document.getElementById('text-line-height-value');
    if (lineHeightInput && lineHeightValue) {
        const lh = obj.lineHeight || 1;
        lineHeightInput.value = lh * 100;
        lineHeightValue.textContent = lh.toFixed(1);
    }

    // Shadow/Glow effects (reset checkboxes based on current shadow)
    const shadowCheckbox = document.getElementById('text-shadow');
    const glowCheckbox = document.getElementById('text-glow');
    if (shadowCheckbox) shadowCheckbox.checked = false;
    if (glowCheckbox) glowCheckbox.checked = false;

    if (obj.shadow) {
        // If shadow has offset, it's a shadow; if no offset, it's glow
        if (obj.shadow.offsetX || obj.shadow.offsetY) {
            if (shadowCheckbox) shadowCheckbox.checked = true;
        } else {
            if (glowCheckbox) glowCheckbox.checked = true;
        }
    }
}

function updateImageProperties(obj) {
    document.getElementById('image-opacity').value = (obj.opacity || 1) * 100;
    document.getElementById('image-opacity-value').textContent = `${Math.round((obj.opacity || 1) * 100)}%`;

    const avgScale = ((obj.scaleX || 1) + (obj.scaleY || 1)) / 2;
    document.getElementById('image-scale').value = avgScale * 100;
    document.getElementById('image-scale-value').textContent = `${Math.round(avgScale * 100)}%`;
    document.getElementById('image-rotation').value = obj.angle || 0;
    document.getElementById('image-rotation-value').textContent = `${Math.round(obj.angle || 0)}°`;
}

// ============================================
// EVENT BINDINGS
// ============================================
function bindEvents() {
    // Sidebar tabs
    document.querySelectorAll('.sidebar-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            // Update tab styling
            document.querySelectorAll('.sidebar-tab').forEach(t => {
                t.classList.remove('tab-active');
                t.classList.add('text-gray-400');
            });
            tab.classList.add('tab-active');
            tab.classList.remove('text-gray-400');

            // Hide all tab content
            document.querySelectorAll('.tab-content').forEach(c => {
                c.classList.add('hidden');
            });

            // Show selected tab
            const tabContent = document.getElementById(`tab-${tab.dataset.tab}`);
            if (tabContent) {
                tabContent.classList.remove('hidden');
                tabContent.style.opacity = '1';
            }
        });
    });

    // Shape buttons
    document.querySelectorAll('[data-shape]').forEach(btn => {
        btn.addEventListener('click', () => addShape(btn.dataset.shape));
    });

    // Text buttons
    document.getElementById('add-headline').addEventListener('click', () => addText('headline'));
    document.getElementById('add-subtext').addEventListener('click', () => addText('subtext'));

    // Toolbar buttons
    document.getElementById('btn-undo').addEventListener('click', undo);
    document.getElementById('btn-redo').addEventListener('click', redo);
    document.getElementById('btn-bring-front').addEventListener('click', bringToFront);
    document.getElementById('btn-send-back').addEventListener('click', sendToBack);
    document.getElementById('btn-move-up').addEventListener('click', moveUp);
    document.getElementById('btn-move-down').addEventListener('click', moveDown);
    document.getElementById('btn-clear').addEventListener('click', clearCanvas);
    document.getElementById('btn-download').addEventListener('click', downloadPNG);

    // Canvas format selector
    document.getElementById('canvas-format').addEventListener('change', (e) => {
        changeCanvasFormat(e.target.value);
    });

    // Background color pickers
    document.getElementById('bg-color').addEventListener('input', (e) => {
        document.getElementById('bg-color-value').textContent = e.target.value;
        setCanvasBackground(e.target.value);
    });

    document.getElementById('canvas-bg-color').addEventListener('input', (e) => {
        document.getElementById('canvas-bg-value').textContent = e.target.value;
        setCanvasBackground(e.target.value);
    });

    // Image upload
    document.getElementById('image-upload').addEventListener('change', handleImageUpload);

    // Shape properties
    bindShapePropertyEvents();

    // Text properties
    bindTextPropertyEvents();

    // Image properties
    bindImagePropertyEvents();

    // Delete buttons
    document.getElementById('delete-shape').addEventListener('click', deleteSelected);
    document.getElementById('delete-text').addEventListener('click', deleteSelected);
    document.getElementById('delete-image').addEventListener('click', deleteSelected);

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey) {
            if (e.key === 'z') {
                e.preventDefault();
                if (e.shiftKey) {
                    redo();
                } else {
                    undo();
                }
            } else if (e.key === 'y') {
                e.preventDefault();
                redo();
            }
        }

        if (e.key === 'Delete' || e.key === 'Backspace') {
            const obj = canvas.getActiveObject();
            if (obj && !obj.isEditing) {
                e.preventDefault();
                deleteSelected();
            }
        }
    });

    // Window resize
    window.addEventListener('resize', () => {
        clearTimeout(window.resizeTimeout);
        window.resizeTimeout = setTimeout(resizeCanvas, 100);
    });
}

function bindShapePropertyEvents() {
    document.getElementById('shape-fill').addEventListener('input', (e) => {
        const obj = canvas.getActiveObject();
        if (obj) {
            isUpdatingFromProps = true;
            obj.set('fill', e.target.value);
            document.getElementById('shape-fill-value').textContent = e.target.value;
            canvas.renderAll();
            isUpdatingFromProps = false;
            saveState();
        }
    });

    document.getElementById('shape-stroke').addEventListener('input', (e) => {
        const obj = canvas.getActiveObject();
        if (obj) {
            isUpdatingFromProps = true;
            obj.set('stroke', e.target.value);
            document.getElementById('shape-stroke-value').textContent = e.target.value;
            canvas.renderAll();
            isUpdatingFromProps = false;
            saveState();
        }
    });

    document.getElementById('shape-stroke-width').addEventListener('input', (e) => {
        const obj = canvas.getActiveObject();
        if (obj) {
            isUpdatingFromProps = true;
            obj.set('strokeWidth', parseInt(e.target.value));
            document.getElementById('shape-stroke-width-value').textContent = `${e.target.value}px`;
            canvas.renderAll();
            isUpdatingFromProps = false;
            saveState();
        }
    });

    document.getElementById('shape-opacity').addEventListener('input', (e) => {
        const obj = canvas.getActiveObject();
        if (obj) {
            isUpdatingFromProps = true;
            obj.set('opacity', e.target.value / 100);
            document.getElementById('shape-opacity-value').textContent = `${e.target.value}%`;
            canvas.renderAll();
            isUpdatingFromProps = false;
            saveState();
        }
    });

    // Duplicate shape button
    const duplicateShapeBtn = document.getElementById('duplicate-shape');
    if (duplicateShapeBtn) {
        duplicateShapeBtn.addEventListener('click', duplicateObject);
    }
}

function bindTextPropertyEvents() {
    document.getElementById('text-font').addEventListener('change', (e) => {
        const obj = canvas.getActiveObject();
        if (obj && (obj.type === 'i-text' || obj.type === 'textbox')) {
            isUpdatingFromProps = true;

            // Check if there's a text selection
            if (obj.selectionStart !== obj.selectionEnd) {
                // Apply style to selected text only
                obj.setSelectionStyles({ fontFamily: e.target.value });
            } else {
                // No selection - apply to entire text object
                obj.set('fontFamily', e.target.value);
            }

            canvas.renderAll();
            isUpdatingFromProps = false;
            saveState();
        }
    });

    document.getElementById('text-size').addEventListener('input', (e) => {
        const obj = canvas.getActiveObject();
        if (obj) {
            isUpdatingFromProps = true;
            obj.set('fontSize', parseInt(e.target.value));
            document.getElementById('text-size-value').textContent = `${e.target.value}px`;
            canvas.renderAll();
            isUpdatingFromProps = false;
            saveState();
        }
    });

    document.getElementById('text-bold').addEventListener('click', () => {
        const obj = canvas.getActiveObject();
        if (obj) {
            isUpdatingFromProps = true;
            const isBold = obj.fontWeight === 'bold';
            obj.set('fontWeight', isBold ? 'normal' : 'bold');
            document.getElementById('text-bold').classList.toggle('tab-active', !isBold);
            canvas.renderAll();
            isUpdatingFromProps = false;
            saveState();
        }
    });

    document.getElementById('text-italic').addEventListener('click', () => {
        const obj = canvas.getActiveObject();
        if (obj) {
            isUpdatingFromProps = true;
            const isItalic = obj.fontStyle === 'italic';
            obj.set('fontStyle', isItalic ? 'normal' : 'italic');
            document.getElementById('text-italic').classList.toggle('tab-active', !isItalic);
            canvas.renderAll();
            isUpdatingFromProps = false;
            saveState();
        }
    });

    // Underline
    const underlineBtn = document.getElementById('text-underline');
    if (underlineBtn) {
        underlineBtn.addEventListener('click', () => {
            const obj = canvas.getActiveObject();
            if (obj) {
                isUpdatingFromProps = true;
                const isUnderline = obj.underline;
                obj.set('underline', !isUnderline);
                underlineBtn.classList.toggle('tab-active', !isUnderline);
                canvas.renderAll();
                isUpdatingFromProps = false;
                saveState();
            }
        });
    }

    // Text Case buttons
    const caseButtons = {
        'text-uppercase': () => {
            const obj = canvas.getActiveObject();
            if (obj) { obj.set('text', obj.text.toUpperCase()); canvas.renderAll(); saveState(); }
        },
        'text-lowercase': () => {
            const obj = canvas.getActiveObject();
            if (obj) { obj.set('text', obj.text.toLowerCase()); canvas.renderAll(); saveState(); }
        },
        'text-capitalize': () => {
            const obj = canvas.getActiveObject();
            if (obj) {
                const capitalized = obj.text.split(' ').map(word =>
                    word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
                ).join(' ');
                obj.set('text', capitalized);
                canvas.renderAll();
                saveState();
            }
        },
        'text-normal-case': () => {
            // Reset to original - just triggers re-render for now
            const obj = canvas.getActiveObject();
            if (obj) { canvas.renderAll(); }
        }
    };

    Object.entries(caseButtons).forEach(([id, handler]) => {
        const btn = document.getElementById(id);
        if (btn) btn.addEventListener('click', handler);
    });

    document.querySelectorAll('.text-align').forEach(btn => {
        btn.addEventListener('click', () => {
            const obj = canvas.getActiveObject();
            if (obj) {
                isUpdatingFromProps = true;
                obj.set('textAlign', btn.dataset.align);
                canvas.renderAll();
                isUpdatingFromProps = false;
                saveState();
            }
        });
    });

    document.getElementById('text-color').addEventListener('input', (e) => {
        const obj = canvas.getActiveObject();
        if (obj) {
            isUpdatingFromProps = true;
            obj.set('fill', e.target.value);
            document.getElementById('text-color-value').textContent = e.target.value;
            canvas.renderAll();
            isUpdatingFromProps = false;
            saveState();
        }
    });

    // Letter Spacing (Tracking)
    const letterSpacingInput = document.getElementById('text-letter-spacing');
    if (letterSpacingInput) {
        letterSpacingInput.addEventListener('input', (e) => {
            const obj = canvas.getActiveObject();
            if (obj) {
                isUpdatingFromProps = true;
                obj.set('charSpacing', parseInt(e.target.value));
                document.getElementById('text-letter-spacing-value').textContent = e.target.value;
                canvas.renderAll();
                isUpdatingFromProps = false;
                saveState();
            }
        });
    }

    // Line Height
    const lineHeightInput = document.getElementById('text-line-height');
    if (lineHeightInput) {
        lineHeightInput.addEventListener('input', (e) => {
            const obj = canvas.getActiveObject();
            if (obj) {
                isUpdatingFromProps = true;
                const lineHeight = e.target.value / 100;
                obj.set('lineHeight', lineHeight);
                document.getElementById('text-line-height-value').textContent = lineHeight.toFixed(1);
                canvas.renderAll();
                isUpdatingFromProps = false;
                saveState();
            }
        });
    }

    // Text Shadow
    const shadowCheckbox = document.getElementById('text-shadow');
    const shadowColorInput = document.getElementById('text-shadow-color');
    if (shadowCheckbox) {
        const updateShadow = () => {
            const obj = canvas.getActiveObject();
            if (obj) {
                isUpdatingFromProps = true;
                if (shadowCheckbox.checked) {
                    obj.set('shadow', new fabric.Shadow({
                        color: shadowColorInput ? shadowColorInput.value : '#000000',
                        blur: 10,
                        offsetX: 3,
                        offsetY: 3
                    }));
                } else {
                    obj.set('shadow', null);
                }
                canvas.renderAll();
                isUpdatingFromProps = false;
                saveState();
            }
        };
        shadowCheckbox.addEventListener('change', updateShadow);
        if (shadowColorInput) shadowColorInput.addEventListener('input', updateShadow);
    }

    // Text Glow
    const glowCheckbox = document.getElementById('text-glow');
    const glowColorInput = document.getElementById('text-glow-color');
    if (glowCheckbox) {
        const updateGlow = () => {
            const obj = canvas.getActiveObject();
            if (obj) {
                isUpdatingFromProps = true;
                if (glowCheckbox.checked) {
                    obj.set('shadow', new fabric.Shadow({
                        color: glowColorInput ? glowColorInput.value : '#7B61FF',
                        blur: 25,
                        offsetX: 0,
                        offsetY: 0
                    }));
                } else {
                    obj.set('shadow', null);
                }
                canvas.renderAll();
                isUpdatingFromProps = false;
                saveState();
            }
        };
        glowCheckbox.addEventListener('change', updateGlow);
        if (glowColorInput) glowColorInput.addEventListener('input', updateGlow);
    }

    document.getElementById('text-opacity').addEventListener('input', (e) => {
        const obj = canvas.getActiveObject();
        if (obj) {
            isUpdatingFromProps = true;
            obj.set('opacity', e.target.value / 100);
            document.getElementById('text-opacity-value').textContent = `${e.target.value}%`;
            canvas.renderAll();
            isUpdatingFromProps = false;
            saveState();
        }
    });

    // Duplicate text button
    const duplicateTextBtn = document.getElementById('duplicate-text');
    if (duplicateTextBtn) {
        duplicateTextBtn.addEventListener('click', duplicateObject);
    }
}

function bindImagePropertyEvents() {
    document.getElementById('image-opacity').addEventListener('input', (e) => {
        const obj = canvas.getActiveObject();
        if (obj) {
            isUpdatingFromProps = true;
            obj.set('opacity', e.target.value / 100);
            document.getElementById('image-opacity-value').textContent = `${e.target.value}%`;
            canvas.renderAll();
            isUpdatingFromProps = false;
            saveState();
        }
    });

    document.getElementById('image-scale').addEventListener('input', (e) => {
        const obj = canvas.getActiveObject();
        if (obj) {
            isUpdatingFromProps = true;
            const scale = e.target.value / 100;
            obj.set({ scaleX: scale, scaleY: scale });
            document.getElementById('image-scale-value').textContent = `${e.target.value}%`;
            canvas.renderAll();
            isUpdatingFromProps = false;
            saveState();
        }
    });

    document.getElementById('image-rotation').addEventListener('input', (e) => {
        const obj = canvas.getActiveObject();
        if (obj) {
            isUpdatingFromProps = true;
            obj.set('angle', parseInt(e.target.value));
            document.getElementById('image-rotation-value').textContent = `${e.target.value}°`;
            canvas.renderAll();
            isUpdatingFromProps = false;
            saveState();
        }
    });

    // Duplicate image button
    const duplicateImageBtn = document.getElementById('duplicate-image');
    if (duplicateImageBtn) {
        duplicateImageBtn.addEventListener('click', duplicateObject);
    }
}

// ============================================
// UTILITY FUNCTIONS
// ============================================
function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
        addImageToCanvas(event.target.result);
    };
    reader.readAsDataURL(file);

    // Reset input so same file can be uploaded again
    e.target.value = '';
}

function deleteSelected() {
    const obj = canvas.getActiveObject();
    if (obj) {
        // Animation before delete
        gsap.to(obj, {
            opacity: 0,
            scaleX: 0,
            scaleY: 0,
            duration: 0.2,
            ease: 'power2.in',
            onUpdate: () => canvas.renderAll(),
            onComplete: () => {
                canvas.remove(obj);
                canvas.discardActiveObject();
                canvas.renderAll();
                originalScales.delete(obj);
                saveState();
            }
        });
    }
}

function clearCanvas() {
    if (confirm('Are you sure you want to clear the canvas?')) {
        // Animate all objects out
        const objects = canvas.getObjects();

        if (objects.length === 0) {
            // Reset to white background
            canvas.backgroundColor = '#ffffff';
            canvas.renderAll();
            setCanvasBackground('#ffffff');
            saveState();
            return;
        }

        objects.forEach((obj, i) => {
            gsap.to(obj, {
                opacity: 0,
                scaleX: 0,
                scaleY: 0,
                duration: 0.3,
                delay: i * 0.05,
                ease: 'power2.in',
                onUpdate: () => canvas.renderAll()
            });
        });

        setTimeout(() => {
            canvas.clear();
            // Reset to white background after clear
            canvas.backgroundColor = '#ffffff';
            canvas.renderAll();
            setCanvasBackground('#ffffff');
            originalScales.clear();
            saveState();
        }, 300 + objects.length * 50);
    }
}

function downloadPNG() {
    // Button feedback
    const btn = document.getElementById('btn-download');
    gsap.to(btn, {
        scale: 0.95,
        duration: 0.1,
        yoyo: true,
        repeat: 1
    });

    // Calculate multiplier for full resolution export
    const format = CANVAS_FORMATS[currentFormat];
    const multiplier = format.width / canvas.width;

    // Export at full resolution
    const dataURL = canvas.toDataURL({
        format: 'png',
        quality: 1,
        multiplier: multiplier
    });

    // Create download link
    const link = document.createElement('a');
    const formatName = currentFormat.replace(':', 'x');
    link.download = `liquid-design-${formatName}-${Date.now()}.png`;
    link.href = dataURL;
    link.click();
}

// ============================================
// DUPLICATE FUNCTION
// ============================================
function duplicateObject() {
    const obj = canvas.getActiveObject();
    if (!obj) return;

    obj.clone((cloned) => {
        // Offset the clone slightly
        cloned.set({
            left: obj.left + 30,
            top: obj.top + 30,
            evented: true
        });

        canvas.add(cloned);
        canvas.setActiveObject(cloned);
        canvas.renderAll();

        // Animation
        gsap.from(cloned, {
            opacity: 0,
            scaleX: cloned.scaleX * 0.5,
            scaleY: cloned.scaleY * 0.5,
            duration: 0.3,
            ease: 'back.out(1.7)',
            onUpdate: () => canvas.renderAll()
        });

        saveState();
    });
}
