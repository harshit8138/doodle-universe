'use strict';

const MotionLab = (() => {
  const crates = {A:4,B:6,C:3};
  const PUSH = 2;
  const END = 3.5;

  function advance(cart,dt,mass,force) {
    const elapsed = Math.max(0,Math.min(END-cart.t,dt));
    const pushTime = Math.min(elapsed,Math.max(0,PUSH-cart.t));
    const a = force/mass;
    cart.x += cart.v*pushTime+.5*a*pushTime*pushTime;
    cart.v += a*pushTime;
    cart.x += cart.v*(elapsed-pushTime);
    cart.t += elapsed;
  }

  function read(saved) {
    const select = Object.hasOwn(crates,saved?.crate) ? saved.crate : 'A';
    const solved = Array.isArray(saved?.solved) ? [...new Set(saved.solved.filter(id=>Object.hasOwn(crates,id)))] : [];
    const results = Object.fromEntries(Object.keys(crates).map(id=>{
      const r = saved?.results?.[id];
      const valid = r && Number.isInteger(r.force) && Math.abs(r.force)<=12 && Number.isFinite(r.velocity) &&
        Math.abs(r.velocity-r.force*PUSH/crates[id])<.001;
      return [id,valid?{force:r.force,velocity:r.velocity}:null];
    }));
    return {crate:select,solved,results,explanation:typeof saved?.explanation==='string'?saved.explanation.slice(0,400):''};
  }

  const f = (value,precision=2)=>Number((Math.abs(value)<.0001?0:value).toFixed(precision)).toString();
  const model = 'The rail is level and frictionless. The push is the only force along it.';

  function init(root,state,persist) {
    root.innerHTML = `
      <div class="heading mode-heading motion-heading">
        <div><h1 id="motion-title" tabindex="-1">The unmarked carts<span>.</span></h1>
        <p>Three carts lost their mass labels. Push each one, read the instruments, and put the labels back.</p></div>
        <button type="button" class="button outline" id="motion-exit">Back to Planet Lab</button>
      </div>
      <article class="motion-sheet">
        <div class="motion-controls">
          <div class="motion-select" role="group" aria-label="Cart selection">
            <button type="button" data-cart="A">Cart A</button>
            <button type="button" data-cart="B">Cart B</button>
            <button type="button" data-cart="C">Cart C</button>
          </div>
          <h2>Give it a push</h2>
          <p class="motion-model">${model} Push left or right for 2 seconds, then watch what the cart does when the push is off.</p>
          <label class="motion-field" for="motion-force">Net force <output for="motion-force"></output></label>
          <input type="range" id="motion-force" min="-12" max="12" step="1" value="8">
          <div class="motion-action"><button type="button" class="button solid" id="motion-run"><span data-icon="push"></span> Run the push</button></div>
          <form class="motion-estimate">
            <label for="motion-mass">What mass fits the reading?</label>
            <div><input type="number" id="motion-mass" name="mass" min=".1" max="30" step=".1" inputmode="decimal" required>
              <span>kg</span><button type="submit" class="button outline">Check label</button></div>
          </form>
          <details class="motion-hint"><summary>How to work it out</summary>
            <p>Measure how much velocity changed in 2 s to find the acceleration. Divide the push in newtons by that acceleration to get the mass in kilograms.</p>
            <p><strong>Mass</strong> tells how hard it is to change the cart’s motion. <strong>Velocity</strong> is speed with a direction. <strong>Acceleration</strong> tells how much velocity changes each second.</p>
          </details>
        </div>
        <section class="motion-instrument" aria-label="Track and velocity graph">
          <div class="motion-instrument-title"><h2>Track and trace</h2><span id="motion-stage">Ready at 0 m</span></div>
          <canvas role="img" class="motion-plot" aria-label="A moving cart on a marked rail, with a graph of its signed velocity underneath"></canvas>
          <dl class="motion-readouts">
            <div><dt>Time</dt><dd>0 s</dd></div><div><dt>Velocity</dt><dd>0 m/s</dd></div>
            <div><dt>Acceleration</dt><dd>0 m/s²</dd></div><div><dt>Force now</dt><dd>0 N</dd></div>
          </dl>
          <p id="motion-result" class="motion-result" role="status"></p>
        </section>
      </article>
      <section class="motion-notebook" aria-labelledby="motion-notebook-title">
        <h2 id="motion-notebook-title">Missing labels</h2>
        <ol class="motion-labels"></ol>
        <p id="motion-unlock" hidden></p>
        <details class="motion-explain">
          <summary>Explain the coast to Pip</summary>
          <p>Pip says, “Once the push stops, the cart should stop too.” What would you show him from the graph?</p>
          <label for="motion-note">Your explanation</label>
          <textarea id="motion-note" rows="3" maxlength="400"></textarea>
          <button type="button" class="button outline" id="motion-save-note">Save explanation</button>
          <details><summary>Check your explanation</summary>
            <p>Look at what changes in each half of the graph. During the push, the line slopes because velocity is changing. When the push ends, the line goes flat at the velocity the cart has reached. Zero net force means zero acceleration.</p>
          </details>
        </details>
      </section>`;
    const q = selector=>root.querySelector(selector);
    const canvas = q('.motion-plot');
    const force = q('#motion-force');
    const go = q('#motion-run');
    const check = q('.motion-estimate');
    const input = q('#motion-mass');
    const note = q('#motion-note');
    const message = q('#motion-result');
    const pick = Array.from(root.querySelectorAll('[data-cart]'));
    const values = Array.from(root.querySelectorAll('.motion-readouts dd'));
    let cart = {t:0,x:0,v:0};
    let trialForce = 0;
    let active = false;
    let dirty = true;
    let lastReadings = '';

    function prompt(text) { message.textContent = text; }
    function labelForce() {
      q('.motion-field output').textContent = force.value+' N';
      force.style.setProperty('--progress',(Number(force.value)+12)/24*100+'%');
    }
    function renderLabels() {
      q('.motion-labels').replaceChildren(...Object.entries(crates).map(([id,mass])=>{
        const entry = document.createElement('li');
        entry.textContent = 'Cart '+id+' · '+(state.solved.includes(id)?mass+' kg':'label missing');
        return entry;
      }));
      const finished = state.solved.length===3;
      const unlock = q('#motion-unlock');
      unlock.hidden = !finished;
      if (!finished) return;
      const ids = Object.keys(crates);
      const match = ids.flatMap((a,i)=>ids.slice(i+1).map(b=>[a,b])).find(([a,b])=>{
        const first = state.results[a], second = state.results[b];
        return first?.force && second?.force && Math.abs(first.velocity-second.velocity)<.01;
      });
      const code = 'Rack code '+Object.values(crates).join('')+'. ';
      if (match) {
        const [a,b] = match;
        const first = state.results[a], second = state.results[b];
        unlock.textContent = code+'Matched traces. Cart '+a+' at '+first.force+' N and cart '+b+' at '+second.force+
          ' N both changed velocity by '+f(first.velocity)+' m/s in 2 s. Both pushes gave the same force per kilogram.';
      } else {
        unlock.textContent = code+'Try another test. Can you make two different carts accelerate at the same rate? Change the push to match their velocity traces.';
      }
    }
    function setRunning(running) {
      active = running;
      go.disabled = running;
      force.disabled = running;
      for (const button of pick) button.disabled = running;
      input.disabled = running;
      check.querySelector('button').disabled = running;
    }
    function selectCart() {
      for (const button of pick) button.setAttribute('aria-pressed',button.dataset.cart===state.crate);
      cart = {t:0,x:0,v:0};
      trialForce = 0;
      input.value = '';
      const old = state.results[state.crate];
      prompt(old ? 'Last test · '+old.force+' N changed velocity by '+f(old.velocity)+' m/s in 2 s.' : '');
      dirty = true;
    }
    for (const button of pick) button.onclick = () => {
      state.crate = button.dataset.cart;
      persist();
      selectCart();
    };
    force.oninput = labelForce;
    go.onclick = () => {
      cart = {t:0,x:0,v:0};
      trialForce = Number(force.value);
      setRunning(true);
      prompt(trialForce ? '' : 'No push. Watch the readings for a moment.');
      if (matchMedia('(max-width: 700px)').matches && canvas.getBoundingClientRect().bottom>window.innerHeight) {
        q('.motion-instrument').scrollIntoView({block:'start',behavior:'instant'});
      }
    };
    check.onsubmit = event => {
      event.preventDefault();
      const result = state.results[state.crate];
      if (!result?.force) {
        prompt('Run a test with a nonzero push first. With no net force, every cart here has zero acceleration.');
        return;
      }
      const mass = Number(input.value);
      const measured = result.force/(result.velocity/PUSH);
      if (Math.abs(mass-measured)>.05) {
        prompt('The last push was '+result.force+' N. Velocity changed by '+f(result.velocity)+' m/s in 2 s. Divide the velocity change by 2 first, then divide the force by that acceleration.');
        return;
      }
      if (!state.solved.includes(state.crate)) state.solved.push(state.crate);
      persist();
      renderLabels();
      prompt('Cart '+state.crate+' has a mass of '+f(measured)+' kg. '+result.force+' N ÷ '+f(result.velocity/PUSH)+' m/s² gives '+f(measured)+' kg.');
    };
    note.value = state.explanation;
    note.onchange = () => { state.explanation=note.value; persist(); };
    q('#motion-save-note').onclick = () => {
      state.explanation = note.value;
      persist();
      q('#motion-save-note').textContent = 'Explanation saved';
    };
    note.oninput = () => { q('#motion-save-note').textContent='Save explanation'; };

    function frame(dt) {
      const mass = crates[state.crate];
      if (active) {
        advance(cart,dt,mass,trialForce);
        if (cart.t>=END-.00001) {
          setRunning(false);
          const result = {force:trialForce,velocity:cart.v};
          state.results[state.crate] = result;
          persist();
          renderLabels();
          if (trialForce) {
            prompt(trialForce+' N changed velocity by '+f(result.velocity)+' m/s in 2 s. Then acceleration fell to zero and velocity held steady. Use the push reading to find the mass.');
          } else prompt('With zero net force the cart stayed at rest. Try a nonzero push to measure its mass.');
        }
        dirty = true;
      }
      if (!dirty) return;
      const movingForce = active && cart.t<PUSH ? trialForce : 0;
      const items = [f(cart.t,1)+' s',f(cart.v,1)+' m/s',f(movingForce/mass,1)+' m/s²',movingForce+' N'];
      const text = items.join('|');
      if (text!==lastReadings) {
        items.forEach((item,i)=>{values[i].textContent=item;});
        lastReadings = text;
      }
      q('#motion-stage').textContent = cart.t===0 ? 'Ready at 0 m' : cart.t<PUSH ? 'Push on' : 'Push off';
      if (draw(canvas,cart,trialForce,mass,state.crate)) dirty = false;
    }

    new ResizeObserver(()=>{dirty=true;}).observe(canvas);
    selectCart();
    labelForce();
    renderLabels();
    Art.icons(root);
    return {frame};
  }

  function draw(canvas,cart,force,mass,crate) {
    const block = Art.fit(canvas);
    if (!block) return false;
    const {ctx,width:w,height:h} = block;
    const axis = h*.30;
    const left = 30, right = w-19;
    const tx = t=>left+t/END*(right-left);
    const px = metres=>w/2+metres/34*(w/2-23);
    const vTop = axis+56, vBottom = h-22;
    const vMid = (vTop+vBottom)/2;
    const vy = velocity=>vMid-velocity/12*(vBottom-vTop)/2;
    const ink = '#524638', rust = '#9a422a', sage = '#3c6050';
    ctx.fillStyle='#f0e4cc'; ctx.fillRect(0,0,w,h);
    ctx.font='11px Courier New, monospace';
    ctx.fillStyle=ink; ctx.textAlign='center';
    line(left,axis,right,axis,ink);
    const spacing = w<400?16:8;
    for (let i=-32;i<=32;i+=spacing) {
      line(px(i),axis,px(i),axis+5,ink);
      ctx.fillText(i+' m',px(i),axis+19);
    }
    const x = px(cart.x);
    ctx.fillStyle='#dab15b'; ctx.fillRect(x-17,axis-20,34,14);
    ctx.strokeStyle=ink; ctx.strokeRect(x-17,axis-20,34,14);
    ctx.fillStyle=ink; ctx.fillText(crate,x,axis-9);
    dot(x-10,axis-4,3.8); dot(x+10,axis-4,3.8);
    if (cart.t>0&&cart.t<PUSH&&force) {
      const sign=Math.sign(force);
      line(x,axis-34,x+29*sign,axis-34,rust);
      line(x+29*sign,axis-34,x+22*sign,axis-38,rust);
      line(x+29*sign,axis-34,x+22*sign,axis-30,rust);
    }
    ctx.fillStyle='#e3e8d4';ctx.fillRect(tx(PUSH),vTop,right-tx(PUSH),vBottom-vTop);
    for (const level of [-10,0,10]) {
      line(left,vy(level),right,vy(level),level===0?ink:'#d0bea0');
      ctx.fillStyle=ink;ctx.fillText(level,left-15,vy(level)+3);
    }
    ctx.textAlign='left';ctx.fillStyle=ink;
    ctx.fillText('Velocity (m/s)',left,vTop-8);
    ctx.textAlign='center';
    for (const t of [0,1,2,3]) {
      line(tx(t),vBottom,tx(t),vBottom+4,ink);
      ctx.fillText(t+' s',tx(t),h-7);
    }
    ctx.setLineDash([3,4]);line(tx(PUSH),vTop,tx(PUSH),vBottom,sage);ctx.setLineDash([]);
    const a=force/mass;
    const pushed=Math.min(cart.t,PUSH);
    ctx.lineWidth=2;
    line(tx(0),vy(0),tx(pushed),vy(a*pushed),rust);
    if(cart.t>PUSH) line(tx(PUSH),vy(a*PUSH),tx(cart.t),vy(cart.v),sage);
    ctx.lineWidth=1;ctx.fillStyle=rust;dot(tx(cart.t),vy(cart.v),3.3);
    return true;

    function line(x1,y1,x2,y2,color) {
      ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
    }
    function dot(x,y,r){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
  }

  return {read,init,advance};
})();
