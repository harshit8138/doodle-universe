'use strict';

const DropBench = (() => {
  const {Earth,Moon} = Physics.planets;
  const earth = {gravity:Earth.gravity,air:Earth.air,wind:0};
  const lunarVacuum = {...earth,gravity:Moon.gravity,air:0};
  const earthlyVacuum = {...earth,air:0};
  const ball = (name,planet) => ({name,sample:'ball',planet});
  const paper = (name,planet) => ({name,sample:'paper',planet});
  const landingOptions = [['a','A lands first'],['tie','They land together'],['b','B lands first']];
  const studies = {
    vacuum: {
      title:'Vacuum race', labels:['Sample (shape and mass)','The same height and Earth gravity in vacuum'],
      prompt:'A ball and a sheet of paper leave the same height in a vacuum chamber with Earth gravity. Which touches down first?',
      samples:[ball('Ball',earthlyVacuum),paper('Paper',earthlyVacuum)],
      options:landingOptions,
      reference:['Watch Apollo 15’s Moon drop','https://science.nasa.gov/resource/the-apollo-15-hammer-feather-drop/'],
      explain: (a,b,h) => 'The ball and paper reach the floor together. Both accelerate at 9.81 m/s² in this vacuum chamber. The ideal fall time from ' +
        h + ' m is ' + Math.sqrt(2*h/earthlyVacuum.gravity).toFixed(2) + ' s. Compare 2 m and 4 m to see whether doubling the height doubles the time.'
    },
    air: {
      title:'Add air', labels:['Sample (shape and mass)','The same height and Earth gravity in still air'],
      prompt:'Repeat the ball-and-paper drop in still air. Does the result from the vacuum race hold here?',
      samples:[ball('Ball',earth),paper('Paper',earth)],
      options:landingOptions,
      reference:['Look up NASA’s drag equation','https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/drag-equation/'],
      explain: (a,b) => 'The paper takes ' + (Number(b.duration.toFixed(2))-Number(a.duration.toFixed(2))).toFixed(2) +
        ' s longer. In this model it has more air resistance per kilogram. Drop the pair from 1 m and 8 m to see how the gap grows.'
    },
    gravity: {
      title:'Change gravity', labels:['Gravity','The same ball, height and vacuum'],
      prompt:'Use identical balls in vacuum. One has Moon gravity, the other Earth gravity. Which timer stops first?',
      samples:[ball('Moon gravity',lunarVacuum),ball('Earth gravity',earthlyVacuum)],
      options:landingOptions,
      explain: (a,b) => 'Both balls accelerate all the way down. The Moon-gravity drop takes ' + (a.duration/b.duration).toFixed(2) +
        ' times as long. Compare that with √(9.81 ÷ 1.62). Does changing the height change the ratio?'
    },
    wind: {
      title:'Reverse the wind', labels:['Wind direction','The same paper, height, gravity and air'],
      prompt:'A 3 m/s wind blows left in A and right in B. Which way will the paper in A miss the release line?',
      samples:[paper('Wind toward left',{...earth,wind:-3}),paper('Wind toward right',{...earth,wind:3})],
      options:[['left','Left'],['center','On the line'],['right','Right']],
      explain: (a,b) => 'The papers land ' + direction(a.drift) + ' and ' + direction(b.drift) +
        ' of the release line. Reversing the wind reverses the drift. The equal wind speeds mean both papers spend the same time in the air.'
    }
  };
  const colors = ['#913a22','#365a4e'];
  const direction = x => Math.abs(x)<.005 ? 'on the line' : Math.abs(x).toFixed(2) + ' m ' + (x < 0 ? 'left' : 'right');
  const STEP = 1/120;

  function readLog(records) {
    const fields = ['duration','speed','drift'];
    if (!Array.isArray(records)) return [];
    const seen = new Set();
    return records.filter(row => row && Object.hasOwn(studies,row.study) &&
      typeof row.height === 'number' && row.height >= 1 && row.height <= 8 &&
      Array.isArray(row.results) && row.results.length === 2 &&
      row.results.every(result => result && fields.every(field=>Number.isFinite(result[field]))))
      .filter(row => {
        const key = row.study + '-' + row.height;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0,16).map(row=>({
        study:row.study, height:row.height,
        prediction:studies[row.study].options.some(([value])=>value===row.prediction) ? row.prediction : '',
        results:row.results.map(result=>Object.fromEntries(fields.map(field=>[field,result[field]])))
      }));
  }

  function init(root, log, save) {
    root.innerHTML = `
      <div class="heading mode-heading bench-heading">
        <div><h1 id="bench-title" tabindex="-1">Drop bench<span>.</span></h1><p>Predict a landing, release two samples, and read their tracks.</p></div>
        <button type="button" class="button outline" id="bench-exit">Back to Planet Lab</button>
      </div>
      <div class="bench-sheet">
        <div class="bench-studies" role="group" aria-label="Drop investigations"></div>
        <div class="bench-layout">
          <div class="bench-controls">
            <h2 id="bench-study-title"></h2>
            <p class="bench-prompt"></p>
            <dl class="bench-variables"><dt>Change</dt><dd></dd><dt>Keep</dt><dd></dd></dl>
            <label class="bench-height" for="bench-height">Release height <output for="bench-height"></output></label>
            <input id="bench-height" type="range" min="1" max="8" step=".5" value="5">
            <label class="bench-guess" for="bench-guess">Your prediction <select id="bench-guess"></select></label>
            <div class="bench-actions">
              <button type="button" class="button solid" id="bench-run"><span data-icon="drop"></span> Release both</button>
              <button type="button" class="button outline" id="bench-cancel" hidden>Cancel drop</button>
            </div>
          </div>
          <div class="bench-readout">
            <div class="bench-labels"></div>
            <canvas class="bench-plot" role="img" aria-label="Two equal-scale side-by-side diagrams of the falling samples"></canvas>
            <table class="bench-results">
              <caption>First contact with the floor</caption>
              <thead><tr><th scope="col">Sample</th><th scope="col">Time</th><th scope="col">Downward speed</th><th scope="col">Drift</th></tr></thead>
              <tbody></tbody>
            </table>
          </div>
        </div>
        <div class="bench-conclusion">
          <div class="bench-findings"><p role="status" class="bench-result-note"></p>
            <a class="text-button bench-reference" target="_blank" rel="noopener" hidden></a></div>
          <button type="button" class="button outline" id="bench-save" disabled><span data-icon="bookmark"></span> Save reading</button>
        </div>
      </div>
      <section class="bench-notebook" aria-labelledby="bench-log-title">
        <h2 id="bench-log-title">Bench notebook</h2>
        <div class="bench-log"></div>
      </section>`;
    const q = selector => root.querySelector(selector);
    const selector = q('.bench-studies');
    const height = q('#bench-height');
    const guess = q('#bench-guess');
    const run = q('#bench-run');
    const cancel = q('#bench-cancel');
    const saveButton = q('#bench-save');
    const note = q('.bench-result-note');
    const reference = q('.bench-reference');
    const graph = q('canvas');
    const table = q('tbody');

    let studyKey = 'vacuum';
    let lanes = [];
    let running = false;
    let reading = null;
    let prediction = '';
    let accumulator = 0;
    let dirty = true;

    for (const [id,study] of Object.entries(studies)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = study.title;
      button.dataset.study = id;
      button.onclick = () => {
        studyKey = id;
        setup();
      };
      selector.append(button);
    }

    function setup() {
      const study = studies[studyKey];
      for (const button of selector.children) button.setAttribute('aria-pressed',button.dataset.study===studyKey);
      q('#bench-study-title').textContent = study.title;
      q('.bench-prompt').textContent = study.prompt;
      root.querySelectorAll('.bench-variables dd').forEach((item,i)=>{item.textContent=study.labels[i];});
      guess.replaceChildren(new Option('Choose when ready',''), ...study.options.map(([value,label])=>new Option(label,value)));
      q('.bench-labels').innerHTML = study.samples.map(({name,planet},i) => `
        <div><strong class="bench-letter">${i===0?'A':'B'}</strong><span><b>${name}</b><small>${planet.gravity} m/s² · ${planet.air ? 'air' : 'vacuum'}</small></span></div>`).join('');
      clear();
    }

    function clear() {
      lanes = [];
      reading = null;
      running = false;
      accumulator = 0;
      run.disabled = false;
      cancel.hidden = true;
      saveButton.disabled = true;
      note.textContent = '';
      reference.hidden = true;
      q('output').textContent = height.value + ' m';
      height.style.setProperty('--progress', (Number(height.value)-1)/7*100+'%');
      updateResults();
      dirty = true;
    }

    function updateResults() {
      table.innerHTML = studies[studyKey].samples.map((_,i)=>{
        const impact = lanes[i]?.impact;
        return `<tr><th scope="row">${i===0?'A':'B'}</th><td>${impact ? impact.duration.toFixed(2)+' s' : '—'}</td>
          <td>${impact ? impact.speed.toFixed(2)+' m/s' : '—'}</td><td>${impact ? direction(impact.drift) : '—'}</td></tr>`;
      }).join('');
    }

    function renderLog() {
      q('.bench-log').innerHTML = log.length ? '<ul>' + log.map(entry => {
        const study = studies[entry.study];
        const guessText = study.options.find(([value])=>value===entry.prediction)?.[1];
        return '<li><div><strong>' + study.title + '</strong><span> · ' + entry.height + ' m</span>' +
          (guessText ? '<small>Prediction · ' + guessText + '</small>' : '') + '</div><div>' +
          entry.results.map((result,i)=>'<span>' + (i===0?'A':'B') + ' · ' + result.duration.toFixed(2) +
            ' s · ' + result.speed.toFixed(2) + ' m/s down · ' + direction(result.drift) + '</span>').join('') + '</div></li>';
      }).join('') + '</ul>' : '<p>Saved measurements appear here so you can compare drops from different heights.</p>';
    }

    run.onclick = () => {
      prediction = guess.value;
      clear();
      lanes = studies[studyKey].samples.map(({planet,sample})=>{
        const lane = {impact:null};
        lane.world = new Physics.World({...Earth,...planet}, Physics.starter(), event=>{
          if (event.type !== 'impact') return;
          const {duration,speed,drift} = event;
          lane.impact = {duration,speed,drift};
          updateResults();
        });
        lane.object = lane.world.dropSample(sample,Number(height.value));
        return lane;
      });
      note.textContent = 'Both samples released.';
      run.disabled = true;
      cancel.hidden = false;
      running = true;
      const plotBounds = graph.getBoundingClientRect();
      if (matchMedia('(max-width: 650px)').matches && plotBounds.bottom > window.innerHeight) {
        q('.bench-readout').scrollIntoView({block:'start',behavior:'instant'});
      }
    };
    cancel.onclick = clear;
    height.oninput = clear;
    saveButton.onclick = () => {
      if (!reading) return;
      const old = log.findIndex(row=>row.study===reading.study && row.height===reading.height);
      if (old >= 0) log.splice(old,1);
      log.unshift(reading);
      if (log.length>16) log.pop();
      save();
      renderLog();
      saveButton.disabled = true;
    };

    function frame(dt) {
      if (running) {
        accumulator += dt;
        while (accumulator >= STEP) {
          for (const lane of lanes) if (!lane.impact) lane.world.update(STEP);
          accumulator -= STEP;
        }
        if (lanes.every(lane=>lane.impact)) {
          running = false;
          run.disabled = false;
          cancel.hidden = true;
          saveButton.disabled = false;
          const [a,b] = lanes.map(lane=>lane.impact);
          reading = {study:studyKey,height:Number(height.value),prediction,results:[a,b]};
          const outcome = studyKey === 'wind' ? (a.drift < -.005 ? 'left' : a.drift > .005 ? 'right' : 'center') :
            Math.abs(a.duration-b.duration)<.005 ? 'tie' : a.duration < b.duration ? 'a' : 'b';
          const verdict = prediction ? (prediction===outcome ? 'Your prediction matched. ' : 'Your prediction differed. ') : '';
          const study = studies[studyKey];
          note.textContent = verdict + study.explain(a,b,reading.height);
          if (study.reference) {
            [reference.textContent,reference.href] = study.reference;
            reference.hidden = false;
          }
        }
        dirty = true;
      }
      if (dirty && draw(graph,studies[studyKey],Number(height.value),lanes)) dirty = false;
    }
    new ResizeObserver(()=>{dirty=true;}).observe(graph);
    setup();
    renderLog();
    Art.icons(root);
    return {frame};
  }

  function draw(canvas,study,height,lanes) {
    const box = Art.fit(canvas);
    if (!box) return false;
    const {ctx,width:w,height:h} = box;
    const scale = Math.min((h-35)/8.8,(w/2-32)/12);
    const ground = h-23-Math.max(0,(h-35-8.8*scale)/2);
    ctx.fillStyle = '#f2e6cc';
    ctx.fillRect(0,0,w,h);
    ctx.lineWidth = 1;
    ctx.font = '10px Courier New,monospace';
    ctx.textBaseline = 'middle';
    for (let i=0;i<2;i++) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(i*w/2,0,w/2,h);
      ctx.clip();
      const center = w*(i===0?.25:.75);
      const lane = lanes[i];
      const release = Array.isArray(height) ? height[i] : height;
      const color = colors[i];
      const x = metres => center + metres*scale;
      const y = metres => ground - metres*scale;
      for (let metres=-6;metres<=6;metres++) line(x(metres),y(8.5),x(metres),ground,'#dfceae');
      for (let metres=0;metres<=8;metres++) line(x(-6),y(metres),x(6),y(metres),'#dbcaac');
      ctx.fillStyle = '#665543';
      ctx.textAlign = 'right';
      for (const metres of [2,4,6,8]) ctx.fillText(metres+'m',x(-6)-3,y(metres));
      line(i*w/2+6,ground,(i+1)*w/2-6,ground,'#6d5a46');
      ctx.setLineDash([3,4]);
      line(center,y(8.5),center,ground,'#94775a');
      ctx.setLineDash([]);
      line(center-9,y(release),center+9,y(release),color);
      const object = lane?.object;
      if (object) {
        ctx.fillStyle = color;
        ctx.globalAlpha = .43;
        for (const point of object.trail) {
          ctx.beginPath();
          ctx.arc(x(point.x-object.startX),y(point.y),1.6,0,2*Math.PI);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      const sampleX = x(lane?.impact?.drift ?? (object ? object.x-object.startX : 0));
      const sampleY = y(lane?.impact ? 0 : object?.y ?? release);
      ctx.save();
      ctx.translate(sampleX,sampleY-5);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (study.samples[i].sample === 'ball') {
        ctx.fillStyle = '#e4a957';
        ctx.arc(0,0,5,0,2*Math.PI);
      } else {
        ctx.fillStyle = '#fff5dc';
        ctx.moveTo(-7,1);
        ctx.lineTo(4,-5);
        ctx.lineTo(7,0);
        ctx.lineTo(-4,5);
        ctx.closePath();
      }
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      if (lane?.impact) {
        line(sampleX,ground+1,sampleX,ground+8,color);
        ctx.fillStyle = color;
        ctx.textAlign = sampleX>center?'right':'left';
        ctx.fillText(lane.impact.duration.toFixed(2)+' s',sampleX+(sampleX>center?-3:3),ground+14);
      }
      ctx.restore();
    }
    line(w/2,0,w/2,h,'#6d5a46');
    return true;

    function line(x1,y1,x2,y2,color) {
      ctx.strokeStyle = color;
      ctx.beginPath();
      ctx.moveTo(x1,y1);
      ctx.lineTo(x2,y2);
      ctx.stroke();
    }
  }

  return {init,readLog,draw};
})();
