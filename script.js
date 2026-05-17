document.addEventListener('DOMContentLoaded', () => {

    const slidesData = [
        { type: 'intro', title: 'Happy Birthday My Love 💖' },
        { type: 'photo', image: 'images/photo7.jpg', caption: 'My favorite smile in the world 😍', fallback: 'https://picsum.photos/seed/slide1/800/1200' },
        { type: 'photo', image: 'images/photo4.jpg', caption: 'You make every day brighter ☀️', fallback: 'https://picsum.photos/seed/slide2/800/1200' },
        { type: 'photo', image: 'images/photo6.jpg', caption: 'My person, my love, my everything 💕', fallback: 'https://picsum.photos/seed/slide3/800/1200' },
        { type: 'photo', image: 'images/photo5.jpg', caption: 'The most beautiful soul I know 🌸', fallback: 'https://picsum.photos/seed/slide4/800/1200' },
        { type: 'final', title: 'Happy Birthday My Love 🎂', message: "You light up my world in ways words can never describe. Today is YOUR day feel as special as you make me feel every single day. I love you more than you'll ever know. 💖" }
    ];

    let currentSlide = 0;
    const slideshowContainer = document.getElementById('slideshow-container');
    let isTyping = false;
    let typeWriterTimeout = null;
    let showFireworks = false;
    const clickHint = document.getElementById('click-hint');

    // Build DOM for slides
    slidesData.forEach((slide, index) => {
        const slideEl = document.createElement('div');
        slideEl.className = `slide ${index === 0 ? 'active' : ''}`;
        slideEl.id = `slide-${index}`;

        if (slide.type === 'intro') {
            slideEl.innerHTML = `
                <div class="slide-content">
                    <div class="text-pill">
                        <h1 class="glowing-title intro-title">${slide.title}</h1>
                    </div>
                </div>
            `;
        } else if (slide.type === 'photo') {
            slideEl.innerHTML = `
                <div class="slide-bg-solid"></div>
                <img class="slide-bg-blur" src="${slide.image}" onerror="this.onerror=null; this.src='${slide.fallback}';">
                <img class="slide-bg main-bg-img" src="${slide.image}" onerror="this.onerror=null; this.src='${slide.fallback}';">
                <div class="slide-overlay"></div>
                <div class="slide-content">
                    <div class="text-pill">
                        <h2 class="caption-text" id="caption-${index}"></h2>
                    </div>
                </div>
            `;
        } else if (slide.type === 'final') {
            slideEl.innerHTML = `
                <div class="slide-content">
                    <div class="glass-panel">
                        <h1 class="glowing-title final-title">${slide.title}</h1>
                        <p class="message-text" id="final-message"></p>
                    </div>
                </div>
            `;
        }
        slideshowContainer.appendChild(slideEl);
    });

    function typeWriter(element, text, speed = 60, callback) {
        isTyping = true;
        element.innerHTML = '<span class="cursor"></span>';
        let i = 0;
        
        function type() {
            if (i < text.length) {
                element.innerHTML = text.substring(0, i + 1) + '<span class="cursor"></span>';
                i++;
                typeWriterTimeout = setTimeout(type, speed);
            } else {
                isTyping = false;
                if (callback) callback();
            }
        }
        type();
    }

    function revealAlbum() {
        clickHint.textContent = "Scroll down for our memories ⬇️";
        showFireworks = true;
        document.body.style.overflowY = 'auto';
        document.getElementById('album-section').style.display = 'block';
    }

    function triggerSlideAnimations(index) {
        const slide = slidesData[index];
        if (slide.type === 'photo') {
            const captionEl = document.getElementById(`caption-${index}`);
            captionEl.innerHTML = ''; 
            setTimeout(() => {
                typeWriter(captionEl, slide.caption, 50);
            }, 800); 
        } else if (slide.type === 'final') {
            const messageEl = document.getElementById('final-message');
            messageEl.innerHTML = '';
            setTimeout(() => {
                typeWriter(messageEl, slide.message, 40, () => {
                    revealAlbum();
                });
            }, 800);
        }
    }

    // Advance Slideshow / Handle Clicks
    const slideWrapper = document.getElementById('slideshow-wrapper');
    let lastInteraction = 0;

    function handleAdvance(e) {
        const now = Date.now();
        if (now - lastInteraction < 300) return; // Ignore double fires
        lastInteraction = now;

        if (isTyping) {
            // Instant finish typing
            clearTimeout(typeWriterTimeout);
            const slide = slidesData[currentSlide];
            let element, text;
            if (slide.type === 'photo') {
                element = document.getElementById(`caption-${currentSlide}`);
                text = slide.caption;
            } else if (slide.type === 'final') {
                element = document.getElementById('final-message');
                text = slide.message;
                revealAlbum();
            }
            if (element && text) {
                element.innerHTML = text + '<span class="cursor"></span>';
            }
            isTyping = false;
        } else {
            // Advance to next slide if not at the end
            if (currentSlide < slidesData.length - 1) {
                document.getElementById(`slide-${currentSlide}`).classList.remove('active');
                currentSlide++;
                const nextSlideEl = document.getElementById(`slide-${currentSlide}`);
                nextSlideEl.classList.add('active');

                // Reset float animation for the new slide's photo
                const nextImg = nextSlideEl.querySelector('.slide-bg');
                if (nextImg) {
                    nextImg.classList.remove('main-bg-img');
                    void nextImg.offsetWidth; // force reflow
                    nextImg.classList.add('main-bg-img');
                }

                triggerSlideAnimations(currentSlide);
            }
        }
    }

    slideWrapper.addEventListener('click', handleAdvance);
    slideWrapper.addEventListener('touchstart', handleAdvance, {passive: true});

    // --- Album Intersection Observer ---
    const observerOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    };
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.fade-in-element').forEach(el => {
        observer.observe(el);
    });

    // --- Restart Button ---
    const restartBtn = document.getElementById('restart-btn');
    if (restartBtn) {
        restartBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            
            setTimeout(() => {
                document.getElementById(`slide-${currentSlide}`).classList.remove('active');
                currentSlide = 0;
                document.getElementById(`slide-0`).classList.add('active');
                
                document.getElementById('album-section').style.display = 'none';
                document.body.style.overflowY = 'hidden';
                showFireworks = false;
                
                clickHint.textContent = "Tap anywhere to continue...";
                clickHint.style.display = 'block';
                
                clearTimeout(typeWriterTimeout);
                isTyping = false;
                
                slidesData.forEach((slide, index) => {
                    if (slide.type === 'photo') {
                        document.getElementById(`caption-${index}`).innerHTML = '';
                    } else if (slide.type === 'final') {
                        document.getElementById('final-message').innerHTML = '';
                    }
                });

                document.querySelectorAll('.fade-in-element').forEach(el => {
                    el.classList.remove('visible');
                    observer.observe(el);
                });
            }, 600);
        });
    }

    // --- Sparkle Trail ---
    const sparkleContainer = document.getElementById('sparkle-container');
    document.addEventListener('mousemove', (e) => {
        if (window.innerWidth <= 768) return; // Disable on touch/mobile
        if (Math.random() > 0.4) return;
        const sparkle = document.createElement('div');
        sparkle.classList.add('sparkle');
        const offsetX = (Math.random() - 0.5) * 15;
        const offsetY = (Math.random() - 0.5) * 15;
        
        // Use clientX/Y because container is fixed
        sparkle.style.left = `${e.clientX + offsetX}px`;
        sparkle.style.top = `${e.clientY + offsetY}px`; 
        
        const colors = ['#fff', '#ffd700', '#ff007f', '#ff66b2'];
        const color = colors[Math.floor(Math.random() * colors.length)];
        sparkle.style.backgroundColor = color;
        sparkle.style.boxShadow = `0 0 10px ${color}, 0 0 20px ${color}`;
        
        sparkleContainer.appendChild(sparkle);
        setTimeout(() => sparkle.remove(), 1000);
    });

    // --- Floating Hearts ---
    const heartsContainer = document.getElementById('hearts-container');
    const heartSymbols = ['❤️', '💖', '💕', '💗', '💓'];
    
    let maxHearts = window.innerWidth <= 768 ? 8 : 15;
    let activeHearts = 0;
    
    window.addEventListener('resize', () => {
        maxHearts = window.innerWidth <= 768 ? 8 : 15;
    });

    function createHeart() {
        if (activeHearts >= maxHearts) return;
        activeHearts++;

        const heart = document.createElement('div');
        heart.classList.add('heart');
        heart.textContent = heartSymbols[Math.floor(Math.random() * heartSymbols.length)];
        
        const size = Math.random() * 1.5 + 0.5;
        const left = Math.random() * 100;
        const duration = Math.random() * 5 + 5;
        const delay = Math.random() * 5;

        heart.style.left = `${left}vw`;
        heart.style.fontSize = `${size}rem`;
        heart.style.animationDuration = `${duration}s`;
        heart.style.animationDelay = `${delay}s`;

        heartsContainer.appendChild(heart);
        setTimeout(() => {
            heart.remove();
            activeHearts--;
        }, (duration + delay) * 1000);
    }
    setInterval(createHeart, 800);
    for(let i=0; i<15; i++) createHeart();

    // --- Canvas Twinkling Stars & Fireworks ---
    const canvas = document.getElementById('bgCanvas');
    const ctx = canvas.getContext('2d');
    
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // Twinkling Stars
    class Star {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height;
            this.size = Math.random() * 1.5;
            this.alpha = Math.random();
            this.alphaChange = (Math.random() * 0.02) + 0.005;
        }
        update() {
            this.alpha += this.alphaChange;
            if (this.alpha >= 1 || this.alpha <= 0) {
                this.alphaChange = -this.alphaChange;
            }
        }
        draw() {
            ctx.save();
            ctx.globalAlpha = Math.max(0, Math.min(1, this.alpha));
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = '#fff';
            ctx.fill();
            ctx.restore();
        }
    }

    const stars = [];
    for (let i = 0; i < 150; i++) stars.push(new Star());

    // Firework Particles
    class Particle {
        constructor(x, y, color) {
            this.x = x;
            this.y = y;
            this.color = color;
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 6 + 2;
            this.vx = Math.cos(angle) * speed;
            this.vy = Math.sin(angle) * speed;
            this.friction = 0.95;
            this.gravity = 0.02;
            this.alpha = 1;
            this.decay = Math.random() * 0.015 + 0.015;
            this.size = Math.random() * 2 + 1;
        }
        update() {
            this.vx *= this.friction;
            this.vy *= this.friction;
            this.vy += this.gravity;
            this.x += this.vx;
            this.y += this.vy;
            this.alpha -= this.decay;
        }
        draw() {
            ctx.save();
            ctx.globalAlpha = this.alpha;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.shadowBlur = 10;
            ctx.shadowColor = this.color;
            ctx.fill();
            ctx.restore();
        }
    }

    let particles = [];
    const colors = ['#ff007f', '#ffd700', '#ff66b2', '#ffffff', '#00ffff'];

    function createExplosion(x, y) {
        const count = window.innerWidth <= 768 ? 30 : 60;
        for (let i = 0; i < count; i++) {
            const color = colors[Math.floor(Math.random() * colors.length)];
            particles.push(new Particle(x, y, color));
        }
    }

    setInterval(() => {
        if (showFireworks) {
            const x = Math.random() * canvas.width;
            const y = Math.random() * (canvas.height * 0.6);
            createExplosion(x, y);
        }
    }, 1200);

    function animate() {
        requestAnimationFrame(animate);
        
        ctx.fillStyle = 'rgba(11, 0, 20, 0.2)'; 
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        stars.forEach(star => {
            star.update();
            star.draw();
        });

        for (let i = particles.length - 1; i >= 0; i--) {
            particles[i].update();
            particles[i].draw();
            if (particles[i].alpha <= 0) {
                particles.splice(i, 1);
            }
        }
    }
    
    animate();
});
