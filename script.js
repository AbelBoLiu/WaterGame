const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const skipsEl = document.getElementById('skips');
const restartBtn = document.getElementById('restart');

const W = canvas.width, H = canvas.height;
const waterY = Math.floor(H * 0.68);

let stone = null;
let dragging = false;
let aimStart = null;
let score = 0, skips = 0;

function reset() {
  stone = {
    x: 120,
    y: 120,
    r: 12,
    vx: 0,
    vy: 0,
    alive: true,
    thrown: false
  };
  score = 0; skips = 0;
  updateUI();
}

function updateUI(){ scoreEl.textContent = score; skipsEl.textContent = skips; }

function drawBackground(){
  // sky
  ctx.clearRect(0,0,W,H);
  ctx.fillStyle = '#dff7ff';
  ctx.fillRect(0,0,W,waterY);
  // water
  ctx.fillStyle = '#1e90ff';
  ctx.fillRect(0,waterY,W,H-waterY);
  // water line
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0,waterY); ctx.lineTo(W,waterY); ctx.stroke();
}

function drawStone(){
  if(!stone) return;
  ctx.fillStyle = '#666'; ctx.beginPath(); ctx.arc(stone.x, stone.y, stone.r, 0, Math.PI*2); ctx.fill();
}

function drawAim(){
  if(dragging && aimStart){
    ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 2; ctx.beginPath();
    ctx.moveTo(aimStart.x, aimStart.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
    // power indicator
    const dx = aimStart.x - mouse.x, dy = aimStart.y - mouse.y;
    const p = Math.min(1, Math.hypot(dx,dy)/150);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(aimStart.x-40, aimStart.y-60, 80*p, 8);
  }
}

const mouse = { x:0, y:0 };

function physics(dt){
  if(!stone || !stone.alive) return;
  if(!stone.thrown) return;
  const g = 1200; // px/s^2
  stone.vy += g * dt;
  stone.x += stone.vx * dt;
  stone.y += stone.vy * dt;

  // air drag
  stone.vx *= (1 - Math.min(0.02, dt*0.6));

  // water collision
  if(stone.y + stone.r >= waterY && stone.alive){
    // hit water
    if(Math.abs(stone.vy) > 160 && Math.abs(stone.vx) > 50){
      // create skip: invert vy with energy loss, reduce vx a bit
      stone.vy = -Math.abs(stone.vy) * 0.45;
      stone.vx *= 0.78;
      stone.y = waterY - stone.r - 2;
      skips += 1;
      score += 10;
    } else {
      // sink
      stone.alive = false;
      score += Math.max(0, Math.floor(stone.vx/10));
    }
    updateUI();
  }

  // out of bounds
  if(stone.x - stone.r > W || stone.y - stone.r > H || stone.x + stone.r < 0){ stone.alive = false; }
}

let last = null;
function loop(ts){
  if(!last) last = ts; const dt = (ts - last)/1000; last = ts;
  physics(dt);
  drawBackground();
  drawStone();
  drawAim();
  requestAnimationFrame(loop);
}

function isPointInStone(px,py){
  return Math.hypot(px-stone.x, py-stone.y) <= stone.r+4;
}

canvas.addEventListener('mousemove', e=>{
  const rect = canvas.getBoundingClientRect();
  mouse.x = e.clientX - rect.left; mouse.y = e.clientY - rect.top;
  if(dragging && aimStart){
    // update a visual; handled in drawAim
  }
});

// Touch support: map first touch to mouse-like coordinates
canvas.addEventListener('touchmove', e=>{
  e.preventDefault();
  const rect = canvas.getBoundingClientRect();
  const t = e.touches[0];
  if(!t) return;
  mouse.x = t.clientX - rect.left; mouse.y = t.clientY - rect.top;
}, { passive: false });

canvas.addEventListener('mousedown', e=>{
  const rect = canvas.getBoundingClientRect();
  const x = e.clientX - rect.left, y = e.clientY - rect.top;
  if(!stone) return;
  if(isPointInStone(x,y) && !stone.thrown){
    dragging = true; aimStart = { x: stone.x, y: stone.y };
  }
});

canvas.addEventListener('touchstart', e=>{
  e.preventDefault();
  const rect = canvas.getBoundingClientRect();
  const t = e.touches[0];
  if(!t || !stone) return;
  const x = t.clientX - rect.left, y = t.clientY - rect.top;
  // allow same behavior as mousedown
  if(isPointInStone(x,y) && !stone.thrown){
    dragging = true; aimStart = { x: stone.x, y: stone.y };
    mouse.x = x; mouse.y = y;
  }
}, { passive: false });

canvas.addEventListener('mouseup', e=>{
  if(dragging && aimStart && stone && !stone.thrown){
    dragging = false;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    const dx = aimStart.x - x, dy = aimStart.y - y;
    const power = Math.min(1.8, Math.hypot(dx,dy)/140);
    stone.vx = dx * 6 * power;
    stone.vy = dy * 6 * power;
    stone.thrown = true;
  }
  aimStart = null;
});

canvas.addEventListener('touchend', e=>{
  e.preventDefault();
  // use changedTouches to get last touch point
  const rect = canvas.getBoundingClientRect();
  const t = e.changedTouches[0];
  if(dragging && aimStart && stone && !stone.thrown && t){
    dragging = false;
    const x = t.clientX - rect.left, y = t.clientY - rect.top;
    const dx = aimStart.x - x, dy = aimStart.y - y;
    const power = Math.min(1.8, Math.hypot(dx,dy)/140);
    stone.vx = dx * 6 * power;
    stone.vy = dy * 6 * power;
    stone.thrown = true;
  }
  aimStart = null;
}, { passive: false });

canvas.addEventListener('touchcancel', e=>{
  // cancel dragging on touch interruption
  dragging = false; aimStart = null;
}, { passive: false });

restartBtn.addEventListener('click', ()=>{ reset(); });

// initial stone placement and animation
reset();
requestAnimationFrame(loop);
