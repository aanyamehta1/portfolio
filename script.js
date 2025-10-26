// ----- Theme Toggle -----
const themeToggle = document.getElementById('theme-toggle');
const body = document.body;
const saved = localStorage.getItem('theme') || 'light';
if (saved === 'dark') body.classList.add('dark-theme');
updateIcon();

themeToggle?.addEventListener('click', () => {
  body.classList.toggle('dark-theme');
  localStorage.setItem('theme', body.classList.contains('dark-theme') ? 'dark' : 'light');
  updateIcon();
});

function updateIcon() {
  const svg = themeToggle?.querySelector('svg');
  if (!svg) return;
  if (body.classList.contains('dark-theme')) {
    // moon/cpu-ish glyph
    svg.innerHTML = '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z" stroke="currentColor" stroke-width="1.75" fill="none"/>';
  } else {
    // sun
    svg.innerHTML = '<circle cx="12" cy="12" r="4.5" stroke="currentColor" stroke-width="1.75" fill="none"/><g stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M12 2v3"/><path d="M12 19v3"/><path d="M2 12h3"/><path d="M19 12h3"/><path d="M4.6 4.6l2.1 2.1"/><path d="M17.3 17.3l2.1 2.1"/><path d="M4.6 19.4l2.1-2.1"/><path d="M17.3 6.7l2.1-2.1"/></g>';
  }
}

// ----- Waves Background (dark only) -----
(function initWaves(){
  const canvas = document.getElementById('bg-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let w, h, waves = [], raf;

  function resize(){
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    createWaves();
  }
  function createWaves(){
    waves = [];
    const n = Math.max(3, Math.floor(h / 260));
    for (let i=0; i<n; i++){
      waves.push({
        y: h * (i+1) / (n+1),
        amp: 38 + Math.random()*26,
        freq: 0.006 + Math.random()*0.004,
        speed: 0.7 + Math.random()*0.6,
        phase: Math.random()*Math.PI*2,
        colorVar: i%2===0 ? '--accent-primary' : '--accent-pink'
      });
    }
  }
  function colorFromVar(v){
    return getComputedStyle(document.body).getPropertyValue(v).trim() || '#3EA8FF';
  }
  function drawWave(wv, t){
    ctx.beginPath();
    ctx.moveTo(0, wv.y);
    for (let x=0;x<w;x++){
      const y = Math.sin(x*wv.freq + t*wv.speed + wv.phase) * wv.amp + wv.y;
      ctx.lineTo(x,y);
    }
    ctx.lineTo(w,h); ctx.lineTo(0,h); ctx.closePath();

    const c = colorFromVar(wv.colorVar);
    const grad = ctx.createLinearGradient(w/2, wv.y-wv.amp, w/2, wv.y+wv.amp);
    grad.addColorStop(0, hexToRgba(c, 0.05));
    grad.addColorStop(1, hexToRgba(c, 0.18));
    ctx.fillStyle = grad;
    ctx.fill();
  }
  function animate(ts){
    if (!body.classList.contains('dark-theme')){
      ctx.clearRect(0,0,w,h);
      raf = requestAnimationFrame(animate);
      return;
    }
    ctx.clearRect(0,0,w,h);
    waves.forEach(wv => drawWave(wv, ts/1000));
    raf = requestAnimationFrame(animate);
  }
  function hexToRgba(hex, a){
    // supports rgb(...) or hex
    if (hex.startsWith('rgb')) return hex.replace(')', `, ${a})`).replace('rgb(', 'rgba(');
    const m = hex.replace('#','');
    const bigint = parseInt(m.length===3 ? m.split('').map(x=>x+x).join('') : m, 16);
    const r = (bigint>>16)&255, g=(bigint>>8)&255, b=bigint&255;
    return `rgba(${r},${g},${b},${a})`;
  }

  resize(); window.addEventListener('resize', resize);
  animate(0);
})();

// ----- Smooth anchor scroll -----
document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener('click',e=>{
    const id = a.getAttribute('href'); if (!id || id==='#') return;
    const el = document.querySelector(id); if (!el) return;
    e.preventDefault(); el.scrollIntoView({behavior:'smooth', block:'start'});
  });
});

// ----- Active nav highlight on scroll -----
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.navbar-link');
function setActive(){
  const y = window.scrollY+120;
  sections.forEach(sec=>{
    const top = sec.offsetTop, bottom = top + sec.offsetHeight;
    const link = document.querySelector(`.navbar-link[href="#${sec.id}"]`);
    if (y>=top && y<bottom){ navLinks.forEach(l=>l.classList.remove('active')); link?.classList.add('active'); }
  });
}
window.addEventListener('scroll', setActive); setActive();

// ----- Simple reveal on section enter -----
const obs = new IntersectionObserver(entries=>{
  entries.forEach(e=>{
    if (e.isIntersecting){ e.target.style.opacity='1'; e.target.style.transform='translateY(0)'; }
  });
},{threshold:.12, rootMargin:'0px 0px -40px 0px'});
document.querySelectorAll('section').forEach(s=>{
  s.style.opacity='0'; s.style.transform='translateY(16px)'; s.style.transition='opacity .6s, transform .6s';
  obs.observe(s);
});

// ----- Card micro hover lift -----
document.querySelectorAll('.project-card,.hobby-card').forEach(el=>{
  el.addEventListener('mouseenter',()=> el.style.transform='translateY(-4px)');
  el.addEventListener('mouseleave',()=> el.style.transform='translateY(0)');
});

// ----- Resume buttons (replace with your link) -----
document.getElementById('resume-btn')?.addEventListener('click',e=>{
  e.preventDefault(); window.open('https://drive.google.com/file/d/YOUR_RESUME_ID/view','_blank');
});
document.getElementById('footer-resume-btn')?.addEventListener('click',e=>{
  e.preventDefault(); window.open('https://drive.google.com/file/d/YOUR_RESUME_ID/view','_blank');
});
