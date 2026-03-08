// ============================================================
//  BIẾN TOÀN CỤC
// ============================================================
let video, captureCanvas, captureCtx;
let stream = null;
let currentFilter = 'none';
let selectedFrame = null;
let capturedPhotos = [];
let capturedDataUrls = [];
let gallery = [];
let isCapturing = false;

// Designer state
let designerState = {
    numPhotos: 1,
    bg1: '#fce4ec', bg2: '#f8bbd0', gradient: false,
    borderColor: '#ffffff', borderWidth: 8, radius: 8,
    title: 'PHOTOBOOTH', titleColor: '#e91e63',
    footer: '', footerColor: '#999999',
    deco: 'none'
};

// ============================================================
//  KHUNG ẢNH MẪU (FRAME TEMPLATES)
// ============================================================
const FRAMES = [
    // ===== 1. CLASSIC WHITE =====
    {
        id: 'classic-white',
        name: 'Classic White',
        desc: 'Khung trắng cổ điển',
        numPhotos: 4,
        render(ctx, W, H, photos) {
            const pad = 25, gap = 15, titleH = 60, footH = 50;
            const photoW = W - pad * 2;
            const photoH = (H - pad * 2 - titleH - footH - gap * (photos.length - 1)) / photos.length;

            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, W, H);

            photos.forEach((img, i) => {
                const y = pad + titleH + i * (photoH + gap);
                ctx.save();
                roundRect(ctx, pad, y, photoW, photoH, 5);
                ctx.clip();
                drawCover(ctx, img, pad, y, photoW, photoH);
                ctx.restore();
            });

            ctx.fillStyle = '#e91e63';
            ctx.font = 'bold 26px "Dancing Script", cursive';
            ctx.textAlign = 'center';
            ctx.fillText('PHOTOBOOTH', W / 2, pad + 35);

            ctx.fillStyle = '#999';
            ctx.font = '12px Poppins, sans-serif';
            ctx.fillText(new Date().toLocaleDateString('vi-VN'), W / 2, H - 20);
        },
        getSize(n) { return { w: 450, h: 250 + n * 280 }; }
    },

    // ===== 2. CUTE PINK =====
    {
        id: 'cute-pink',
        name: 'Cute Pink 💕',
        desc: 'Hồng dễ thương, tim & sao',
        numPhotos: 4,
        render(ctx, W, H, photos) {
            const grad = ctx.createLinearGradient(0, 0, 0, H);
            grad.addColorStop(0, '#fce4ec');
            grad.addColorStop(1, '#f8bbd0');
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, W, H);

            const pad = 30, gap = 15, titleH = 55, footH = 45;
            const photoW = W - pad * 2;
            const photoH = (H - pad * 2 - titleH - footH - gap * (photos.length - 1)) / photos.length;

            photos.forEach((img, i) => {
                const y = pad + titleH + i * (photoH + gap);
                ctx.fillStyle = '#fff';
                roundRectFill(ctx, pad - 5, y - 5, photoW + 10, photoH + 10, 12);
                ctx.save();
                roundRect(ctx, pad, y, photoW, photoH, 8);
                ctx.clip();
                drawCover(ctx, img, pad, y, photoW, photoH);
                ctx.restore();
            });

            const hearts = ['❤️', '💕', '💖', '💗', '💝', '✨', '⭐'];
            ctx.font = '18px serif';
            for (let i = 0; i < 15; i++) {
                ctx.globalAlpha = 0.4 + Math.random() * 0.5;
                ctx.fillText(
                    hearts[Math.floor(Math.random() * hearts.length)],
                    Math.random() * W,
                    Math.random() * H
                );
            }
            ctx.globalAlpha = 1;

            ctx.fillStyle = '#e91e63';
            ctx.font = 'bold 24px "Dancing Script", cursive';
            ctx.textAlign = 'center';
            ctx.fillText('♡ Photobooth ♡', W / 2, pad + 33);

            ctx.fillStyle = '#c2185b';
            ctx.font = '11px Poppins, sans-serif';
            ctx.fillText(new Date().toLocaleDateString('vi-VN'), W / 2, H - 18);
        },
        getSize(n) { return { w: 450, h: 260 + n * 280 }; }
    },

    // ===== 3. DARK LUXURY =====
    {
        id: 'dark-luxury',
        name: 'Dark Luxury ✨',
        desc: 'Tối sang trọng, viền vàng',
        numPhotos: 3,
        render(ctx, W, H, photos) {
            ctx.fillStyle = '#1a1a2e';
            ctx.fillRect(0, 0, W, H);

            const pad = 30, gap = 18, titleH = 60, footH = 50;
            const photoW = W - pad * 2;
            const photoH = (H - pad * 2 - titleH - footH - gap * (photos.length - 1)) / photos.length;

            photos.forEach((img, i) => {
                const y = pad + titleH + i * (photoH + gap);
                // Gold border
                ctx.strokeStyle = '#d4af37';
                ctx.lineWidth = 3;
                roundRectStroke(ctx, pad - 4, y - 4, photoW + 8, photoH + 8, 6);

                ctx.save();
                roundRect(ctx, pad, y, photoW, photoH, 4);
                ctx.clip();
                drawCover(ctx, img, pad, y, photoW, photoH);
                ctx.restore();
            });

            // Stars
            ctx.font = '14px serif';
            ctx.globalAlpha = 0.3;
            for (let i = 0; i < 20; i++) {
                ctx.fillText('✨', Math.random() * W, Math.random() * H);
            }
            ctx.globalAlpha = 1;

            ctx.fillStyle = '#d4af37';
            ctx.font = 'bold 24px "Dancing Script", cursive';
            ctx.textAlign = 'center';
            ctx.fillText('★ PHOTOBOOTH ★', W / 2, pad + 38);

            ctx.fillStyle = '#666';
            ctx.font = '11px Poppins, sans-serif';
            ctx.fillText(new Date().toLocaleDateString('vi-VN'), W / 2, H - 18);
        },
        getSize(n) { return { w: 450, h: 260 + n * 290 }; }
    },

    // ===== 4. RETRO FILM =====
    {
        id: 'retro-film',
        name: 'Retro Film 🎞️',
        desc: 'Phong cách phim cổ điển',
        numPhotos: 4,
        render(ctx, W, H, photos) {
            ctx.fillStyle = '#2c2c2c';
            ctx.fillRect(0, 0, W, H);

            // Film holes
            const holeSize = 12, holeGap = 28;
            ctx.fillStyle = '#1a1a1a';
            for (let y = 10; y < H; y += holeGap) {
                roundRectFill(ctx, 8, y, holeSize, holeSize, 3);
                roundRectFill(ctx, W - 8 - holeSize, y, holeSize, holeSize, 3);
            }

            const pad = 40, gap = 12, titleH = 50, footH = 45;
            const photoW = W - pad * 2;
            const photoH = (H - pad * 2 - titleH - footH - gap * (photos.length - 1)) / photos.length;

            photos.forEach((img, i) => {
                const y = pad + titleH + i * (photoH + gap);
                ctx.save();
                roundRect(ctx, pad, y, photoW, photoH, 3);
                ctx.clip();
                drawCover(ctx, img, pad, y, photoW, photoH);
                // Sepia overlay
                ctx.fillStyle = 'rgba(112, 66, 20, 0.15)';
                ctx.fillRect(pad, y, photoW, photoH);
                ctx.restore();
            });

            ctx.fillStyle = '#e8d5b7';
            ctx.font = 'bold 22px "Dancing Script", cursive';
            ctx.textAlign = 'center';
            ctx.fillText('FILM STRIP', W / 2, pad + 32);

            ctx.fillStyle = '#888';
            ctx.font = '10px monospace';
            ctx.fillText('FRAME ' + photos.length + ' | ' + new Date().toLocaleDateString('vi-VN'), W / 2, H - 18);
        },
        getSize(n) { return { w: 460, h: 260 + n * 275 }; }
    },

    // ===== 5. POLAROID GRID =====
    {
        id: 'polaroid-grid',
        name: 'Polaroid Grid 📷',
        desc: '2 cột kiểu polaroid',
        numPhotos: 4,
        render(ctx, W, H, photos) {
            ctx.fillStyle = '#f5f5f5';
            ctx.fillRect(0, 0, W, H);

            const cols = 2;
            const pad = 20, gap = 15, titleH = 50, footH = 40;
            const cellW = (W - pad * 2 - gap * (cols - 1)) / cols;
            const cellH = cellW * 0.85;
            const rows = Math.ceil(photos.length / cols);

            photos.forEach((img, i) => {
                const col = i % cols;
                const row = Math.floor(i / cols);
                const x = pad + col * (cellW + gap);
                const y = pad + titleH + row * (cellH + 40 + gap);

                // Polaroid card shadow
                ctx.shadowColor = 'rgba(0,0,0,0.15)';
                ctx.shadowBlur = 10;
                ctx.shadowOffsetY = 4;
                ctx.fillStyle = '#fff';
                roundRectFill(ctx, x - 8, y - 8, cellW + 16, cellH + 40, 4);
                ctx.shadowColor = 'transparent';

                // Photo
                ctx.save();
                ctx.beginPath();
                ctx.rect(x, y, cellW, cellH);
                ctx.clip();
                drawCover(ctx, img, x, y, cellW, cellH);
                ctx.restore();
            });

            ctx.fillStyle = '#e91e63';
            ctx.font = 'bold 22px "Dancing Script", cursive';
            ctx.textAlign = 'center';
            ctx.fillText('📷 Memories', W / 2, pad + 32);

            ctx.fillStyle = '#aaa';
            ctx.font = '11px Poppins, sans-serif';
            ctx.fillText(new Date().toLocaleDateString('vi-VN'), W / 2, H - 15);
        },
        getSize(n) {
            const rows = Math.ceil(n / 2);
            return { w: 500, h: 150 + rows * 280 };
        }
    },

    // ===== 6. MINIMAL =====
    {
        id: 'minimal',
        name: 'Minimal 🤍',
        desc: 'Tối giản, sạch sẽ',
        numPhotos: 2,
        render(ctx, W, H, photos) {
            ctx.fillStyle = '#fafafa';
            ctx.fillRect(0, 0, W, H);

            const pad = 30, gap = 20, titleH = 0, footH = 50;
            const photoW = W - pad * 2;
            const photoH = (H - pad * 2 - footH - gap * (photos.length - 1)) / photos.length;

            photos.forEach((img, i) => {
                const y = pad + i * (photoH + gap);
                ctx.save();
                roundRect(ctx, pad, y, photoW, photoH, 0);
                ctx.clip();
                drawCover(ctx, img, pad, y, photoW, photoH);
                ctx.restore();
            });

            ctx.fillStyle = '#333';
            ctx.font = '11px Poppins, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(new Date().toLocaleDateString('vi-VN'), W / 2, H - 20);
        },
        getSize(n) { return { w: 450, h: 100 + n * 320 }; }
    }
];

// ============================================================
//  HÀM TIỆN ÍCH VẼ CANVAS
// ============================================================
function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}

function roundRectFill(ctx, x, y, w, h, r) {
    roundRect(ctx, x, y, w, h, r);
    ctx.fill();
}

function roundRectStroke(ctx, x, y, w, h, r) {
    roundRect(ctx, x, y, w, h, r);
    ctx.stroke();
}

function drawCover(ctx, img, x, y, w, h) {
    if (!img || !img.naturalWidth) {
        ctx.fillStyle = '#ddd';
        ctx.fillRect(x, y, w, h);
        ctx.fillStyle = '#999';
        ctx.font = '14px Poppins';
        ctx.textAlign = 'center';
        ctx.fillText('📷', x + w / 2, y + h / 2 + 5);
        return;
    }
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const boxRatio = w / h;
    let sx, sy, sw, sh;
    if (imgRatio > boxRatio) {
        sh = img.naturalHeight;
        sw = sh * boxRatio;
        sx = (img.naturalWidth - sw) / 2;
        sy = 0;
    } else {
        sw = img.naturalWidth;
        sh = sw / boxRatio;
        sx = 0;
        sy = (img.naturalHeight - sh) / 2;
    }
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

// Tạo placeholder image
function createPlaceholder() {
    const c = document.createElement('canvas');
    c.width = 640; c.height = 480;
    const cx = c.getContext('2d');
    cx.fillStyle = '#e0e0e0';
    cx.fillRect(0, 0, 640, 480);
    cx.fillStyle = '#bbb';
    cx.font = '48px serif';
    cx.textAlign = 'center';
    cx.fillText('📷', 320, 260);
    const img = new Image();
    img.src = c.toDataURL();
    return img;
}

// ============================================================
//  CAMERA
// ============================================================
async function startCamera() {
    try {
        stream = await navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
            audio: false
        });
        video.srcObject = stream;
        await video.play();
        return true;
    } catch (err) {
        alert('❌ Không thể truy cập camera!\n' + err.message);
        return false;
    }
}

function stopCamera() {
    if (stream) {
        stream.getTracks().forEach(t => t.stop());
        stream = null;
    }
}

function setFilter(f, btn) {
    currentFilter = f;
    video.style.filter = f;
    document.querySelectorAll('.fbtn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
}

// ============================================================
//  ÂM THANH
// ============================================================
function playShutter() {
    try {
        const ac = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.frequency.value = 1200;
        osc.type = 'sine';
        gain.gain.value = 0.25;
        osc.start();
        gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.12);
        osc.stop(ac.currentTime + 0.12);
    } catch (e) { }
}

// ============================================================
//  NAVIGATION
// ============================================================
function goToStep(n) {
    document.querySelectorAll('.section').forEach(s => s.classList.add('hidden'));
    document.getElementById('step' + n).classList.remove('hidden');

    document.querySelectorAll('.step').forEach(s => {
        const sn = parseInt(s.dataset.step);
        s.classList.remove('active', 'done');
        if (sn === n) s.classList.add('active');
        else if (sn < n) s.classList.add('done');
    });

    if (n === 2) initCapture();
    if (n === 1) stopCamera();
}

// ============================================================
//  STEP 1: CHỌN KHUNG
// ============================================================
function renderFrameGrid() {
    const grid = document.getElementById('frameGrid');
    grid.innerHTML = '';

    FRAMES.forEach(frame => {
        const card = document.createElement('div');
        card.className = 'frame-card';
        card.dataset.id = frame.id;

        // Tạo preview canvas
        const previewCanvas = document.createElement('canvas');
        const size = frame.getSize(frame.numPhotos);
        const scale = 180 / size.w;
        previewCanvas.width = 180;
        previewCanvas.height = size.h * scale;
        const pCtx = previewCanvas.getContext('2d');
        pCtx.scale(scale, scale);

        // Render với placeholder
        const placeholders = [];
        for (let i = 0; i < frame.numPhotos; i++) {
            placeholders.push(createPlaceholder());
        }
        setTimeout(() => {
            frame.render(pCtx, size.w, size.h, placeholders);
        }, 100);

        card.innerHTML = `
            <div class="fname">${frame.name}</div>
            <div class="fdesc">${frame.desc}</div>
            <div class="fbadge">${frame.numPhotos} ảnh</div>
        `;
        card.prepend(previewCanvas);

        card.addEventListener('click', () => {
            document.querySelectorAll('.frame-card').forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            selectedFrame = frame;
            // Tự động chuyển sang step 2
            setTimeout(() => goToStep(2), 400);
        });

        grid.appendChild(card);
    });
}

// ============================================================
//  STEP 2: CHỤP ẢNH
// ============================================================
async function initCapture() {
    if (!selectedFrame) {
        goToStep(1);
        return;
    }

    video = document.getElementById('video');
    captureCanvas = document.getElementById('captureCanvas');
    captureCtx = captureCanvas.getContext('2d');

    capturedPhotos = [];
    capturedDataUrls = [];
    isCapturing = false;

    updateCaptureTitle();
    renderPreview();
    document.getElementById('btnReset').classList.add('hidden');
    document.getElementById('btnCapture').disabled = false;

    if (!stream) {
        await startCamera();
    }
}

function updateCaptureTitle() {
    const title = document.getElementById('captureTitle');
    const total = selectedFrame.numPhotos;
    const done = capturedPhotos.length;
    title.textContent = `📸 Chụp ảnh ${done}/${total}`;
}

function captureNext() {
    if (isCapturing) return;
    if (capturedPhotos.length >= selectedFrame.numPhotos) return;

    isCapturing = true;
    document.getElementById('btnCapture').disabled = true;

    // Countdown
    let count = 3;
    const cdEl = document.getElementById('countdown');
    cdEl.classList.remove('hidden');
    cdEl.textContent = count;

    const timer = setInterval(() => {
        count--;
        if (count > 0) {
            cdEl.textContent = count;
            cdEl.style.animation = 'none';
            cdEl.offsetHeight;
            cdEl.style.animation = 'countPulse 0.6s ease';
        } else {
            clearInterval(timer);
            cdEl.classList.add('hidden');
            doCapture();
        }
    }, 1000);
}

function doCapture() {
    // Flash
    const flash = document.getElementById('flash');
    flash.classList.add('active');
    setTimeout(() => flash.classList.remove('active'), 350);

    playShutter();

    // Capture from video
    captureCanvas.width = video.videoWidth;
    captureCanvas.height = video.videoHeight;

    captureCtx.save();
    captureCtx.translate(captureCanvas.width, 0);
    captureCtx.scale(-1, 1);
    if (currentFilter !== 'none') {
        captureCtx.filter = currentFilter;
    }
    captureCtx.drawImage(video, 0, 0);
    captureCtx.restore();

    const dataUrl = captureCanvas.toDataURL('image/png');
    capturedDataUrls.push(dataUrl);

    const img = new Image();
    img.onload = () => {
        capturedPhotos.push(img);
        updateCaptureTitle();
        renderPreview();

        if (capturedPhotos.length >= selectedFrame.numPhotos) {
            // Đã chụp đủ
            document.getElementById('btnReset').classList.remove('hidden');
            document.getElementById('btnCapture').disabled = true;
            isCapturing = false;

            // Tự động chuyển sang step 3 sau 1.5s
            setTimeout(() => {
                renderFinalResult();
                goToStep(3);
            }, 1500);
        } else {
            isCapturing = false;
            document.getElementById('btnCapture').disabled = false;
        }
    };
    img.src = dataUrl;
}

function resetCapture() {
    capturedPhotos = [];
    capturedDataUrls = [];
    isCapturing = false;
    updateCaptureTitle();
    renderPreview();
    document.getElementById('btnReset').classList.add('hidden');
    document.getElementById('btnCapture').disabled = false;
}

// ============================================================
//  RENDER PREVIEW (bên phải camera)
// ============================================================
function renderPreview() {
    const canvas = document.getElementById('previewCanvas');
    const frame = selectedFrame;
    const n = frame.numPhotos;
    const size = frame.getSize(n);

    canvas.width = size.w;
    canvas.height = size.h;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, size.w, size.h);

    // Dùng ảnh đã chụp + placeholder cho ảnh chưa chụp
    const photos = [];
    for (let i = 0; i < n; i++) {
        if (capturedPhotos[i]) {
            photos.push(capturedPhotos[i]);
        } else {
            photos.push(createPlaceholder());
        }
    }

    setTimeout(() => {
        frame.render(ctx, size.w, size.h, photos);
    }, 50);
}

// ============================================================
//  STEP 3: KẾT QUẢ
// ============================================================
function renderFinalResult() {
    const canvas = document.getElementById('resultCanvas');
    const frame = selectedFrame;
    const n = frame.numPhotos;
    const size = frame.getSize(n);

    canvas.width = size.w;
    canvas.height = size.h;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, size.w, size.h);

    frame.render(ctx, size.w, size.h, capturedPhotos);

    // Lưu vào gallery
    const dataUrl = canvas.toDataURL('image/png');
    gallery.push({
        data: dataUrl,
        time: new Date().toLocaleString('vi-VN'),
        id: Date.now()
    });
    renderGallery();
}

function downloadResult() {
    const canvas = document.getElementById('resultCanvas');
    const link = document.createElement('a');
    link.download = 'photobooth_' + Date.now() + '.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
}

function retakePhotos() {
    capturedPhotos = [];
    capturedDataUrls = [];
    goToStep(2);
}

// ============================================================
//  GALLERY
// ============================================================
function renderGallery() {
    const container = document.getElementById('gallery');
    container.innerHTML = '';
    gallery.slice().reverse().forEach(item => {
        const div = document.createElement('div');
        div.className = 'gallery-item';
        div.innerHTML = `
            <img src="${item.data}" alt="Photo">
            <button class="gi-dl" onclick="downloadGalleryItem('${item.id}')">💾</button>
        `;
        container.appendChild(div);
    });
}

function downloadGalleryItem(id) {
    const item = gallery.find(g => g.id == id);
    if (!item) return;
    const link = document.createElement('a');
    link.download = 'photobooth_' + id + '.png';
    link.href = item.data;
    link.click();
}

// ============================================================
//  FRAME DESIGNER (MODAL THIẾT KẾ KHUNG)
// ============================================================
function openDesigner() {
    document.getElementById('designerModal').classList.add('active');
    dUpdate();
}

function closeDesigner() {
    document.getElementById('designerModal').classList.remove('active');
}

function dSetLayout(n, btn) {
    designerState.numPhotos = n;
    document.querySelectorAll('.lo-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    dUpdate();
}

function dSetDeco(deco, btn) {
    designerState.deco = deco;
    document.querySelectorAll('.dc-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    dUpdate();
}

function dUpdate() {
    // Đọc giá trị từ form
    const s = designerState;
    s.bg1 = document.getElementById('dBg1').value;
    s.bg2 = document.getElementById('dBg2').value;
    s.gradient = document.getElementById('dGradient').checked;
    s.borderColor = document.getElementById('dBorder').value;
    s.borderWidth = parseInt(document.getElementById('dBorderW').value);
    s.radius = parseInt(document.getElementById('dRadius').value);
    s.title = document.getElementById('dTitle').value;
    s.titleColor = document.getElementById('dTitleColor').value;
    s.footer = document.getElementById('dFooter').value;
    s.footerColor = document.getElementById('dFooterColor').value;

    document.getElementById('dBorderWVal').textContent = s.borderWidth + 'px';
    document.getElementById('dRadiusVal').textContent = s.radius + 'px';

    // Render preview
    const canvas = document.getElementById('designerCanvas');
    const n = s.numPhotos;

    const W = 400;
    const pad = 30;
    const gap = 12;
    const titleH = s.title ? 55 : 15;
    const footH = s.footer ? 45 : 20;
    const photoW = W - pad * 2;
    const photoH = 200;
    const H = pad * 2 + titleH + footH + n * photoH + (n - 1) * gap;

    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // Background
    if (s.gradient) {
        const grad = ctx.createLinearGradient(0, 0, 0, H);
        grad.addColorStop(0, s.bg1);
        grad.addColorStop(1, s.bg2);
        ctx.fillStyle = grad;
    } else {
        ctx.fillStyle = s.bg1;
    }
    ctx.fillRect(0, 0, W, H);

    // Photos
    const placeholders = [];
    for (let i = 0; i < n; i++) placeholders.push(createPlaceholder());

    setTimeout(() => {
        placeholders.forEach((img, i) => {
            const y = pad + titleH + i * (photoH + gap);

            // Border
            if (s.borderWidth > 0) {
                ctx.fillStyle = s.borderColor;
                roundRectFill(ctx,
                    pad - s.borderWidth,
                    y - s.borderWidth,
                    photoW + s.borderWidth * 2,
                    photoH + s.borderWidth * 2,
                    s.radius + 2
                );
            }

            // Photo
            ctx.save();
            roundRect(ctx, pad, y, photoW, photoH, s.radius);
            ctx.clip();
            drawCover(ctx, img, pad, y, photoW, photoH);
            ctx.restore();
        });

        // Decorations
        drawDecorations(ctx, W, H, s.deco);

        // Title
        if (s.title) {
            ctx.fillStyle = s.titleColor;
            ctx.font = 'bold 24px "Dancing Script", cursive';
            ctx.textAlign = 'center';
            ctx.fillText(s.title, W / 2, pad + 32);
        }

        // Footer
        if (s.footer) {
            ctx.fillStyle = s.footerColor;
            ctx.font = '12px Poppins, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(s.footer, W / 2, H - 16);
        }
    }, 100);
}

function drawDecorations(ctx, W, H, deco) {
    if (deco === 'none') return;

    const decoMap = {
        hearts: ['❤️', '💕', '💖', '💗', '💝'],
        stars: ['⭐', '🌟', '✨', '💫'],
        confetti: ['🎊', '🎉', '🎈', '🎀'],
        sparkles: ['✨', '💎', '🔮', '⚡'],
        flowers: ['🌸', '🌺', '🌼', '🌷', '🌻']
    };

    const emojis = decoMap[deco] || [];
    ctx.font = '16px serif';

    for (let i = 0; i < 18; i++) {
        ctx.globalAlpha = 0.3 + Math.random() * 0.5;
        const emoji = emojis[Math.floor(Math.random() * emojis.length)];
        ctx.fillText(emoji, Math.random() * W, Math.random() * H);
    }
    ctx.globalAlpha = 1;
}

// ============================================================
//  LƯU KHUNG TỪ DESIGNER
// ============================================================
function saveDesignerFrame() {
    const s = { ...designerState };

    const customFrame = {
        id: 'custom-' + Date.now(),
        name: s.title || 'Custom Frame',
        desc: 'Khung tự thiết kế',
        numPhotos: s.numPhotos,
        render(ctx, W, H, photos) {
            // Background
            if (s.gradient) {
                const grad = ctx.createLinearGradient(0, 0, 0, H);
                grad.addColorStop(0, s.bg1);
                grad.addColorStop(1, s.bg2);
                ctx.fillStyle = grad;
            } else {
                ctx.fillStyle = s.bg1;
            }
            ctx.fillRect(0, 0, W, H);

            const pad = 30, gap = 12;
            const titleH = s.title ? 55 : 15;
            const footH = s.footer ? 45 : 20;
            const photoW = W - pad * 2;
            const photoH = (H - pad * 2 - titleH - footH - gap * (photos.length - 1)) / photos.length;

            photos.forEach((img, i) => {
                const y = pad + titleH + i * (photoH + gap);
                if (s.borderWidth > 0) {
                    ctx.fillStyle = s.borderColor;
                    roundRectFill(ctx,
                        pad - s.borderWidth, y - s.borderWidth,
                        photoW + s.borderWidth * 2, photoH + s.borderWidth * 2,
                        s.radius + 2
                    );
                }
                ctx.save();
                roundRect(ctx, pad, y, photoW, photoH, s.radius);
                ctx.clip();
                drawCover(ctx, img, pad, y, photoW, photoH);
                ctx.restore();
            });

            drawDecorations(ctx, W, H, s.deco);

            if (s.title) {
                ctx.fillStyle = s.titleColor;
                ctx.font = 'bold 24px "Dancing Script", cursive';
                ctx.textAlign = 'center';
                ctx.fillText(s.title, W / 2, pad + 32);
            }

            if (s.footer) {
                ctx.fillStyle = s.footerColor;
                ctx.font = '12px Poppins, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(s.footer, W / 2, H - 16);
            } else {
                ctx.fillStyle = '#999';
                ctx.font = '11px Poppins, sans-serif';
                ctx.textAlign = 'center';
                ctx.fillText(new Date().toLocaleDateString('vi-VN'), W / 2, H - 16);
            }
        },
        getSize(n) {
            return { w: 450, h: 200 + n * 260 };
        }
    };

    FRAMES.push(customFrame);
    renderFrameGrid();
    closeDesigner();

    // Auto select
    selectedFrame = customFrame;
    setTimeout(() => {
        const card = document.querySelector(`.frame-card[data-id="${customFrame.id}"]`);
        if (card) {
            card.classList.add('selected');
            card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }, 200);
}

// ============================================================
//  UPLOAD KHUNG ẢNH (PNG)
// ============================================================
function handleUploadFrame(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (ev) {
        const frameImg = new Image();
        frameImg.onload = function () {
            const uploadFrame = {
                id: 'upload-' + Date.now(),
                name: file.name.replace(/\.\w+$/, ''),
                desc: 'Khung upload',
                numPhotos: 1,
                _frameImg: frameImg,
                render(ctx, W, H, photos) {
                    // Vẽ ảnh chụp ở giữa
                    if (photos[0]) {
                        drawCover(ctx, photos[0], 0, 0, W, H);
                    }
                    // Vẽ khung overlay lên trên
                    ctx.drawImage(this._frameImg, 0, 0, W, H);
                },
                getSize(n) {
                    return { w: frameImg.naturalWidth || 450, h: frameImg.naturalHeight || 600 };
                }
            };

            FRAMES.push(uploadFrame);
            renderFrameGrid();
        };
        frameImg.src = ev.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
}

// ============================================================
//  PHÍM TẮT
// ============================================================
document.addEventListener('keydown', (e) => {
    if (e.code === 'Space') {
        e.preventDefault();
        const btn = document.getElementById('btnCapture');
        if (btn && !btn.disabled && !document.getElementById('step2').classList.contains('hidden')) {
            captureNext();
        }
    }
    if (e.code === 'Escape') {
        closeDesigner();
    }
});

// ============================================================
//  KHỞI TẠO
// ============================================================
window.addEventListener('DOMContentLoaded', () => {
    video = document.getElementById('video');
    captureCanvas = document.getElementById('captureCanvas');
    captureCtx = captureCanvas ? captureCanvas.getContext('2d') : null;
    renderFrameGrid();
    goToStep(1);
});