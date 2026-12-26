
const maps = [
  {
    name: "Classic",
    bg: function(ctx, cameraX) {
      ctx.save();
      let grad=ctx.createLinearGradient(0,0,0,450);
      grad.addColorStop(0,"#87ceeb");
      grad.addColorStop(1,"#f0f8ff");
      ctx.fillStyle = grad;
      ctx.fillRect(0,0,800,450);
      ctx.beginPath();
      ctx.arc(75-cameraX*0.08,80,40+7*Math.sin(Date.now()/900),0,2*Math.PI);
      ctx.fillStyle="#fff78a";
      ctx.globalAlpha=0.91;
      ctx.shadowColor="#fffcb8";
      ctx.shadowBlur=28;
      ctx.fill();
      ctx.globalAlpha=1;
      ctx.shadowBlur=0;
      let t=Date.now()/6000;
      for(let i=0;i<4;++i){
        let x=100+150*i+30*Math.sin(t+i*2.2)-cameraX*0.2;
        let y=60+17*Math.cos(t+i*1.3);
        ctx.save();
        ctx.globalAlpha=0.6;
        ctx.beginPath();
        ctx.ellipse(x,y,30,18,0,0,2*Math.PI);
        ctx.ellipse(x+20,y+7,20,10,0,0,2*Math.PI);
        ctx.ellipse(x-15,y+5,14,9,0,0,2*Math.PI);
        ctx.fillStyle="#fff";
        ctx.fill();
        ctx.globalAlpha=1;
        ctx.restore();
      }
      ctx.restore();
    },
    platformColor: "#a77c4f",
    grassColor: "#50e550"
  },
  {
    name: "Winter",
    bg: function(ctx, cameraX) {
      ctx.save();
      ctx.fillStyle = "#b9e1ff";
      ctx.fillRect(0,0,800,450);
      ctx.fillStyle = "#fff";
      ctx.fillRect(0,410,800,40);
      for(let i=0;i<40;++i){
        let x = (i*20+Date.now()/15*i-cameraX*0.4)%800;
        let y = (i*31+Math.sin(Date.now()/400+i)*80+Date.now()/22)%450;
        ctx.beginPath();
        ctx.arc(x, y, 2+Math.abs(Math.sin(i+Date.now()/900)), 0, 2*Math.PI);
        ctx.fillStyle="#fff";
        ctx.globalAlpha=0.7;
        ctx.fill();
      }
      ctx.globalAlpha=1;
      ctx.restore();
    },
    platformColor: "#e0e0e0",
    grassColor: "#b4f8ff"
  },
  {
    name: "Desert",
    bg: function(ctx, cameraX) {
      let grad = ctx.createLinearGradient(0,0,0,450);
      grad.addColorStop(0,"#fadc92");
      grad.addColorStop(1,"#c97e41");
      ctx.fillStyle = grad;
      ctx.fillRect(0,0,800,450);
      ctx.beginPath();
      ctx.arc(700-cameraX*0.08,90,40+7*Math.sin(Date.now()/900),0,2*Math.PI);
      ctx.fillStyle="#ffe066";
      ctx.globalAlpha=0.85;
      ctx.shadowColor="#fffcb8";
      ctx.shadowBlur=23;
      ctx.fill();
      ctx.globalAlpha=1;
      ctx.shadowBlur=0;
      ctx.fillStyle = "#f7d87c";
      ctx.beginPath();
      ctx.moveTo(0,420); ctx.quadraticCurveTo(200,380,400,420);
      ctx.quadraticCurveTo(600,450,800,410);
      ctx.lineTo(800,450); ctx.lineTo(0,450); ctx.closePath();
      ctx.fill();
    },
    platformColor: "#c97e41",
    grassColor: "#eac66c"
  },
  {
    name: "Night",
    bg: function(ctx, cameraX) {
      ctx.save();
      let grad=ctx.createLinearGradient(0,0,0,450);
      grad.addColorStop(0,"#0e163b");
      grad.addColorStop(1,"#2a497a");
      ctx.fillStyle=grad;
      ctx.fillRect(0,0,800,450);
      for(let i=0;i<60;++i){
        let x = (i*43+Date.now()/33*i-cameraX*0.35)%800;
        let y = (i*63+Date.now()/27*i)%450;
        ctx.beginPath();
        ctx.arc(x, y, Math.random()<.7?1:2, 0, 2*Math.PI);
        ctx.fillStyle="#fff";
        ctx.globalAlpha=0.7+Math.sin(Date.now()/4000+i)*.2;
        ctx.fill();
      }
      ctx.globalAlpha=1;
      ctx.beginPath();
      ctx.arc(680-cameraX*0.08,90,36,0,2*Math.PI);
      ctx.fillStyle="#fffbd9";
      ctx.shadowColor="#fffde0";
      ctx.shadowBlur=18;
      ctx.fill();
      ctx.shadowBlur=0;
      ctx.restore();
    },
    platformColor: "#3a3a50",
    grassColor: "#8cc8e0"
  }
];

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const pauseBtn = document.getElementById('pauseBtn');
let keys = {}, score = 0, lives = 3, gravity = 0.45, jumpPower = -9.3, gameRunning = false;
let frameId = null;

function scheduleFrame() {
  if (frameId !== null) return;
  frameId = requestAnimationFrame(() => {
    frameId = null;
    update();
  });
}
let selectedMapIndex = 0, cameraX = 0, distance = 0;
let platforms = [], coins = [], enemies = [];
let player = { x: 50, y: 300, width: 30, height: 50, dx: 0, dy: 0, grounded: false, anim: 0 };

function renderMapList() {
  const mapList = document.getElementById('mapList');
  mapList.innerHTML = '';
  maps.forEach((m, idx) => {
    const btn = document.createElement('button');
    btn.className = 'map-option' + (idx===selectedMapIndex?' selected':'');
    btn.textContent = m.name;
    btn.onclick = () => {
      selectedMapIndex = idx;
      renderMapList();
    };
    btn.tabIndex = 0;
    mapList.appendChild(btn);
  });
}

function generateInitialPlatforms() {
  platforms = [];
  let x = 0;
  platforms.push({x, y: 400, width: 500, height: 50});
  x += 500;
  while (x < 2000) {
    let width = 80 + Math.random()*120;
    let height = 20;
    let y = 320+ Math.random()*80;
    platforms.push({x, y, width, height});
    x += width+80+Math.random()*80;
  }
}
function generatePlatformsIfNeeded() {
  let farthest = platforms[platforms.length-1].x + platforms[platforms.length-1].width;
  while (farthest < cameraX+1200) {
    let width = 80 + Math.random()*120;
    let height = 20;
    let lastY = platforms[platforms.length-1].y;
    let y = lastY + (Math.random()-0.5)*100;
    y = Math.max(140, Math.min(400, y));
    platforms.push({x: farthest+70+Math.random()*80, y, width, height});
    farthest = platforms[platforms.length-1].x + width;
  }
  while (platforms.length && platforms[0].x+platforms[0].width < cameraX-200) platforms.shift();
}
function generateCollectiblesAndEnemies() {
  let lastPlat = platforms[platforms.length-1];
  if (Math.random()<0.45) {
    coins.push({
      x: lastPlat.x + 25 + Math.random()*(lastPlat.width-50),
      y: lastPlat.y - 30 - Math.random()*30,
      width: 20, height: 20, anim: Math.random()*10
    });
  }
  if (Math.random()<0.33) {
    let type = Math.floor(Math.random()*3);
    let enemy = {
      type,
      x: lastPlat.x + 10 + Math.random()*(lastPlat.width-40),
      y: lastPlat.y - (type===2?60:30),
      width: 34, height: 34, dx: (type===1?1.5:1)*(Math.random()<0.5?-1:1), dir: 1,
      anim: Math.random()*100,
      baseY: lastPlat.y - (type===2?60:30),
      flyPhase: Math.random()*6.28
    };
    enemies.push(enemy);
  }
}
function cleanCoinsAndEnemies() {
  coins = coins.filter(c => c.x > cameraX-100);
  enemies = enemies.filter(e => e.x > cameraX-150 && e.x < cameraX+1000);
}

function resetGame() {
  generateInitialPlatforms();
  coins = [];
  enemies = [];
  player.x = 50; player.y = 300; player.dy = 0; player.dx = 0;
  score = 0; lives = 3; gameRunning = true;
  cameraX = 0; distance = 0;
  document.getElementById('gameOverScreen').classList.add('hidden');
  pauseBtn.textContent = "⏸ Pause";
  pauseBtn.classList.remove("paused");
  pauseBtn.style.display = "block";
  for(let i=1;i<platforms.length-2;++i){
    if (Math.random()<0.5) coins.push({
      x: platforms[i].x+platforms[i].width/2-10,
      y: platforms[i].y-35,
      width: 20, height: 20, anim: Math.random()*10
    });
    if (Math.random()<0.25) enemies.push({
      type:Math.floor(Math.random()*3),
      x: platforms[i].x+platforms[i].width/2-15,
      y: platforms[i].y-30,
      width: 34, height:34, dx:1.1*(Math.random()<0.5?-1:1), dir: 1, anim: Math.random()*100,
      baseY: platforms[i].y-30, flyPhase: Math.random()*6.28
    });
  }
  scheduleFrame();
}
function respawnFromStart() {
  generateInitialPlatforms();
  coins = [];
  enemies = [];
  player.x = 50; player.y = 300; player.dy = 0; player.dx = 0;
  cameraX = 0; distance = 0;
  for(let i=1;i<platforms.length-2;++i){
    if (Math.random()<0.5) coins.push({
      x: platforms[i].x+platforms[i].width/2-10,
      y: platforms[i].y-35,
      width: 20, height: 20, anim: Math.random()*10
    });
    if (Math.random()<0.25) enemies.push({
      type:Math.floor(Math.random()*3),
      x: platforms[i].x+platforms[i].width/2-15,
      y: platforms[i].y-30,
      width: 34, height:34, dx:1.1*(Math.random()<0.5?-1:1), dir: 1, anim: Math.random()*100,
      baseY: platforms[i].y-30, flyPhase: Math.random()*6.28
    });
  }
}
const touch = document.getElementById("touch");
let audio;
const effects = document.getElementById('effects');
try { effects.checked = localStorage.getItem('platformer.effects') !== 'off'; } catch {}
effects.addEventListener('change', () => {
  try { localStorage.setItem('platformer.effects', effects.checked ? 'on' : 'off'); } catch {}
});
function beep(hz) {
  if (!effects.checked || !audio || audio.state !== "running") return;
  const tone = audio.createOscillator();
  const gain = audio.createGain();
  tone.frequency.value = hz;
  gain.gain.setValueAtTime(.04, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(.001, audio.currentTime + .08);
  tone.connect(gain).connect(audio.destination);
  tone.start();
  tone.stop(audio.currentTime + .09);
}
function focusGame() {
  touch.hidden = false;
  canvas.tabIndex = -1;
  canvas.focus({preventScroll:true});
}
function startGame() {
  if (effects.checked && window.AudioContext && !audio) {
    try { audio = new AudioContext(); } catch { /* Silent play is supported. */ }
  }
  focusGame();
  document.getElementById('menu').classList.add('hidden');
  document.getElementById('settingsMenu').classList.add('hidden');
  pauseBtn.style.display = "block";
  resetGame();
}
function showGuide() {
  document.getElementById('menu').classList.add('hidden');
  document.getElementById('guide').classList.remove('hidden');
}
function showSettings() {
  document.getElementById('menu').classList.add('hidden');
  document.getElementById('settingsMenu').classList.remove('hidden');
  renderMapList();
}
function backToMenu() {
  document.getElementById('menu').classList.remove('hidden');
  document.getElementById('guide').classList.add('hidden');
  document.getElementById('pauseMenu').classList.add('hidden');
  document.getElementById('gameOverScreen').classList.add('hidden');
  document.getElementById('settingsMenu').classList.add('hidden');
  gameRunning = false; touch.hidden = true;
  keys = {};
  pauseBtn.style.display = "none";
}
function resumeGame() {
  focusGame();
  document.getElementById('pauseMenu').classList.add('hidden');
  pauseBtn.textContent = "⏸ Pause";
  pauseBtn.classList.remove("paused");
  gameRunning = true;
  scheduleFrame();
}
function togglePause() {
  if (!gameRunning) {
    resumeGame();
  } else {
    gameRunning = false; touch.hidden = true;
    keys = {};
    pauseBtn.textContent = "▶ Unpause";
    pauseBtn.classList.add("paused");
    document.getElementById('pauseMenu').classList.remove('hidden');
  }
}
function collide(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}
function drawPlayer(p, cameraX) {
  ctx.save();
  ctx.translate(p.x-cameraX + p.width/2, p.y + p.height/2);
  ctx.scale(1, 1);
  ctx.fillStyle = "#3df";
  ctx.fillRect(-12, -25, 24, 38);
  ctx.beginPath();
  ctx.arc(0, -30, 12, 0, 2 * Math.PI);
  ctx.closePath();
  ctx.fillStyle = "#fff";
  ctx.fill();
  ctx.fillStyle = "#0cf";
  ctx.fillRect(-5, -34, 4, 7);
  ctx.fillRect(1, -34, 4, 7);
  ctx.save();
  ctx.translate(-14, -10);
  ctx.rotate(Math.sin(Date.now()/180+p.anim)*0.3);
  ctx.fillStyle = "#7df";
  ctx.fillRect(0,0,7,23);
  ctx.restore();
  ctx.save();
  ctx.translate(14, -10);
  ctx.rotate(-Math.sin(Date.now()/180+p.anim)*0.3);
  ctx.fillStyle = "#7df";
  ctx.fillRect(-7,0,7,23);
  ctx.restore();
  ctx.save();
  ctx.translate(-7, 13);
  ctx.rotate(Math.sin(Date.now()/70-p.anim)*.12);
  ctx.fillStyle = "#0af";
  ctx.fillRect(0,0,6,18);
  ctx.restore();
  ctx.save();
  ctx.translate(7, 13);
  ctx.rotate(-Math.sin(Date.now()/70-p.anim)*.12);
  ctx.fillStyle = "#0af";
  ctx.fillRect(-6,0,6,18);
  ctx.restore();
  ctx.restore();
}
function drawCoin(c, cameraX) {
  ctx.save();
  ctx.translate(c.x-cameraX + c.width/2, c.y + c.height/2);
  ctx.rotate(Math.sin(Date.now()/300 + c.anim)*0.15);
  ctx.beginPath();
  ctx.arc(0,0,13,0,2*Math.PI);
  ctx.fillStyle = "gold";
  ctx.shadowColor = "#fffd";
  ctx.shadowBlur = 17;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#fff";
  ctx.stroke();
  ctx.font = "bold 15px Arial";
  ctx.fillStyle = "#ff8";
  ctx.fillText("★", -6, 5);
  ctx.restore();
}
function drawEnemy(e, cameraX) {
  ctx.save();
  ctx.translate(e.x-cameraX + e.width/2, e.y + e.height/2);
  if (e.type===0) {
    ctx.beginPath();
    ctx.arc(0,0,15,0,2*Math.PI);
    ctx.fillStyle = "#f33";
    ctx.shadowColor = "#f008";
    ctx.shadowBlur = 13;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.closePath();
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.arc(-5,-3,4,0,2*Math.PI);
    ctx.arc(5,-3,4,0,2*Math.PI);
    ctx.fill();
    ctx.fillStyle = "#000";
    ctx.beginPath();
    ctx.arc(-5,-3,2,0,2*Math.PI);
    ctx.arc(5,-3,2,0,2*Math.PI);
    ctx.fill();
    ctx.strokeStyle = "#000";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 6, 7, Math.PI*0.1, Math.PI*0.9, false);
    ctx.stroke();
  }
  else if (e.type===1) {
    ctx.beginPath();
    ctx.ellipse(0,0,17,13,0,0,2*Math.PI);
    ctx.fillStyle = "#2e6e25";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-5,-3,4,0,2*Math.PI);
    ctx.arc(5,-3,4,0,2*Math.PI);
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.fillStyle = "#000";
    ctx.arc(-5,-3,2,0,2*Math.PI);
    ctx.arc(5,-3,2,0,2*Math.PI);
    ctx.fill();
    ctx.strokeStyle = "#075";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-5,-7); ctx.lineTo(-10,-14);
    ctx.moveTo(5,-7); ctx.lineTo(10,-14);
    ctx.stroke();
    ctx.strokeStyle = "#164c16";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10,10); ctx.lineTo(-16,18);
    ctx.moveTo(10,10); ctx.lineTo(16,18);
    ctx.stroke();
  }
  else if (e.type===2) {
    ctx.save();
    ctx.rotate(Math.sin(Date.now()/250+e.anim)*0.2);
    ctx.beginPath();
    ctx.ellipse(0,0,18,11,0,0,2*Math.PI);
    ctx.fillStyle = "#4ad4fa";
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.arc(-4,-2,3,0,2*Math.PI);
    ctx.arc(4,-2,3,0,2*Math.PI);
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.fillStyle = "#015";
    ctx.beginPath();
    ctx.arc(-4,-2,1.4,0,2*Math.PI);
    ctx.arc(4,-2,1.4,0,2*Math.PI);
    ctx.fill();
    ctx.save();
    ctx.globalAlpha=0.5+0.2*Math.sin(Date.now()/110+e.anim);
    ctx.beginPath();
    ctx.ellipse(-10,-5,7,18,Math.PI/5,0,2*Math.PI);
    ctx.ellipse(10,-5,7,18,-Math.PI/5,0,2*Math.PI);
    ctx.fillStyle="#6cf";
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
function drawPlatform(p, cameraX) {
  let grad = ctx.createLinearGradient(p.x-cameraX, p.y, p.x-cameraX, p.y + p.height);
  grad.addColorStop(0, maps[selectedMapIndex].platformColor);
  grad.addColorStop(0.3, "#6d4c1e");
  grad.addColorStop(1, "#3a250d");
  ctx.fillStyle = grad;
  ctx.fillRect(p.x-cameraX, p.y, p.width, p.height);
  ctx.fillStyle = maps[selectedMapIndex].grassColor;
  ctx.fillRect(p.x-cameraX, p.y-7, p.width, 10);
  for(let i=0; i<p.width; i+=16)
    ctx.fillRect(p.x-cameraX+i+5, p.y-7, 4, Math.random()*7+2);
}
function update() {
  if (!gameRunning) return;
  cameraX = Math.max(0, player.x-130);
  maps[selectedMapIndex].bg(ctx, cameraX);
  generatePlatformsIfNeeded();
  if (platforms.length<35) generateCollectiblesAndEnemies();
  cleanCoinsAndEnemies();

  player.dy += gravity;
  player.grounded = false;
  if (keys["ArrowLeft"] || keys["a"]) {
    player.dx = -3.4;
    player.anim += 0.16;
  } else if (keys["ArrowRight"] || keys["d"]) {
    player.dx = 4.2;
    player.anim += 0.16;
  } else {
    player.dx = 2.8;
    player.anim += 0.09;
  }
  player.x += player.dx;
  player.y += player.dy;

  // Check if player fell off the map
  if (player.y > 500) {
    lives--;
    if (lives <= 0) {
      gameRunning = false; touch.hidden = true;
      document.getElementById('finalScore').textContent = `Distance: ${Math.floor(distance/20)}  Score: ${score}`;
      document.getElementById('gameOverScreen').classList.remove('hidden');
      pauseBtn.style.display = "none";
      return;
    } else {
      respawnFromStart();
      return scheduleFrame();
    }
  }

  for (const p of platforms) {
    if (collide(player, p) && player.dy > 0) {
      player.y = p.y - player.height;
      player.dy = 0;
      player.grounded = true;
    }
    drawPlatform(p, cameraX);
  }
  for (let i=coins.length-1;i>=0;--i) {
    let c = coins[i];
    drawCoin(c, cameraX);
    if (collide(player, c)) {
      beep(880);
      score+=5;
      coins.splice(i,1);
    }
  }
  for (let i=enemies.length-1;i>=0;--i) {
    let e = enemies[i];
    if (e.type===0) {
      e.x += e.dx;
      let plat = platforms.find(p => e.x+e.width/2>p.x && e.x+e.width/2<p.x+p.width && Math.abs(e.y+e.height-p.y)<15);
      if (!plat) e.dx*=-1;
      else if (e.x < plat.x) {e.x = plat.x; e.dx*=-1;}
      else if (e.x+e.width > plat.x+plat.width) {e.x=plat.x+plat.width-e.width; e.dx*=-1;}
    } else if (e.type===1) {
      e.x += e.dx;
      e.anim += 0.11;
      if (Math.abs(Math.sin(e.anim/10))>0.96 && Math.random()<0.08) e.dy = -7.5;
      e.dy = (e.dy||0) + gravity;
      e.y += e.dy;
      let plat = platforms.find(p => e.x+e.width/2>p.x && e.x+e.width/2<p.x+p.width && e.y+e.height>p.y && e.y+e.height<p.y+22);
      if (plat && (e.dy||0)>0) { e.y = plat.y-e.height; e.dy = 0; }
      if (plat && (e.x < plat.x || e.x+e.width > plat.x+plat.width)) e.dx*=-1;
    } else if (e.type===2) {
      e.x += 2*Math.sin(e.flyPhase+Date.now()/900);
      e.y = e.baseY + 32*Math.sin(e.flyPhase+Date.now()/520);
    }
    drawEnemy(e, cameraX);
    if (collide(player, e)) {
      lives--;
      if (lives <= 0) {
        gameRunning = false; touch.hidden = true;
        document.getElementById('finalScore').textContent = `Distance: ${Math.floor(distance/20)}  Score: ${score}`;
        document.getElementById('gameOverScreen').classList.remove('hidden');
        pauseBtn.style.display = "none";
        return;
      } else {
        respawnFromStart();
        return scheduleFrame();
      }
    }
  }
  drawPlayer(player, cameraX);
  ctx.font = "bold 22px Arial";
  ctx.fillStyle = "#fff";
  ctx.shadowColor = "#000c";
  ctx.shadowBlur = 3;
  ctx.fillText(`Score: ${score}`, 20, 38);
  ctx.fillText(`Lives: ${lives}`, 20, 65);
  ctx.fillText(`Dist: ${Math.floor(distance/20)}`, 20, 92);
  ctx.shadowBlur = 0;
  if (cameraX<500) {
    ctx.save();
    ctx.translate(700-cameraX+15, 300+50);
    ctx.fillStyle = "#bfc1c8";
    ctx.fillRect(-15, -50, 30, 100);
    ctx.fillStyle = "#7df";
    ctx.fillRect(-17, -52, 34, 16);
    ctx.fillStyle = "#fff";
    ctx.fillRect(-10, 25, 20, 25);
    ctx.restore();
    ctx.save();
    ctx.translate(125-cameraX, 375);
    ctx.fillStyle = "#a32";
    ctx.beginPath();
    ctx.moveTo(-25, -25);
    ctx.lineTo(0, -55);
    ctx.lineTo(25, -25);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#c96";
    ctx.fillRect(-25, -25, 50, 50);
    ctx.fillStyle = "#fff";
    ctx.fillRect(-10, 0, 20, 25);
    ctx.restore();
  }
  ctx.fillStyle = "#21c821";
  ctx.fillRect(0, 395, canvas.width, 13);
  distance = Math.max(distance, player.x);
  score += 0.02;
  scheduleFrame();
}
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && (gameRunning || !document.getElementById('pauseMenu').classList.contains('hidden'))) {
    if (!e.repeat) togglePause();
    return;
  }
  if (!gameRunning || e.target.matches('input, select, textarea')) return;
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', ' '].includes(key)) e.preventDefault();
  keys[key] = true;
  if (!e.repeat && (key === ' ' || key === 'w' || key === 'ArrowUp') && player.grounded) {
    beep(340);
    player.dy = jumpPower;
  }
});
document.addEventListener('keyup', e => {
  const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  keys[key] = false;
});
window.addEventListener('blur', () => {
  if (gameRunning) togglePause();
});
pauseBtn.style.display = "none";

for (const button of touch.querySelectorAll("button")) {
  const key = button.dataset.key;
  button.addEventListener("pointerdown", event => {
    if (!gameRunning) return;
    event.preventDefault();
    button.setPointerCapture(event.pointerId);
    if (key === "ArrowUp") {
      if (player.grounded) {
        player.dy = jumpPower;
        player.grounded = false;
        beep(340);
      }
    } else keys[key] = true;
  });
  for (const type of ["lostpointercapture","pointerup","pointercancel"]) {
    button.addEventListener(type, () => { keys[key] = false; });
  }
}
