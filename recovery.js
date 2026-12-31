'use strict';

const Recovery = (() => {
  const sites = {
    basin:{name:'Red Basin',height:5.5,gravity:3.71,air:1.15,wind:2.6,bay:1.2,safe:3.2,ground:'#c58c61',ridge:'#d9b087'},
    flats:{name:'Salt Flats',height:5.5,gravity:5.6,air:1.25,wind:-3.5,bay:.8,safe:3.3,ground:'#a99b78',ridge:'#d5c897'},
    rim:{name:'Rim Station',height:6,gravity:7.7,air:1.6,wind:4.1,bay:.55,safe:3.25,ground:'#9a8f72',ridge:'#c4ad86'}
  };
  const steps = ['Trace the air','Calibrate','Land the recorder'];
  const STEP = 1/120;
  const decimal = (value,precision=2) => Number(value.toFixed(precision)).toString();
  const direction = value => Math.abs(value)<.005 ? 'on centre' :
    Math.abs(value).toFixed(2)+' m '+(value<0?'left':'right');
  const landing = value => Math.abs(value)<.005 ? 'on the bay centre line' : direction(value)+' of the bay centre';
  const inside = (record,site) => Math.abs(record.release+record.drift)<=site.bay;
  const gentle = (record,site) => record.speed<=site.safe;
  const passed = (record,site) => inside(record,site) && gentle(record,site);

  function readRecord(record) {
    if (!record || ![record.duration,record.speed,record.drift,record.release].every(Number.isFinite)
      || record.duration<=0 || record.duration>30 || record.speed<0 || record.speed>30 ||
      Math.abs(record.drift)>25 || Math.abs(record.release)>12) return null;
    const trail = Array.isArray(record.trail) ? record.trail.filter(point=>point &&
      Number.isFinite(point.x) && Math.abs(point.x)<=38 && Number.isFinite(point.y) && point.y>=0 && point.y<=8)
      .slice(0,60).map(({x,y})=>({x,y})) : [];
    return {duration:record.duration,speed:record.speed,drift:record.drift,release:record.release,canopy:record.canopy===true,trail};
  }
  function read(saved) {
    const entries = Object.fromEntries(Object.entries(sites).map(([id,site])=>{
      const old = saved?.entries?.[id];
      const probe = readRecord(old?.probe);
      const packed = readRecord(old?.packed);
      const open = readRecord(old?.open);
      const recovered = readRecord(old?.recovered);
      return [id,{
        probe:probe?.release===0 && !probe.canopy ? probe : null,
        packed:packed?.release===0 && !packed.canopy ? packed : null,
        open:open?.release===0 && open.canopy ? open : null,
        last:readRecord(old?.last),
        recovered:recovered && passed(recovered,site) ? recovered : null,
        release:Number.isFinite(old?.release) ? Physics.clamp(Math.round(old.release*4)/4,-12,12) : 0,
        canopy:old?.canopy!==false
      }];
    }));
    return {site:Object.hasOwn(sites,saved?.site)?saved.site:'basin',entries};
  }
  function phase(log) {
    if (!log.probe) return 0;
    if (!log.packed || !log.open) return 1;
    return log.recovered ? 3 : 2;
  }
  function createDrop(site,kind,release,canopy) {
    const {gravity,air,wind,height} = site;
    const trial = {record:null};
    const world = new Physics.World({...Physics.planets.Earth,gravity,air,wind,temp:15},
      {...Physics.starter(),parts:{}},event=>{
        if (event.type==='impact') {
          trial.record = {duration:event.duration,drift:event.drift,speed:event.speed,release,canopy};
        }
      });
    trial.object = world.dropSample(kind,height,0,{x:release,canopy});
    trial.world = world;
    return trial;
  }

  function init(root,state,persist) {
    root.innerHTML = `
      <div class="heading mode-heading recovery-heading">
        <div><h1 id="recovery-title" tabindex="-1">Weather drop<span>.</span></h1>
          <p>Land a spare weather recorder in the service bay. Use your test readings to bring it in gently.</p></div>
        <button type="button" class="button outline" id="recovery-exit">Back to Planet Lab</button>
      </div>
      <article class="recovery-sheet">
        <header class="recovery-header">
          <ol class="recovery-steps" aria-label="Recovery progress"></ol>
          <div class="recovery-site-control"><label for="recovery-site">Test site</label><select id="recovery-site"></select></div>
        </header>
        <div class="recovery-layout">
          <section class="recovery-controls">
            <h2 id="recovery-instruction-title"></h2>
            <p id="recovery-instructions"></p>
            <fieldset class="recovery-canopy" hidden>
              <legend>Canopy</legend>
              <label><input type="radio" name="recovery-canopy" value="packed" checked> Packed</label>
              <label><input type="radio" name="recovery-canopy" value="open"> Open</label>
            </fieldset>
            <div class="recovery-aim" hidden>
              <label for="recovery-offset">Release position <output for="recovery-offset"></output></label>
              <input id="recovery-offset" type="range" min="-12" max="12" step=".25" value="0">
              <div class="recovery-range-labels"><span>Left of bay</span><span>Right of bay</span></div>
            </div>
            <div class="recovery-actions">
              <button type="button" id="recovery-run" class="button solid"><span data-icon="drop"></span><span>Drop a paper strip</span></button>
              <button type="button" id="recovery-repeat" class="button outline" hidden>Replay the landing</button>
            </div>
          </section>
          <section class="recovery-instrument" aria-label="Weather drop tracks">
            <div class="recovery-caption"><strong>Drop track</strong><span></span>
              <button type="button" id="recovery-cancel" class="small-button" hidden>Cancel drop</button></div>
            <canvas class="recovery-plot" role="img" aria-label="A plot of height and distance from the centre of the service bay"></canvas>
            <div class="recovery-result">
              <p class="recovery-message" role="status"></p>
              <button type="button" id="recovery-next" class="button solid" hidden></button>
            </div>
          </section>
        </div>
        <section class="recovery-log" aria-labelledby="recovery-log-title" hidden>
          <h2 id="recovery-log-title">Field readings</h2>
          <table><thead><tr><th scope="col">Drop</th><th scope="col">Fall time</th><th scope="col">Downward speed</th><th scope="col">Drift</th></tr></thead><tbody></tbody></table>
          <p class="recovery-closure" hidden></p>
        </section>
      </article>`;
    const q = selector=>root.querySelector(selector);
    const siteSelect = q('#recovery-site');
    const plot = q('.recovery-plot');
    const run = q('#recovery-run');
    const cancel = q('#recovery-cancel');
    const next = q('#recovery-next');
    const repeat = q('#recovery-repeat');
    const offset = q('#recovery-offset');
    const canopyGroup = q('.recovery-canopy');
    const radios = Array.from(canopyGroup.querySelectorAll('input'));
    const result = q('.recovery-message');
    const logTable = q('.recovery-log');
    for (const [id,site] of Object.entries(sites)) siteSelect.add(new Option(site.name,id));

    let view;
    let canopy = false;
    let x = 0;
    let active = false;
    let replaying = false;
    let preview = false;
    let trial = null;
    let accumulator = 0;
    let dirty = true;
    const site = () => sites[state.site];
    const log = () => state.entries[state.site];

    function renderOffset() {
      offset.value = x;
      offset.style.setProperty('--progress',(x+12)/24*100+'%');
      q('.recovery-aim output').textContent = direction(x);
      dirty = true;
    }
    function resetView() {
      active = false;
      replaying = false;
      preview = false;
      trial = null;
      accumulator = 0;
      view = phase(log());
      canopy = view>=2 ? log().canopy : Boolean(log().packed);
      x = log().release;
      siteSelect.value = state.site;
      radios.forEach(radio=>{radio.checked=(radio.value==='open')===canopy;});
      result.textContent = '';
      renderOffset();
      render();
      if (view===3) result.textContent = messageFor(log().recovered);
      else if (view===2 && log().last) result.textContent = messageFor(log().last);
    }
    function written(record) {
      return record ? [record.duration.toFixed(2)+' s',record.speed.toFixed(2)+' m/s',direction(record.drift)] : ['—','—','—'];
    }
    function renderLog() {
      const rows = [['Paper strip','probe'],['Recorder, packed','packed'],['Recorder, open','open'],['Recovery drop','recovered']];
      const data = log();
      logTable.hidden = !data.probe;
      q('.recovery-log tbody').innerHTML = rows.filter(([,key])=>data[key] || key!=='recovered').map(([label,key])=>
        '<tr><th scope="row">'+label+'</th>'+written(data[key]).map(s=>'<td>'+s+'</td>').join('')+'</tr>').join('');
      const closure = q('.recovery-closure');
      closure.hidden = !data.recovered || !data.open || !data.packed;
      if (!closure.hidden) {
        closure.textContent = 'The open canopy reduced vertical impact speed from '+data.packed.speed.toFixed(2)+' to '+
          data.open.speed.toFixed(2)+' m/s. The larger canopy caught more wind, and the slower fall gave it longer to drift '+
          direction(data.open.drift)+' from the release line. '+
          'Your recovery drop finished '+landing(data.recovered.release+data.recovered.drift)+'.';
      }
    }
    function render() {
      const data = log();
      const progress = phase(data);
      const ready = progress>view && !replaying;
      const field = site();
      const instructions = [
        'Release a paper strip from the centre line. Its drift will show you which way the air is moving.',
        'Drop the recorder from the centre line twice, once with the canopy packed and once with it open. Read the speed and drift at first contact.',
        'Land within '+decimal(field.bay)+' m of the bay centre at '+decimal(field.safe)+' m/s down or slower. Use your calibration drift to choose a release point.',
        'Use the field readings to compare both canopy settings. Replay this landing or try another site.'
      ];
      q('#recovery-instruction-title').textContent = view===3 ? 'Recorder recovered' : steps[view];
      q('#recovery-instructions').textContent = instructions[view];
      q('.recovery-steps').innerHTML = steps.map((label,i)=>
        '<li'+(view===i?' aria-current="step"':'')+(progress>i?' class="done"':'')+'>'+label+'</li>').join('');
      q('.recovery-caption span').textContent = decimal(field.height)+' m release · '+decimal(field.gravity)+' m/s²';
      canopyGroup.hidden = view!==1 && view!==2;
      canopyGroup.disabled = active;
      q('.recovery-aim').hidden = view!==2;
      siteSelect.disabled = active;
      offset.disabled = active;
      run.disabled = active || ready;
      run.hidden = view>=3 || ready;
      run.lastElementChild.textContent = active ? 'Measuring…' : ['Drop a paper strip','Drop the recorder','Release for recovery'][view] || '';
      cancel.hidden = !active;
      repeat.hidden = view!==3;
      next.hidden = active || (!ready && view!==3);
      next.textContent = view===3 ? 'Try another site' : ['Calibrate the recorder','Aim for the bay','Open the field report'][view];
      renderLog();
      dirty = true;
    }
    function messageFor(record) {
      const field = site();
      const drift = direction(record.drift);
      const speed = record.speed.toFixed(2)+' m/s down';
      if (view===0) return 'The paper drifted '+drift+'. The wind pushes in that direction.';
      if (view===1) {
        const other = record.canopy ? 'packed' : 'open';
        const comparison = log()[other] ? ' Compare both rows before aiming for the bay.' : ' Now try the canopy '+other+'.';
        return (record.canopy?'Open':'Packed')+' canopy · '+speed+' · drift '+drift+'.'+comparison;
      }
      const land = record.release+record.drift;
      const reading = speed+' · landed '+landing(land)+'.';
      if (passed(record,field)) return 'Recorder recovered. '+reading;
      let help = '';
      if (!inside(record,field)) help += ' Shift the release '+(land>0?'left':'right')+'.';
      if (!gentle(record,field)) help += ' Try the open canopy and use its measured drift.';
      return reading+help;
    }
    function begin() {
      if (active || (!replaying && phase(log())>view) || view>=3) return;
      const release = view===2 ? x : 0;
      trial = createDrop(site(),view===0?'paper':'recorder',release,view>0 && canopy);
      active = true;
      preview = false;
      accumulator = 0;
      result.textContent = 'Released. Read the speed and drift at first contact.';
      render();
      if (matchMedia('(max-width: 700px)').matches && plot.getBoundingClientRect().bottom>window.innerHeight) {
        q('.recovery-instrument').scrollIntoView({block:'start',behavior:'instant'});
      }
    }
    function complete() {
      active = false;
      const record = {...trial.record,trail:trial.object.trail.map(({x,y})=>({x,y}))};
      const data = log();
      if (view===0) data.probe = record;
      else if (view===1) data[record.canopy?'open':'packed'] = record;
      else {
        data.last = record;
        if (passed(record,site())) {
          data.recovered = record;
          replaying = false;
        }
      }
      persist();
      result.textContent = messageFor(record);
      render();
    }
    function frame(dt) {
      if (active) {
        accumulator += dt;
        while (accumulator>=STEP && !trial.record) {
          trial.world.update(STEP);
          accumulator -= STEP;
        }
        if (trial.record) complete();
        dirty = true;
      }
      const previous = view===3 ? log().recovered : view===2 && !preview ? log().last : null;
      const release = trial?.object.startX ?? previous?.release ?? (view===2?x:0);
      if (dirty && draw(plot,site(),view,release,canopy,trial,previous)) dirty = false;
    }

    siteSelect.onchange = () => {
      state.site = siteSelect.value;
      persist();
      resetView();
    };
    for (const radio of radios) radio.onchange = () => {
      canopy = radio.value==='open';
      if (view===2) { log().canopy = canopy; persist(); }
      trial = null;
      preview = true;
      dirty = true;
    };
    offset.oninput = () => {
      x = Number(offset.value);
      log().release = x;
      trial = null;
      preview = true;
      renderOffset();
    };
    offset.onchange = persist;
    run.onclick = begin;
    cancel.onclick = () => {
      active = false;
      trial = null;
      result.textContent = 'Drop cancelled. The saved readings are still available.';
      render();
      run.focus({preventScroll:true});
    };
    repeat.onclick = () => {
      view = 2;
      replaying = true;
      preview = true;
      trial = null;
      result.textContent = 'Your calibration is saved. Choose a release point for another landing.';
      render();
      offset.focus({preventScroll:true});
    };
    next.onclick = () => {
      if (view===3) {
        const order = Object.keys(sites);
        state.site = order[(order.indexOf(state.site)+1)%order.length];
        persist();
      }
      resetView();
      q('#recovery-instruction-title').setAttribute('tabindex','-1');
      q('#recovery-instruction-title').focus({preventScroll:true});
      q('.recovery-controls').scrollIntoView({block:'nearest',behavior:'instant'});
    };
    new ResizeObserver(()=>{dirty=true;}).observe(plot);
    resetView();
    Art.icons(root);
    return {frame};
  }

  function draw(canvas,site,stage,release,canopy,trial,landed) {
    const fitted = Art.fit(canvas);
    if (!fitted) return false;
    const {ctx,width:w,height:h} = fitted;
    const border = 27;
    const floor = h-31;
    const seenX = trial?.object.x ?? (landed ? landed.release+landed.drift : release);
    const span = Math.ceil(Math.max(12,Math.abs(release)+1,Math.abs(seenX)+1)/4)*4;
    const x = distance => w/2+distance*(w-2*border)/(2*span);
    const y = height => floor-height*(h-66)/7;
    const left = '#655749';
    ctx.fillStyle = '#f1e4cc';
    ctx.fillRect(0,0,w,h);
    ctx.fillStyle = site.ridge;
    ctx.beginPath();
    ctx.moveTo(0,floor-14);
    for (let i=1;i<=8;i++) ctx.lineTo(w*i/8,floor-17-(i%3)*8-(i%2)*5);
    ctx.lineTo(w,floor); ctx.lineTo(0,floor); ctx.fill();
    ctx.fillStyle = site.ground;
    ctx.fillRect(0,floor,w,h-floor);
    ctx.fillStyle = '#e0e9cf';
    ctx.fillRect(x(-site.bay),floor-6,x(site.bay)-x(-site.bay),8);
    line(0,floor,x(-site.bay),floor,left);
    line(x(site.bay),floor,w,floor,left);
    line(x(-site.bay),floor-6,x(site.bay),floor-6,'#405845');
    ctx.font = '11px Courier New, monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#3f3429';
    const ticks = w<360 ? span/2 : 4;
    for (let metre=-span;metre<=span;metre+=ticks) {
      line(x(metre),floor,x(metre),floor+4,left);
      ctx.fillText(metre+'m',x(metre),h-8);
    }
    for (const metre of [2,4,6]) {
      line(border-5,y(metre),w-border+5,y(metre),'#d6ba93');
      ctx.fillText(metre+'m',15,y(metre)-3);
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = '#405845';
    ctx.fillText('BAY',x(0),floor+13);
    ctx.setLineDash([3,4]);
    line(x(release),y(site.height),x(release),floor,'#8d6d50');
    ctx.setLineDash([]);
    line(x(release)-8,y(site.height),x(release)+8,y(site.height),'#8d6d50');
    const trail = trial?.object.trail ?? landed?.trail ?? [];
    if (trail.length) {
      ctx.fillStyle = '#96482e';
      ctx.globalAlpha = .54;
      for (const point of trail) dot(x(point.x),y(point.y),2);
      ctx.globalAlpha = 1;
    }
    const yNow = trial?.object.y ?? (landed ? 0 : site.height);
    ctx.save();
    ctx.translate(x(seenX),y(yNow)-6);
    ctx.strokeStyle = '#50392b';
    ctx.lineWidth = 1.5;
    if (stage===0) {
      ctx.rotate(trial ? Math.sin(trial.object.age*10)*.38 : -.3);
      ctx.fillStyle = '#fcf2d4';
      ctx.fillRect(-8,-2,16,4);
      ctx.strokeRect(-8,-2,16,4);
    } else {
      if ((trial?.object.canopy ?? landed?.canopy ?? canopy) && yNow>0) {
        ctx.beginPath();
        ctx.moveTo(-18,-20);
        ctx.quadraticCurveTo(0,-44,18,-20);
        ctx.closePath();
        ctx.fillStyle = '#b95d40';
        ctx.fill(); ctx.stroke();
        line(-18,-20,-5,-5,'#50392b');
        line(18,-20,5,-5,'#50392b');
      }
      ctx.fillStyle = '#ecbd63';
      ctx.fillRect(-7,-5,14,10);
      ctx.strokeRect(-7,-5,14,10);
      ctx.fillStyle = '#405845';
      dot(3,0,1.5);
    }
    ctx.restore();
    return true;

    function line(x1,y1,x2,y2,color) {
      ctx.strokeStyle = color;
      ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
    }
    function dot(px,py,r) {
      ctx.beginPath();ctx.arc(px,py,r,0,Math.PI*2);ctx.fill();
    }
  }

  return {init,read,sites,phase,createDrop,passed};
})();
