// floating background emojis (cats + hearts + paws)
const emojis = ['🐼','💗','🐾','😿','😻','✨','🩷','🐱'];
const bgLayer = document.body;
for(let i=0; i<18; i++){
  const el = document.createElement('div');
  el.className = 'float-emoji';
  el.textContent = emojis[Math.floor(Math.random()*emojis.length)];
  el.style.left = Math.random()*100 + 'vw';
  el.style.animationDuration = (8 + Math.random()*10) + 's';
  el.style.animationDelay = (Math.random()*10) + 's';
  el.style.fontSize = (18 + Math.random()*22) + 'px';
  bgLayer.appendChild(el);
}

const revealBtn = document.getElementById('revealBtn');
const msg1 = document.getElementById('msg1');
const reasonsGrid = document.getElementById('reasonsGrid');
const forgiveZone = document.getElementById('forgiveZone');
const buttonRow = document.getElementById('buttonRow');
const gameSection = document.getElementById('gameSection');

revealBtn.addEventListener('click', () => {
  msg1.classList.add('show');
  reasonsGrid.classList.add('show');
  gameSection.classList.add('show');
  revealBtn.style.display = 'none';
});

/* ---------- catch the sorry mini game ---------- */
const gameArea = document.getElementById('gameArea');
const catchBox = document.getElementById('catchBox');
const startGameBtn = document.getElementById('startGameBtn');
const continueBtn = document.getElementById('continueBtn');
const gameScoreEl = document.getElementById('gameScore');
const gameTimeEl = document.getElementById('gameTime');
const gameResult = document.getElementById('gameResult');

const GAME_DURATION = 20;
const GOAL = 8;
const fallEmojis = ['💌','🥺','💗','🩷'];

let score = 0;
let timeLeft = GAME_DURATION;
let items = [];
let boxX = 0;
let running = false;
let spawnTimer = null;
let countdownTimer = null;
let rafId = null;

function boxWidth(){ return catchBox.offsetWidth; }

function setBoxX(clientX){
  const rect = gameArea.getBoundingClientRect();
  let x = clientX - rect.left;
  const half = boxWidth()/2;
  x = Math.max(half, Math.min(rect.width - half, x));
  boxX = x;
  catchBox.style.left = x + 'px';
}

function pointerMove(e){
  if(!running) return;
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  setBoxX(clientX);
}
gameArea.addEventListener('mousemove', pointerMove);
gameArea.addEventListener('mousedown', pointerMove);
gameArea.addEventListener('touchmove', pointerMove, {passive:true});
gameArea.addEventListener('touchstart', pointerMove, {passive:true});

let audioCtx = null;
function playPopSound(){
  try {
    if(!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if(audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.08);
    gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.08);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.08);
  } catch(e){}
}

function playChimeSound(){
  try {
    if(!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if(audioCtx.state === 'suspended') audioCtx.resume();
    const notes = [523.25, 659.25, 783.99, 1046.50];
    notes.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.1, audioCtx.currentTime + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + i * 0.08 + 0.3);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(audioCtx.currentTime + i * 0.08);
      osc.stop(audioCtx.currentTime + i * 0.08 + 0.3);
    });
  } catch(e){}
}

function spawnItem(){
  const rect = gameArea.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'falling-item';
  el.textContent = fallEmojis[Math.floor(Math.random()*fallEmojis.length)];
  const x = 20 + Math.random()*(rect.width - 40);
  el.style.left = x + 'px';
  gameArea.appendChild(el);
  items.push({ el, x, y: -30, speed: 1.4 + Math.random()*1.3, caught:false });
}

function popText(x, y, text){
  const p = document.createElement('div');
  p.className = 'catch-pop';
  p.textContent = text;
  p.style.left = x + 'px';
  p.style.top = y + 'px';
  gameArea.appendChild(p);
  setTimeout(()=>p.remove(), 700);
}

function gameLoop(){
  if(!running) return;
  const rect = gameArea.getBoundingClientRect();
  const boxTop = rect.height - 54;
  const half = boxWidth()/2;

  for(let i = items.length - 1; i >= 0; i--){
    const it = items[i];
    it.y += it.speed;
    it.el.style.top = it.y + 'px';

    if(!it.caught && it.y >= boxTop - 10 && it.y <= boxTop + 20 &&
       Math.abs(it.x - boxX) < half + 12){
      it.caught = true;
      score++;
      gameScoreEl.textContent = score;
      popText(it.x, it.y - 10, '+1 💗');
      playPopSound();
      it.el.remove();
      items.splice(i,1);
      continue;
    }
    if(it.y > rect.height + 20){
      it.el.remove();
      items.splice(i,1);
    }
  }
  rafId = requestAnimationFrame(gameLoop);
}

function startGame(){
  score = 0;
  timeLeft = GAME_DURATION;
  gameScoreEl.textContent = score;
  gameTimeEl.textContent = timeLeft;
  gameResult.textContent = '';
  items.forEach(it => it.el.remove());
  items = [];
  running = true;
  startGameBtn.style.display = 'none';
  continueBtn.style.display = 'none';

  const rect = gameArea.getBoundingClientRect();
  boxX = rect.width / 2;
  catchBox.style.left = boxX + 'px';

  spawnTimer = setInterval(spawnItem, 650);
  countdownTimer = setInterval(() => {
    timeLeft--;
    gameTimeEl.textContent = Math.max(timeLeft,0);
    if(timeLeft <= 0) endGame();
  }, 1000);
  rafId = requestAnimationFrame(gameLoop);
}

function endGame(){
  running = false;
  clearInterval(spawnTimer);
  clearInterval(countdownTimer);
  cancelAnimationFrame(rafId);
  items.forEach(it => it.el.remove());
  items = [];

  if(score >= GOAL){
    gameResult.textContent = `You caught ${score} sorries — my panda's amazing 🥹💗`;
  } else {
    gameResult.textContent = `You caught ${score} sorries. Want to try for more? 🐾`;
  }
  startGameBtn.textContent = 'Play again 💌';
  startGameBtn.style.display = 'inline-block';
  continueBtn.style.display = 'inline-block';
}

startGameBtn.addEventListener('click', startGame);
continueBtn.addEventListener('click', () => {
  gameSection.querySelectorAll('.btn').forEach(b => b.style.display = 'none');
  gameResult.textContent = score >= GOAL
    ? `All ${score} sorries delivered 💌`
    : `${score} sorries delivered so far 💌`;
  forgiveZone.classList.add('show');
});

const yesBtn = document.getElementById('yesBtn');
const noBtn = document.getElementById('noBtn');
const finalMsg = document.getElementById('finalMsg');
const mainCard = document.getElementById('mainCard');

function burstHearts(x, y){
  const hearts = ['💗','💖','🩷','✨','🐾','😻'];
  for(let i=0;i<12;i++){
    const h = document.createElement('div');
    h.className = 'hearts-burst';
    h.textContent = hearts[Math.floor(Math.random()*hearts.length)];
    h.style.left = x + 'px';
    h.style.top = y + 'px';
    const angle = Math.random()*Math.PI*2;
    const dist = 60 + Math.random()*80;
    h.style.setProperty('--dx', Math.cos(angle)*dist + 'px');
    h.style.setProperty('--dy', Math.sin(angle)*dist + 'px');
    document.body.appendChild(h);
    setTimeout(()=>h.remove(), 1000);
  }
}

yesBtn.addEventListener('click', (e) => {
  playChimeSound();
  burstHearts(e.clientX, e.clientY);
  forgiveZone.style.display = 'none';
  reasonsGrid.style.display = 'none';
  msg1.style.display = 'none';
  gameSection.style.display = 'none';
  finalMsg.classList.add('show');
});

// playful "runs away" no button
let noClicks = 0;
noBtn.addEventListener('click', () => {
  noClicks++;
  if(noClicks < 4){
    const parent = forgiveZone;
    const maxX = Math.max(40, parent.clientWidth - noBtn.offsetWidth - 20);
    noBtn.style.position = 'relative';
    noBtn.style.left = (Math.random()*maxX - maxX/2) + 'px';
    noBtn.style.top = (Math.random()*24 - 12) + 'px';
    noBtn.textContent = ['Are you sure? 🥺','I\'ll bring flowers 🌷','I promise, a real bouquet 💐','Just one more try? 🐾'][noClicks-1] || 'Not yet 😿';
  } else {
    noBtn.style.display = 'none';
  }
});

// flip cards for "reasons I love you"
document.querySelectorAll('#loveNotes .love-card').forEach(card => {
  card.addEventListener('click', () => card.classList.toggle('flipped'));
});

// reply box -> sends directly via FormSubmit API to bashyalankit861@gmail.com and opens mail client as fallback
const sendReplyBtn = document.getElementById('sendReplyBtn');
const replyText = document.getElementById('replyText');
const replyNote = document.querySelector('.reply-note');

sendReplyBtn.addEventListener('click', async () => {
  const message = replyText.value.trim() || "Hi Ankit, I forgive you 🥹💗";
  const originalBtnText = sendReplyBtn.textContent;
  sendReplyBtn.textContent = "Sending... 💌";
  sendReplyBtn.disabled = true;

  try {
    const res = await fetch("https://formsubmit.co/ajax/bashyalankit861@gmail.com", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({
        name: "Panda 🐼",
        message: message,
        _subject: "Message from Panda 🐼"
      })
    });

    if (res.ok) {
      sendReplyBtn.textContent = "Sent! 💌✨";
      if (replyNote) replyNote.textContent = "Your message has been delivered directly to Ankit's email (bashyalankit861@gmail.com)! 💖";
    } else {
      throw new Error("Direct submit failed");
    }
  } catch (err) {
    // Fallback to mailto if fetch is blocked or offline
    sendReplyBtn.textContent = "Opening Mail App... ✉️";
    const subject = "Message from Panda 🐼";
    const mailto = `mailto:bashyalankit861@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
    window.location.href = mailto;
    setTimeout(() => {
      sendReplyBtn.textContent = originalBtnText;
      sendReplyBtn.disabled = false;
    }, 3000);
  }
});
