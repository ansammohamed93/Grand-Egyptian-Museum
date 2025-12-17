(() => {
  const canvas = document.getElementById('droneCanvas');
  const ctx = canvas.getContext('2d', { alpha: true });

  // size responsive
  function fitCanvas() {
    const rect = canvas.getBoundingClientRect();
    canvas.width = Math.floor(rect.width * devicePixelRatio);
    canvas.height = Math.floor((rect.width * 0.8) * devicePixelRatio); // تكبير ارتفاع الكانفس
    canvas.style.height = (rect.width * 0.8) + 'px';
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  }
  window.addEventListener('resize', fitCanvas);
  fitCanvas();

  // config
  const PARTICLE_COUNT = 900;
  const FORM_DURATION = 3000;
  const TRANSITION_MS = 500;
  const GOLD = '#d4af37';

  // images to load
  const imageSources = [
    'images/tut_mask.png',
    'images/eye.png',
    'images/boat.png',
    'images/egypt_hiero.png'
  ];

  // target point arrays per formation
  const formations = [];

  // particles
  const particles = [];

  function rand(min, max) { return Math.random() * (max - min) + min; }
  function lerp(a,b,t){ return a+(b-a)*t; }

  function initParticles() {
    particles.length = 0;
    for(let i=0;i<PARTICLE_COUNT;i++){
      particles.push({
        x: rand(0, canvas.width / devicePixelRatio),
        y: rand(0, canvas.height / devicePixelRatio),
        tx: null, ty: null,
        vx:0, vy:0,
        speed: rand(0.03,0.12),
        size: rand(1.1,2.6),
        hue: rand(40,50)
      });
    }
  }

  function sampleImagePoints(img, maxPoints=1000, scale=1) {
    const tmp = document.createElement('canvas');
    const tctx = tmp.getContext('2d');
    const targetW = Math.min(800, canvas.width / devicePixelRatio | 0);
    const targetH = Math.min(600, canvas.height / devicePixelRatio | 0);
    tmp.width = Math.floor(targetW * scale);
    tmp.height = Math.floor(targetH * scale);
    tctx.clearRect(0,0,tmp.width,tmp.height);
    const ar = img.width / img.height;
    let dw = tmp.width, dh = tmp.height;
    if (dw / dh > ar) { dw = Math.floor(dh * ar); }
    else { dh = Math.floor(dw / ar); }
    const dx = Math.floor((tmp.width - dw)/2);
    const dy = Math.floor((tmp.height - dh)/2);
    tctx.drawImage(img, dx, dy, dw, dh);
    const data = tctx.getImageData(0,0,tmp.width,tmp.height).data;
    const points = [];
    const step = Math.max(1, Math.floor(Math.sqrt((tmp.width*tmp.height)/ (maxPoints*1.0))));
    for (let y=0; y<tmp.height; y += step) {
      for (let x=0; x<tmp.width; x += step) {
        const idx = (y*tmp.width + x)*4;
        const alpha = data[idx+3];
        if (alpha > 60) {
          points.push({x: x / tmp.width, y: y / tmp.height});
        }
      }
    }
    return points;
  }

  function loadFormations(callback) {
    let loaded = 0;
    const imgs = [];
    imageSources.forEach((src, idx) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        imgs[idx] = img;
        const pts = sampleImagePoints(img, 1000, 1);
        formations[idx] = pts;
        loaded++;
        if (loaded === imageSources.length) callback(true);
      };
      img.onerror = () => {
        formations[idx] = null;
        loaded++;
        if (loaded === imageSources.length) callback(false);
      };
      img.src = src;
    });
  }

  function createFallbackFormations() {
    const tmp = document.createElement('canvas');
    const tctx = tmp.getContext('2d');
    tmp.width = 800; tmp.height = 600;

    tctx.clearRect(0,0,tmp.width,tmp.height);
    tctx.fillStyle = 'white';
    tctx.font = 'bold 220px serif';
    tctx.fillText('𓆣', 120, 360);
    formations[0] = [];
    const d0 = tctx.getImageData(0,0,tmp.width,tmp.height).data;
    for(let y=0;y<tmp.height;y+=6){
      for(let x=0;x<tmp.width;x+=6){
        const a = d0[(y*tmp.width+x)*4 + 3];
        if(a>128) formations[0].push({x: x/tmp.width, y: y/tmp.height});
      }
    }

    tctx.clearRect(0,0,tmp.width,tmp.height);
    tctx.fillText('𓂀', 160, 360);
    formations[1] = [];
    const d1 = tctx.getImageData(0,0,tmp.width,tmp.height).data;
    for(let y=0;y<tmp.height;y+=6){
      for(let x=0;x<tmp.width;x+=6){
        const a = d1[(y*tmp.width+x)*4 + 3];
        if(a>128) formations[1].push({x: x/tmp.width, y: y/tmp.height});
      }
    }

    tctx.clearRect(0,0,tmp.width,tmp.height);
    tctx.font = 'bold 160px serif';
    tctx.fillText('⛵', 220, 360);
    formations[2] = [];
    const d2 = tctx.getImageData(0,0,tmp.width,tmp.height).data;
    for(let y=0;y<tmp.height;y+=6){
      for(let x=0;x<tmp.width;x+=6){
        const a = d2[(y*tmp.width+x)*4 + 3];
        if(a>128) formations[2].push({x: x/tmp.width, y: y/tmp.height});
      }
    }

    tctx.clearRect(0,0,tmp.width,tmp.height);
    tctx.font = 'bold 160px serif';
    tctx.fillText('𓎡𓅓𓏏', 100, 340);
    formations[3] = [];
    const d3 = tctx.getImageData(0,0,tmp.width,tmp.height).data;
    for(let y=0;y<tmp.height;y+=6){
      for(let x=0;x<tmp.width;x+=6){
        const a = d3[(y*tmp.width+x)*4 + 3];
        if(a>128) formations[3].push({x: x/tmp.width, y: y/tmp.height});
      }
    }
  }

  function mapFormationToCanvas(normPoints) {
    const w = canvas.width / devicePixelRatio;
    const h = canvas.height / devicePixelRatio;
    const areaX = 0;
    const areaW = w;
    const areaY = 0;
    const areaH = h;

    const pts = [];
    for (let i=0; i<normPoints.length; i++){
      pts.push({
        x: areaX + normPoints[i].x * areaW,
        y: areaY + normPoints[i].y * areaH
      });
    }
    return pts;
  }

  function setFormationTargets(formationIdx) {
    let pts = formations[formationIdx];
    if (!pts || pts.length === 0) {
      for (let p of particles) {
        p.tx = rand(0, canvas.width/devicePixelRatio);
        p.ty = rand(0, canvas.height/devicePixelRatio);
      }
      return;
    }
    const mapped = mapFormationToCanvas(pts);
    for (let i=0;i<particles.length;i++){
      const r = Math.floor(Math.random() * mapped.length);
      const pt = mapped[(i + r) % mapped.length];
      particles[i].tx = pt.x + rand(-2,2);
      particles[i].ty = pt.y + rand(-2,2);
      particles[i].speed = rand(0.05,0.18);
    }
  }

  function disperseParticles() {
    for (let p of particles) {
      p.tx = rand(0, canvas.width/devicePixelRatio);
      p.ty = rand(0, canvas.height/devicePixelRatio);
      p.speed = rand(0.03,0.18);
    }
  }

  let running = false;
  let lastTime = 0;
  function animate(t) {
    if (!running) return;
    lastTime = t;
    ctx.clearRect(0,0, canvas.width/devicePixelRatio, canvas.height/devicePixelRatio);
    for (let p of particles) {
      if (p.tx !== null && p.ty !== null) {
        p.x = lerp(p.x, p.tx, p.speed);
        p.y = lerp(p.y, p.ty, p.speed);
      } else {
        p.x += (Math.random()-0.5)*1.5;
        p.y += (Math.random()-0.5)*1.5;
      }
      ctx.beginPath();
      ctx.fillStyle = GOLD;
      ctx.globalAlpha = 0.95;
      ctx.shadowColor = GOLD;
      ctx.shadowBlur = 6;
      ctx.arc(p.x, p.y, p.size, 0, Math.PI*2);
      ctx.fill();
      ctx.closePath();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1.0;
    }
    requestAnimationFrame(animate);
  }

  let seqIndex = 0;
  let seqTimer = null;

  function startSequence() {
    if (running) return;
    running = true;
    lastTime = performance.now();
    initParticles();
    loadFormations((ok) => {
      if (!ok) createFallbackFormations();
      seqIndex = 0;
      runFormationCycle();
      requestAnimationFrame(animate);
    });
  }

  function stopSequence() {
    running = false;
    if (seqTimer) { clearTimeout(seqTimer); seqTimer = null; }
  }

  function runFormationCycle() {
    disperseParticles();
    // تمت إزالة عرض العناوين والوصف
    setTimeout(() => {
      setFormationTargets(seqIndex % formations.length);
    }, 250);
    seqTimer = setTimeout(() => {
      seqIndex = (seqIndex + 1) % formations.length;
      runFormationCycle();
    }, FORM_DURATION);
  }

  const exploreBtn = document.querySelector('.explore-btn');
  if (exploreBtn) {
    exploreBtn.addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById('drone-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => startSequence(), 700);
    });
  }

  initParticles();
  startSequence();

  window._drone = { start: startSequence, stop: stopSequence };
})();
const closeBtn = document.querySelector('.close-btn');
closeBtn.addEventListener('click', () => {
  document.body.style.opacity = '0';
  setTimeout(() => {
    window.location.href = 'index.html';
  }, 500);
});

window.onload = () => {
  document.body.style.opacity = '0';
  setTimeout(() => {
    document.body.style.opacity = '1';
  }, 10);
};
