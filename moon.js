'use strict';

const MoonLab = (() => {
  const MONTH = 29.5;
  const names = ['New Moon','Waxing crescent','First quarter','Waxing gibbous','Full Moon','Waning gibbous','Last quarter','Waning crescent'];
  const links = [
    ['Why does the Moon change shape?','Match a shape in the lab, then see where NASA puts it in the orbit.','NASA Moon phases','https://science.nasa.gov/moon/moon-phases/'],
    ['How far away is the next planet?','Zoom out until Earth and Mars fit in one view. Compare the space between them with their sizes.','NASA Eyes on the Solar System','https://eyes.nasa.gov/apps/solar-system/#/home'],
    ['Can a little dip in light reveal a planet?','Look up a transit. Ask what you could learn if the planet crossed its star again.','NASA Exoplanets','https://science.nasa.gov/exoplanets/'],
    ['Why does a straw look bent in water?','Change the water to glass in the simulation. Which way does the ray bend?','PhET Bending Light','https://phet.colorado.edu/en/simulations/bending-light'],
    ['Can a wave move without carrying the water along?','Follow one spot in the ripple tank while the wave travels across it.','PhET Waves Intro','https://phet.colorado.edu/en/simulations/waves-intro'],
    ['Would a feather land with a hammer?','Predict before pressing play, then compare the footage with the vacuum race in Drop bench.','NASA Apollo 15 drop','https://science.nasa.gov/resource/the-apollo-15-hammer-feather-drop/']
  ];
  const alpha = day => 2*Math.PI*day/MONTH;
  const light = day => (1-Math.cos(alpha(day)))/2;
  const phaseName = day => names[Math.round(8*day/MONTH)%8];
  const half = day => Math.abs(light(day)-.5)<=.055;

  function read(saved) {
    const day = Number.isFinite(saved?.day) ? Physics.clamp(saved.day,0,MONTH) : 0;
    const notes = Array.isArray(saved?.notes) ? [...new Set(saved.notes.filter(value=>Number.isFinite(value)&&value>=0&&value<=MONTH))].slice(0,10) : [];
    return {day,notes};
  }

  function init(root,state,persist) {
    root.innerHTML = `
      <div class="heading mode-heading moon-heading">
        <div><h1 id="moon-title" tabindex="-1">Moon lab<span>.</span></h1>
          <p>Move the Moon and compare the orbit with the view from Earth.</p></div>
        <button type="button" class="button outline" id="moon-exit">Back to Planet Lab</button>
      </div>
      <article class="moon-sheet">
        <div class="moon-controls">
          <h2>One month of moonlight</h2>
          <p>The Sun lights half the Moon. Change where the Moon is and watch how much of that bright half we can see.</p>
          <label for="moon-day">Day in the cycle <output></output></label>
          <input type="range" id="moon-day" min="0" max="29.5" step=".1">
          <div class="moon-actions">
            <button type="button" class="button outline" id="moon-play"><span data-icon="play"></span><span>Play one month</span></button>
            <button type="button" class="button solid" id="moon-record"><span data-icon="bookmark"></span> Record this view</button>
          </div>
          <div class="moon-task">
            <strong>Find two half-lit views</strong>
            <p>Can the Moon look half bright twice in one month? Record one view when the bright part is growing and one when it is shrinking.</p>
            <p id="moon-feedback" role="status"></p>
          </div>
        </div>
        <div class="moon-observatory">
          <div class="moon-captions"><h2>Orbit, seen from space</h2><h2>Moon, seen from Earth</h2></div>
          <canvas class="moon-chart" role="img" aria-label="Moon orbit and the matching illuminated view from Earth"></canvas>
          <div class="moon-reading"><strong id="moon-phase"></strong><span id="moon-lit"></span></div>
          <p class="moon-model">This shows an average 29.5-day cycle. The orbit is drawn flat and the sizes are exaggerated. Earth’s shadow causes lunar eclipses. Ordinary phases come from seeing the sunlit side at different angles.</p>
        </div>
      </article>
      <section class="moon-notes" aria-labelledby="moon-notes-title">
        <h2 id="moon-notes-title">Recorded views</h2><ul></ul>
      </section>
      <section class="science-trails" aria-labelledby="science-trails-title">
        <h2 id="science-trails-title">Follow a question</h2>
        <ul>${links.map(([question,tryIt,label,url])=>'<li><div><strong>'+question+'</strong><p>'+tryIt+'</p></div>'+
          '<a href="'+url+'" target="_blank" rel="noopener">'+label+' ↗</a></li>').join('')}</ul>
      </section>`;
    const q = selector=>root.querySelector(selector);
    const day = q('#moon-day');
    const chart = q('.moon-chart');
    const play = q('#moon-play');
    let remaining = 0;
    let dirty = true;
    let shown = '';
    function show() {
      day.value = state.day.toFixed(1);
      day.style.setProperty('--progress',state.day/MONTH*100+'%');
      const dayText = 'Day '+state.day.toFixed(1)+' of 29.5';
      const phase = phaseName(state.day);
      const lit = Math.round(light(state.day)*100)+'% of the visible disk lit';
      if (shown!==dayText+'|'+phase+'|'+lit) {
        q('output').textContent = dayText;
        q('#moon-phase').textContent = phase;
        q('#moon-lit').textContent = lit;
        shown = dayText+'|'+phase+'|'+lit;
      }
      dirty = true;
    }
    function notes() {
      const items = state.notes.map(value=>{
        const row = document.createElement('li');
        row.textContent = 'Day '+value.toFixed(1)+' · '+phaseName(value)+' · '+Math.round(light(value)*100)+'% lit';
        return row;
      });
      if (!items.length) {
        const empty = document.createElement('li');
        empty.textContent = 'Saved Moon views appear here.';
        items.push(empty);
      }
      q('.moon-notes ul').replaceChildren(...items);
    }
    function playback(on) {
      remaining = on ? MONTH : 0;
      play.lastElementChild.textContent = on?'Pause month':'Play one month';
      play.firstElementChild.dataset.icon = on?'pause':'play';
      Art.icons(play);
    }
    day.oninput = () => {
      playback(false);
      state.day = Number(day.value);
      show();
    };
    day.onchange = persist;
    play.onclick = () => {
      if (remaining) { playback(false); persist(); }
      else playback(true);
    };
    q('#moon-record').onclick = () => {
      playback(false);
      const value = Number(state.day.toFixed(1));
      if (!state.notes.includes(value)) state.notes = [value,...state.notes].slice(0,10);
      const growing = state.notes.some(d=>d<MONTH/2&&half(d));
      const shrinking = state.notes.some(d=>d>MONTH/2&&half(d));
      const result = growing && shrinking ? 'Both views found. Each looks half lit, and the bright side has switched.' :
        half(value) ? (growing?'You found the growing half. Look after Full Moon for the other one.':'You found the shrinking half. Look before Full Moon for the other one.') :
          'View saved. For a half-lit view, stop when the readout is close to 50%.';
      q('#moon-feedback').textContent = result;
      notes();
      persist();
    };
    function frame(dt) {
      if (remaining) {
        const amount = Math.min(remaining,dt*3);
        state.day = (state.day+amount)%MONTH;
        remaining -= amount;
        if (remaining<.0005) { playback(false); persist(); }
        show();
      }
      if (dirty && draw(chart,state.day)) dirty = false;
    }
    new ResizeObserver(()=>{dirty=true;}).observe(chart);
    show(); notes(); Art.icons(root);
    return {frame};
  }

  function draw(canvas,day) {
    const region = Art.fit(canvas);
    if (!region) return false;
    const {ctx,width:w,height:h} = region;
    const angle = alpha(day);
    const left = w/4;
    const right = w*.75;
    const mid = h*.50;
    const orbit = Math.min(w*.165,h*.38);
    const earth = Math.max(10,orbit*.23);
    const moon = Math.max(5,orbit*.105);
    const radius = Math.min(w*.177,h*.345);
    const ink = '#514435';
    ctx.fillStyle = '#f0e3c9';
    ctx.fillRect(0,0,w,h);
    stroke(w/2,0,w/2,h,'#bda784');
    ctx.save();
    ctx.beginPath();ctx.rect(0,0,w/2,h);ctx.clip();
    for (const factor of [-.86,-.45,0,.45,.86]) {
      const y = mid+orbit*factor;
      stroke(w/2-7,y,left-orbit*.78,y,'#d1a651');
      stroke(left-orbit*.78,y,left-orbit*.70,y-3,'#d1a651');
      stroke(left-orbit*.78,y,left-orbit*.70,y+3,'#d1a651');
    }
    ctx.strokeStyle='#887f6e';
    ctx.setLineDash([3,4]);circle(left,mid,orbit);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle='#748b84';circle(left,mid,earth);ctx.fill();
    ctx.save();circle(left,mid,earth);ctx.clip();
    ctx.fillStyle='#cbd1a5';
    ctx.beginPath();
    ctx.ellipse(left-earth*.24,mid-earth*.25,earth*.45,earth*.32,-.5,0,Math.PI*2);ctx.fill();
    ctx.beginPath();
    ctx.ellipse(left+earth*.3,mid+earth*.41,earth*.43,earth*.29,.4,0,Math.PI*2);ctx.fill();
    ctx.restore();
    ctx.strokeStyle=ink;circle(left,mid,earth);ctx.stroke();
    const mx = left+orbit*Math.cos(angle), my = mid-orbit*Math.sin(angle);
    stroke(left,mid,mx,my,'#586e63');
    ctx.fillStyle='#786d5d';circle(mx,my,moon);ctx.fill();
    ctx.fillStyle='#f8efd4';ctx.beginPath();ctx.arc(mx,my,moon,-Math.PI/2,Math.PI/2);ctx.fill();
    ctx.strokeStyle=ink;circle(mx,my,moon);ctx.stroke();
    ctx.restore();

    ctx.fillStyle='#786d5d';circle(right,mid,radius);ctx.fill();
    ctx.fillStyle='#f8efd4';
    const edge = Math.cos(angle);
    const facing = Math.sin(angle)>=0?1:-1;
    ctx.beginPath();
    const rows = 80;
    for (let i=0;i<=rows;i++) {
      const pct = i/rows*2-1;
      const reach = radius*Math.sqrt(Math.max(0,1-pct*pct));
      ctx.lineTo(right+facing*reach,mid+pct*radius);
    }
    for (let i=rows;i>=0;i--) {
      const pct = i/rows*2-1;
      const reach = radius*Math.sqrt(Math.max(0,1-pct*pct));
      ctx.lineTo(right+facing*reach*edge,mid+pct*radius);
    }
    ctx.closePath();ctx.fill();
    ctx.strokeStyle=ink;circle(right,mid,radius);ctx.stroke();
    ctx.save();circle(right,mid,radius);ctx.clip();
    ctx.globalAlpha=.21;ctx.strokeStyle=ink;
    for (const [x,y,r] of [[-.28,-.3,.14],[.42,-.23,.095],[.15,.36,.17],[-.48,.26,.095],[.42,.48,.07]]) {
      circle(right+x*radius,mid+y*radius,r*radius);
      ctx.stroke();
    }
    ctx.restore();
    return true;
    function circle(x,y,r) { ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI); }
    function stroke(x1,y1,x2,y2,color) {
      ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
    }
  }
  return {init,read,light,phaseName};
})();
