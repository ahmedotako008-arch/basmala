const $ = s => document.querySelector(s);
const canvas = $('#fx'), ctx = canvas.getContext('2d');
let parts = [], audio;

function resize(){ canvas.width = innerWidth; canvas.height = innerHeight; }
addEventListener('resize', resize); resize();

const rand = (a,b) => a + Math.random()*(b-a);
const colors = ['#ffd54a','#ff6f9f','#fff','#b388ff','#80deea'];

function confetti(n=160){
  for(let i=0;i<n;i++) parts.push({x:rand(0,canvas.width),y:rand(-canvas.height*.6,0),vx:rand(-1,1),vy:rand(2,5),
    s:rand(6,12),r:rand(0,6),c:colors[i%colors.length]});
}
function heart(x, y){
  parts.push({x,y,vx:rand(-.4,.4),vy:-rand(.8,2),s:rand(14,28),heart:true});
}
setInterval(() => { if(!document.hidden) heart(rand(0,canvas.width), canvas.height+20); }, 450);
addEventListener('pointerdown', e => { for(let i=0;i<4;i++) heart(e.clientX+rand(-20,20), e.clientY); });

(function draw(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  parts = parts.filter(p => p.y > -canvas.height && p.y < canvas.height+40);
  for(const p of parts){
    p.x += p.vx; p.y += p.vy;
    if(p.heart){
      ctx.globalAlpha = .6; ctx.font = p.s+'px serif'; ctx.fillStyle = '#ff9ebb'; ctx.fillText('♥', p.x, p.y);
    } else {
      ctx.globalAlpha = 1; p.r += .1; ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.r);
      ctx.fillStyle = p.c; ctx.fillRect(-p.s/2,-p.s/4,p.s,p.s/2); ctx.restore();
    }
  }
  requestAnimationFrame(draw);
})();

// Happy Birthday بصوت صندوق موسيقى
let master;
function tone(f, t, len, vol){
  const o = audio.createOscillator(), g = audio.createGain();
  o.type = 'sine'; o.frequency.value = f;
  g.gain.setValueAtTime(.0001,t);
  g.gain.exponentialRampToValueAtTime(vol,t+.02);
  g.gain.exponentialRampToValueAtTime(.0001,t+len);
  o.connect(g).connect(master); o.start(t); o.stop(t+len);
}
function music(){
  const AC = window.AudioContext || window.webkitAudioContext;
  if(!AC) return;
  audio = audio || new AC();
  audio.resume();
  if(master) master.disconnect(); // عشان اللحن ميتكررش فوق بعضه
  master = audio.createGain(); master.connect(audio.destination);
  const beat = .5, start = audio.currentTime + .2;
  // [النغمة، مدتها بالنبضة]
  const melody = [[392,.75],[392,.25],[440,1],[392,1],[523,1],[494,2],
    [392,.75],[392,.25],[440,1],[392,1],[587,1],[523,2],
    [392,.75],[392,.25],[784,1],[659,1],[523,1],[494,1],[440,2],
    [698,.75],[698,.25],[659,1],[523,1],[587,1],[523,3]];
  let t = start;
  for(const [f,d] of melody){
    const len = d*beat + .35;
    tone(f*2, t, len, .16);
    tone(f, t, len, .12);
    tone(f*6, t, .15, .02);
    t += d*beat;
  }
  // الباص: [النبضة، النغمة]
  for(const [at,f] of [[1,131],[4,98],[7,98],[10,131],[13,131],[16,175],[19,131],[21,98],[22,131]])
    tone(f, start+at*beat, 1.4, .14);
}

function type(text){
  const el = $('#typed'); let i = 0;
  const id = setInterval(() => { el.textContent = text.slice(0,++i); if(i >= text.length) clearInterval(id); }, 55);
}

$('#gift').onclick = () => {
  $('#intro').classList.add('gone');
  document.body.classList.remove('locked');
  scrollTo(0,0); confetti(220); music();
  type('يا أحلى حاجة حصلتلي، يارب سنينك كلها فرح وضحكتك متفارقش وشك أبدًا ❤');
};

const candles = [...document.querySelectorAll('.candle')];
candles.forEach(c => c.onclick = () => {
  if(c.classList.contains('off')) return;
  c.classList.add('off');
  if(candles.every(x => x.classList.contains('off'))){
    $('#wish').textContent = 'يارب كل أمنياتك تتحقق يا بسمله ✨';
    confetti(250); music();
  }
});

document.querySelectorAll('.card').forEach(c => c.onclick = () => c.classList.toggle('flip'));

$('#envelope').onclick = e => {
  $('#letter').hidden = false; e.target.hidden = true; confetti(150);
  $('#letter').scrollIntoView({behavior:'smooth', block:'center'});
};
