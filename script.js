/* ─────────────────────────────────────────────────────────────
   SAWERIA DONATION ALERT — Particle System
   Spawns colourful confetti that burst outward on load,
   then drift down continuously until the card exits.
───────────────────────────────────────────────────────────── */

const canvas = document.getElementById('particles-canvas');
const ctx    = canvas.getContext('2d');

canvas.width  = window.innerWidth;
canvas.height = window.innerHeight;

// Resize canvas if window size changes
window.addEventListener('resize', () => {
  canvas.width  = window.innerWidth;
  canvas.height = window.innerHeight;
});

/* ── Config ─────────────────────────────────────────────── */
const COLORS = [
  '#ff0080', '#ff6a00', '#ffcd00',
  '#00ff88', '#00cfff', '#a855f7',
  '#ff4ecd', '#ffffff'
];

const SHAPES = ['circle', 'square', 'star'];

/* ── Particle class ─────────────────────────────────────── */
class Particle {
  constructor(burst = false) {
    if (burst) {
      // Burst from centre of screen
      this.x  = canvas.width  / 2 + (Math.random() - 0.5) * 300;
      this.y  = canvas.height / 2 + (Math.random() - 0.5) * 100;
      this.vx = (Math.random() - 0.5) * 14;
      this.vy = (Math.random() - 0.8) * 14;
    } else {
      // Drift from top edge
      this.x  = Math.random() * canvas.width;
      this.y  = -10;
      this.vx = (Math.random() - 0.5) * 1.5;
      this.vy = Math.random() * 1.8 + 0.6;
    }

    this.size    = Math.random() * 7 + 3;
    this.color   = COLORS[Math.floor(Math.random() * COLORS.length)];
    this.shape   = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    this.alpha   = 1;
    this.decay   = Math.random() * 0.012 + 0.006;
    this.gravity = 0.22;
    this.spin    = (Math.random() - 0.5) * 0.2;
    this.angle   = Math.random() * Math.PI * 2;
  }

  update() {
    this.vy    += this.gravity;
    this.x     += this.vx;
    this.y     += this.vy;
    this.vx    *= 0.98;
    this.angle += this.spin;
    this.alpha -= this.decay;
  }

  draw() {
    ctx.save();
    ctx.globalAlpha = Math.max(0, this.alpha);
    ctx.fillStyle   = this.color;
    ctx.shadowColor = this.color;
    ctx.shadowBlur  = 8;
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    if (this.shape === 'circle') {
      ctx.beginPath();
      ctx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
      ctx.fill();

    } else if (this.shape === 'square') {
      ctx.fillRect(
        -this.size / 2,
        -this.size / 2,
         this.size,
         this.size
      );

    } else {
      // 5-pointed star
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const ang = (i * 4 * Math.PI / 5) - Math.PI / 2;
        const r   = i % 2 === 0 ? this.size : this.size * 0.4;
        if (i === 0) {
          ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
        } else {
          ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
        }
      }
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }

  isDead() {
    return this.alpha <= 0 || this.y > canvas.height + 20;
  }
}

/* ── Particle pool ──────────────────────────────────────── */
let particles = [];

// First burst — triggered when card pops in
setTimeout(() => {
  for (let i = 0; i < 120; i++) {
    particles.push(new Particle(true));
  }
}, 600);

// Second burst — triggered when amount is revealed
setTimeout(() => {
  for (let i = 0; i < 60; i++) {
    particles.push(new Particle(true));
  }
}, 1450);

// Continuous drift rain
const driftTimer = setInterval(() => {
  if (particles.length < 160) {
    particles.push(new Particle(false));
  }
}, 120);

// Stop spawning when card exits (7 s)
setTimeout(() => clearInterval(driftTimer), 7000);

/* ── Render loop ────────────────────────────────────────── */
function loop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  particles = particles.filter(p => {
    p.update();
    p.draw();
    return !p.isDead();
  });

  requestAnimationFrame(loop);
}

loop();
