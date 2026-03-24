const app = document.getElementById("app");
const flowerBtn = document.getElementById("flowerBtn");
const replayBtn = document.getElementById("replayBtn");
const blowBtn = document.getElementById("blowBtn");
const microMsg = document.getElementById("microMsg");

const canvas = document.getElementById("confetti");
const ctx = canvas.getContext("2d", { alpha: true });

// ...existing code...

let W = 0, H = 0;
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = Math.floor(window.innerWidth * dpr);
  H = Math.floor(window.innerHeight * dpr);
  canvas.width = W;
  canvas.height = H;
  canvas.style.width = window.innerWidth + "px";
  canvas.style.height = window.innerHeight + "px";
  ctx.setTransform(1,0,0,1,0,0);
}
window.addEventListener("resize", resize, { passive: true });
resize();

function openCard() {
  app.dataset.state = "open";
  // velas encendidas al abrir
  app.dataset.candles = "on";
  microMsg.textContent = "Pide un deseo…";
  fireConfetti(140, true);
}

flowerBtn.addEventListener("click", openCard);

blowBtn.addEventListener("click", () => {
  if (app.dataset.candles === "off") {
    microMsg.textContent = "Ya están apagadas. ¿Otra vez? (Repetir confeti)";
    return;
  }
  app.dataset.candles = "off";
  microMsg.textContent = "Listo. Tu deseo ya va en camino.";
  fireConfetti(90);
});

replayBtn.addEventListener("click", () => {
  fireConfetti(140);
});

musicBtn.addEventListener("click", async () => {
  // En móvil, el audio debe iniciarse por gesto del usuario (esto cuenta).
  try {
    if (bgm.paused) {
      await bgm.play();
      musicBtn.setAttribute("aria-pressed", "true");
      musicText.textContent = "Música: encendida";
    } else {
      bgm.pause();
      musicBtn.setAttribute("aria-pressed", "false");
      musicText.textContent = "Música: apagada";
    }
  } catch (e) {
    musicText.textContent = "Música: no disponible (agrega assets/song.mp3)";
  }
});

// ---- Confetti (ligero, sin librerías) ----
let particles = [];
let animId = null;
let lastTs = 0;

function rand(min, max){ return Math.random() * (max - min) + min; }

function makeParticle() {
  const colors = ["#e889b7", "#f4bfd8", "#d8c7f7", "#90cddd", "#c4eedf", "#fff3dc"];
  const size = rand(7, 13);
  return {
    x: rand(0, W),
    y: rand(-H * 0.2, 0),
    vx: rand(-2.6, 2.6),
    vy: rand(2.8, 6.8),
    g: rand(0.03, 0.08),
    rot: rand(0, Math.PI),
    vr: rand(-0.22, 0.22),
    size,
    color: colors[(Math.random() * colors.length) | 0],
    life: rand(1.2, 2.2), // seconds
    t: 0,
    shape: Math.random() < 0.55 ? "petal" : (Math.random() < 0.8 ? "rect" : "circle")
  };
}

function fireConfetti(count = 120) {
  // reset canvas visual
  canvas.classList.add("is-on");
  particles = [];
  for (let i = 0; i < count; i++) particles.push(makeParticle());

  if (animId) cancelAnimationFrame(animId);
  lastTs = performance.now();
  animId = requestAnimationFrame(tick);

  // auto-hide
  setTimeout(() => canvas.classList.remove("is-on"), 1200);
}

function tick(ts) {
  const dt = Math.min((ts - lastTs) / 1000, 0.033);
  lastTs = ts;

  ctx.clearRect(0, 0, W, H);

  particles = particles.filter(p => {
    p.t += dt;
    p.vy += p.g * W * 0.001; // scale gravity with screen a bit
    p.x += p.vx * W * 0.004;
    p.y += p.vy * H * 0.004;
    p.rot += p.vr;

    const alpha = Math.max(0, 1 - (p.t / p.life));
    ctx.globalAlpha = alpha;

    ctx.fillStyle = p.color;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);

    if (p.shape === "rect") {
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
    } else if (p.shape === "petal") {
      const w = p.size * 0.9;
      const h = p.size * 1.25;
      ctx.beginPath();
      ctx.moveTo(0, -h / 2);
      ctx.bezierCurveTo(w / 2, -h / 3, w / 2, h / 4, 0, h / 2);
      ctx.bezierCurveTo(-w / 2, h / 4, -w / 2, -h / 3, 0, -h / 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.size * 0.36, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // keep alive
    return p.t < p.life && p.y < H + 40;
  });

  ctx.globalAlpha = 1;

  if (particles.length > 0) {
    animId = requestAnimationFrame(tick);
  } else {
    ctx.clearRect(0, 0, W, H);
  }
}