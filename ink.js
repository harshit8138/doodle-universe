'use strict';

const InkLab = (() => {
  const names = ['secret','impostor','giant','hide'];
  const swatches = [InkArt.ink,InkArt.red,InkArt.blue,InkArt.gold];
  const pencil = name=>'<span data-icon="'+name+'"></span>';
  const starter = InkArt.rocket();
  const word = InkArt.word();

  function read(saved) {
    const state = InkFlight.read(saved);
    let total = 0;
    state.paper = [];
    if (Array.isArray(saved?.paper)) {
      for (const s of saved.paper.slice(0,120)) {
        if (!swatches.includes(s?.color) || !Array.isArray(s.points)) continue;
        const points = s.points.slice(0,Math.min(700,10000-total)).filter(p=>
          Array.isArray(p) && p.length===2 && p.every(Number.isFinite) && p[0]>=0 && p[0]<=240 && p[1]>=0 && p[1]<=120);
        if (points.length) state.paper.push({color:s.color,points});
        total+=points.length;
      }
    }
    return state;
  }
  function init(root,state,{persist,notify,openDialog,tone}) {
    const q = selector=>root.querySelector(selector);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let page = '', stage = '', color = swatches[0], pointer = null;
    let custom = [], received = null, strokes = state.paper, useStarter = !state.paper.length;
    let dots = [], second = word, first = starter, canvas, frameView, dirty = true;
    let time = 0, playing = false, slow = false, gravity = InkFlight.g, tracked = null;
    let trial, pick = -1, revealed = false, factor = 1, solved = false, pauseAtPicture = 0;
    let active = false, testing = false;

    root.innerHTML = `
      <div class="ink-spread">
        <div class="ink-copy" id="ink-copy"></div>
        <article class="ink-sheet" aria-label="Ink notebook">
          <div id="ink-work"></div>
        </article>
      </div>
      <nav class="ink-cases" aria-label="Experiments in ink">
        <a href="#secret" data-case="secret">${pencil('pencil')}<span><strong>The Secret Second</strong><small>Find the code in your drawing</small></span></a>
        <a href="#impostor" data-case="impostor">${InkArt.emblem('chase')}<span><strong>Find the impostor</strong><small>Spot the hidden push</small></span></a>
        <a href="#giant" data-case="giant">${InkArt.emblem('scale')}<span><strong>Make it gigantic</strong><small>From a desk to a stadium</small></span></a>
        <a href="#hide" data-case="hide">${InkArt.emblem('letter')}<span><strong>Hide a drawing</strong><small>Make a puzzle for someone</small></span></a>
      </nav>`;
    const copy = q('#ink-copy'), work = q('#ink-work');

    function heading(heading,description,label,extra='') {
      copy.innerHTML='<div class="ink-label">'+label+'</div><h1 tabindex="-1">'+heading+'</h1><p class="ink-prompt">'+description+'</p>'+extra;
    }
    function tools() {
      Art.icons(root);
      dirty = true;
      root.dataset.stage = stage;
      for (const a of root.querySelectorAll('[data-case]')) {
        a.hidden=a.dataset.case===page;
        a.toggleAttribute('data-solved',a.dataset.case==='secret'?state.solved:a.dataset.case==='giant'&&state.big);
      }
    }
    function display() {
      InkArt.pad(canvas,useStarter?starter:strokes);
      q('#ink-undo').disabled=!strokes.length;
      q('#ink-clear').disabled=!strokes.length && !useStarter;
      q('#ink-launch').disabled=!strokes.length && !useStarter;
      q('#ink-tip').textContent = useStarter ? 'Draw here or launch my rocket.' :
        strokes.length ? 'Your ink is ready.' : 'Draw something to start.';
    }
    function savePad() {
      if(page!=='hide' && !received) persist();
    }
    function point(event) {
      const r=canvas.getBoundingClientRect();
      return [Physics.clamp((event.clientX-r.left)/r.width,0,1)*240,
        Physics.clamp((event.clientY-r.top)/r.height,0,1)*120].map(v=>Math.round(v*10)/10);
    }
    function move(event) {
      if(pointer?.id!==event.pointerId) return;
      const p=point(event), points=pointer.stroke.points, last=points.at(-1);
      if(points.length>=pointer.limit || Math.hypot(p[0]-last[0],p[1]-last[1])<.45) return;
      points.push(p);
      dirty=true;
    }
    function finish(event) {
      if (!pointer || (event && event.pointerId!==pointer.id)) return;
      if(event?.type==='pointerup') move(event);
      pointer=null;
      savePad();
      dirty=true;
    }
    function drawPage() {
      playing=false; stage='draw';frameView=null;
      const maker=page==='hide';
      const headingText = maker ? 'Hide a <em>drawing</em>' : received ? 'Incoming <em>ink</em>' : 'The Secret <em>Second</em>';
      const prompt=maker ? 'Draw a symbol or an inside joke. Someone else will have to find it in a cloud of ink.' :
        received ? 'Someone left you a hidden picture. Draw something of your own, then launch it.' :
        'I hid a code in a drawing you haven’t made yet.';
      heading(headingText,prompt,maker?'YOUR TURN':received?'SEALED DRAWING':'FOR MY LITTLE BROTHER',InkArt.detective);
      work.innerHTML=`<div class="ink-bar">
        <div class="ink-pens" role="group" aria-label="Ink colours">${swatches.map((c,i)=>
          '<button type="button" aria-label="'+['Black ink','Red ink','Blue ink','Gold ink'][i]+'" aria-pressed="'+(color===c)+'" data-pen="'+i+'" style="--pen:'+c+'"></button>').join('')}</div>
        <div class="ink-edit"><button id="ink-undo">${pencil('reset')}Undo</button><button id="ink-clear">Clear</button></div>
        </div>
        <canvas id="ink-pad" width="640" height="320" aria-label="Draw here with your finger or mouse. You can also launch the example." tabindex="0"></canvas>
        <div class="ink-bottom"><p id="ink-tip"></p>
          <button class="button solid ink-send" id="ink-launch">${pencil(maker?'bookmark':'send')}${maker?'Seal drawing':'Launch ink'}</button>
        </div>`;
      canvas=q('#ink-pad');
      for(const pen of root.querySelectorAll('[data-pen]')) pen.onclick=()=>{
        color=swatches[Number(pen.dataset.pen)];
        for(const other of root.querySelectorAll('[data-pen]')) other.setAttribute('aria-pressed',other===pen);
      };
      canvas.onpointerdown=event=>{
        if(pointer || event.button!==0)return;
        const remaining=10000-strokes.reduce((n,s)=>n+s.points.length,0);
        if(strokes.length>=120 || remaining<1) {
          notify('Sketch limit reached. Undo a stroke or clear the body to keep drawing.');
          return;
        }
        canvas.setPointerCapture(event.pointerId);
        const stroke={color,points:[point(event)]};
        strokes.push(stroke);useStarter=false;
        pointer={id:event.pointerId,stroke,limit:Math.min(remaining,700)};
        dirty=true;
      };
      // Consume the stroke on the paper. A fast swipe can otherwise suppress
      // the next tap on Undo or Launch while the browser checks for a fling.
      canvas.addEventListener('touchmove',event=>{
        if (pointer && event.cancelable) event.preventDefault();
      },{passive:false});
      canvas.onpointermove=move;
      canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=finish;
      q('#ink-undo').onclick=()=>{
        finish();strokes.pop();savePad();display();
      };
      q('#ink-clear').onclick=()=>{
        finish();strokes.length=0;useStarter=false;savePad();display();
      };
      q('#ink-launch').onclick=()=>{
        finish();
        if (!strokes.length&&!useStarter)return;
        if(maker) {seal();return;}
        first=useStarter ? starter : strokes;
        second=received || word;
        dots=InkFlight.launch(first,second);
        flightPage();
      };
      tools();display();
    }

    function player(title,description) {
      work.innerHTML=`<div class="ink-bar"><strong>${title}</strong><output id="ink-clock">0.00 s</output></div>
        <canvas class="ink-film" aria-label="${description}" role="img"></canvas>
        <div class="ink-playback">
          <button class="small-button" id="ink-rewind" aria-label="Rewind to the start">${pencil('reset')}</button>
          <button class="small-button" id="ink-play"></button>
          <input id="ink-time" type="range" min="0" max="250" step="1" value="0" aria-label="Time ruler">
          <button class="small-button" id="ink-slow" aria-pressed="false">Slow</button>
        </div>
        <div class="ink-help" id="ink-help"></div>
        <div class="ink-tools" id="ink-tools"></div>`;
      canvas=q('.ink-film');
      q('#ink-time').oninput=event=>{
        stop();
        time=Number(event.target.value)/100;
        dirty=true;
      };
      q('#ink-rewind').onclick=()=>jump(0);
      q('#ink-play').onclick=()=>{
        if(playing){playing=false;pauseAtPicture=0;setPlayback();}
        else {
          if(time>=InkFlight.duration)time=0;
          playing=true;setPlayback();
        }
      };
      q('#ink-slow').onclick=event=>{
        slow=!slow;event.currentTarget.setAttribute('aria-pressed',slow);
      };
      slow=false;time=0;pauseAtPicture=0;testing=false;
      playing=!reduced.matches;
      if(!playing)time=stage==='chase'?InkFlight.duration:1;
      setPlayback();tools();
      tone('launch');
    }
    function setPlayback() {
      q('#ink-play').innerHTML=pencil(playing?'pause':'play')+(playing?'Pause':'Play');
      Art.icons(q('#ink-play'));
    }
    function stop() {
      playing=false;pauseAtPicture=0;testing=false;setPlayback();
    }
    function jump(t) {
      stop();time=t;dirty=true;
    }
    function message(text,tip) {
      const feedback=q('#ink-feedback');
      feedback.textContent=text;
      if(tip) {
        const note=document.createElement('span');
        note.textContent=tip;
        feedback.append(note);
      }
    }
    function flightPage() {
      stage='flight';
      solved=false;gravity=InkFlight.g;tracked=null;
      heading(received?'Find the <em>picture</em>':'Catch the <em>code</em>',
        received?'Pause on the other drawing. Use the time ruler to get the whole picture in focus.':
        'Two pictures are hiding in one flight. Rewind the ink until you can read four letters.',
        received?'INCOMING INK':'THE SECRET SECOND',
        '<div id="ink-task"></div><p id="ink-feedback" role="status"></p>');
      player('Ink in flight','Ink dots in free fall. Pause and move the time ruler to find the second picture.');
      q('#ink-task').innerHTML=received?'<button id="ink-catch" class="button solid">Catch this frame</button>':
        '<form id="ink-answer"><label for="ink-code">Hidden word</label><div><input id="ink-code" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="_ _ _ _"><button class="button solid">Try code</button></div></form>';
      q('#ink-tools').innerHTML=`
        <button id="ink-hint" class="text-button">${pencil('quiz')} Hint</button>
        <button id="ink-track" class="text-button" aria-pressed="false">${pencil('orbit')} Follow a dot</button>
        <button id="ink-back" class="text-button">${pencil('pencil')} Edit drawing</button>`;
      q('#ink-back').onclick=drawPage;
      q('#ink-track').title='Tap any dot to see its path and velocity.';
      q('#ink-track').onclick=()=>{
        tracked=tracked===null ? 42 : null;
        q('#ink-track').setAttribute('aria-pressed',tracked!==null);
        dirty=true;
      };
      canvas.onclick=event=>{
        if(!frameView)return;
        const r=canvas.getBoundingClientRect();
        let nearest=Infinity;
        dots.forEach((dot,i)=>{
          const p=InkFlight.position(dot,time,gravity);
          const distance=Math.hypot(frameView.x+p.x*frameView.k-(event.clientX-r.left),
            frameView.y-p.y*frameView.k-(event.clientY-r.top));
          if(distance<nearest) {nearest=distance;tracked=i;}
        });
        q('#ink-track').setAttribute('aria-pressed','true');
        dirty=true;
      };
      let hints=0;
      q('#ink-hint').onclick=()=>{
        hints++;
        if(hints===1)message('The first picture forms at 1 s. Look one second later.');
        else {
          jump(2);
          message(received?'You found the time. Catch this frame to open your drawing.':'Read the four letters at 2 s. They spell the number before one.');
        }
      };
      if(received) q('#ink-catch').onclick=()=>{
        if(Math.abs(time-2)<=.071)unlock();
        else {stop();message(time<2?'A little later. Slide the ruler to the right.':'You passed it. Move the ruler back a little.');}
      };
      else q('#ink-answer').onsubmit=e=>{
        e.preventDefault();
        if(q('#ink-code').value.trim().toUpperCase()==='ZERO')unlock();
        else {message('That word didn’t open it. Find the four letters after your drawing.');q('#ink-code').select();}
      };
      tools();
    }

    function unlock() {
      solved=true;
      if(!received) {state.solved=true;persist();}
      tone('chute');
      jump(2);gravity=received ? InkFlight.g : 0;
      heading(received?'Picture <em>caught!</em>':'Gravity <em>off.</em>',
        received?'You found their drawing. Now hide one for them.':
        'At 2 s, turning gravity off lifts the word by 19.62 m. Why do all four letters still line up?',
        received?'SECRET DELIVERED':'CODE ACCEPTED · ZERO',
        '<div id="ink-task"></div><p id="ink-feedback" role="status"></p>');
      q('#ink-task').innerHTML=`
        <details class="ink-why"><summary>How does it work?</summary>
        <p>Pick a dot at 1 s. It has one second to reach its spot in the next picture. To allow for gravity, it aims 4.905 m above that spot. Try Follow a dot and rewind.</p>
        <p>Each dot has its own starting point and velocity. Compare the two flights at the same instant. Gravity pulls every dot down by the same distance, so the gaps match.</p>
        <p>In this vacuum model the dots pass through each other. Gravity is uniform. Switching it off for the whole flight moves every dot up by ½ × 9.81 × time² metres.</p>
        </details>
        <a href="#hide" class="button solid">Hide one for me</a>
        <button id="ink-card" class="button outline">Save postcard</button>`;
      q('#ink-card').onclick=()=>{
        const card=InkArt.postcard(first,second);
        const link=document.createElement('a');
        link.download='my-secret-second.png';
        link.href=card.toDataURL('image/png');
        link.click();
      };
      q('#ink-hint').remove();
      q('#ink-tools').insertAdjacentHTML('afterbegin','<button class="text-button" id="ink-gravity"></button><button class="text-button" id="ink-first">1 s</button><button class="text-button" id="ink-second">2 s</button>');
      const toggle=q('#ink-gravity');
      const label=()=>toggle.textContent=gravity?'Switch gravity off':'Restore gravity';
      label();
      toggle.onclick=()=>{
        gravity=gravity?0:InkFlight.g;
        if (!received) q('#ink-copy h1').innerHTML=gravity?'Gravity <em>on.</em>':'Gravity <em>off.</em>';
        label();dirty=true;
      };
      q('#ink-first').onclick=()=>jump(1);
      q('#ink-second').onclick=()=>jump(2);
      tools();
    }

    function chasePage() {
      stage='chase';
      trial=InkFlight.caseAt(state.round);
      pick=-1;revealed=false;
      heading('Find the <em>impostor</em>','One dot got a sideways push. Pick it, then rewind to the moment its path bent.',
        'THE HIDDEN PUSH','<div class="ink-choices"></div><button class="button solid" id="ink-check">Check evidence</button><p id="ink-feedback" role="status"></p>');
      player('Five launches','Five parallel tracks. Pick the one that changes horizontal speed. Dots mark 0.2 second intervals.');
      q('.ink-choices').innerHTML=Array.from('ABCDE',v=>'<button aria-pressed="false">'+v+'</button>').join('');
      const choices=[...q('.ink-choices').children];
      function choose(i) {
        if(revealed)return;
        pick=i;
        choices.forEach((c,j)=>c.setAttribute('aria-pressed',i===j));
        dirty=true;
      }
      choices.forEach((c,i)=>c.onclick=()=>choose(i));
      canvas.onclick=e=>choose(Physics.clamp(Math.floor(5*(e.clientX-canvas.getBoundingClientRect().left)/canvas.clientWidth),0,4));
      q('#ink-tools').innerHTML='<button id="ink-probe" class="text-button">Measure sideways speed</button><button id="ink-full" class="text-button">See full tracks</button>';
      q('#ink-full').onclick=()=>jump(2.5);
      q('#ink-probe').onclick=()=>{
        stop();
        if(pick<0) {message('Pick a letter first.');return;}
        const v=.4+(trial.dot===pick && time>=trial.at-1e-6?trial.kick:0);
        message('ABCDE'[pick]+' · '+time.toFixed(2)+' s · '+v.toFixed(2)+' m/s   ','Right is positive. Compare with the start.');
      };
      q('#ink-check').onclick=()=>{
        if(revealed){chasePage();return;}
        if(pick<0) {message('Pick a letter first.');return;}
        stop();
        if(pick!==trial.dot){message('This dot keeps its sideways speed. Look for a change in the spacing of the marks.');return;}
        if(Math.abs(time-trial.at)>.101) {
          message(time>trial.at ? 'Right dot. The push was earlier. Rewind to the bend.' : 'Right dot. The push comes later. Slide forward to the bend.');
          return;
        }
        revealed=true;
        jump(trial.at);
        state.round=(state.round+1)%50;persist();tone('chute');
        message('ABCDE'[pick]+' · '+time.toFixed(1)+' s. ','You caught it. Gravity changes vertical speed. The kink shows a sideways force.');
        q('#ink-check').textContent='Next case';
        choices.forEach(c=>c.disabled=true);
      };
      tools();
    }

    function giantPage() {
      stage='giant';factor=1;revealed=false;
      heading('Make it <em>gigantic</em>','Scale the launch from 20 cm to 20 m. How much faster must the big dots start to draw the same picture?',
        'DESK TO STADIUM',`<label for="ink-factor">Launch speed <output id="ink-speed">1×</output></label>
          <input type="range" min="1" max="12" step="1" value="1" id="ink-factor" style="--progress:0%">
          <button class="button solid" id="ink-test">Test the launch</button>
          <p id="ink-feedback" role="status"></p>`);
      const star={color:InkArt.gold,points:[[120,9],[132,43],[170,45],[140,69],[151,107],[120,84],[89,107],[100,69],[70,45],[108,43],[120,9]]};
      dots=InkFlight.launch(state.paper.length?state.paper:starter,[star]);
      player('Desk  /  Stadium','Same drawing at two scales, each with its own clock. Match the shapes.');
      jump(1);
      const input=q('#ink-factor');
      input.oninput=()=>{
        factor=Number(input.value);
        input.style.setProperty('--progress',(factor-1)*100/11+'%');
        q('#ink-speed').textContent=factor+'×';
        jump(1);revealed=false;message('');
      };
      q('#ink-tools').innerHTML='<button class="text-button" id="ink-match">Compare at 1 s</button><button class="text-button" id="ink-clue">Hint</button>';
      q('#ink-clue').onclick=()=>message('A fall lasts 10 times as long on the right. For 100 times the distance, what speed multiplier would you need?');
      q('#ink-match').onclick=()=>jump(1);
      q('#ink-test').onclick=()=>{
        time=0;pauseAtPicture=0;playing=true;testing=true;
        message('');setPlayback();tone('launch');
        if (reduced.matches) finishTest();
      };
      tools();
    }

    function finishTest() {
      jump(1);
      if (factor===10) {
        state.big=true;persist();
        message('Both pictures match. With 10× the time and 10× the speed, the dots travel 100× as far. Gravity also moves them 100× as far because fall distance grows with time squared.');
      } else message(factor<10?'Too slow. The big dots are still below the picture. Increase launch speed.':'Too fast. The big dots overshoot. Try a smaller multiplier.');
    }

    function seal() {
      // The other player's drawing is temporary. Passing the device must never replace a saved sketch.
      const sealed=custom;
      custom=[];
      stage='sealed';
      heading('Pass the <em>notebook</em>','Hand the screen to someone. They’ll draw the first picture and search for yours.',
        'SEALED IN INK',InkArt.detective);
      work.innerHTML=`<div class="ink-envelope">${InkArt.emblem('letter')}
        <h2>One drawing inside</h2><button id="ink-open" class="button solid">I’m ready to play</button>
        <button id="ink-share" class="button outline">Make a link</button>
        <p>Pass the device to keep it local. A link includes a small, single-colour copy anyone with the link can see.</p>
        <button id="ink-unseal" class="text-button">Edit hidden drawing</button></div>`;
      q('#ink-unseal').onclick=()=>{custom=sealed;strokes=custom;useStarter=false;drawPage();};
      q('#ink-open').onclick=()=>{
        received=sealed;
        page='secret';
        history.replaceState(null,'','#secret');
        strokes=[];useStarter=true;
        drawPage();
      };
      q('#ink-share').onclick=()=>{
        const url=location.protocol==='file:' ? new URL('https://harshit8138.github.io/doodle-universe/') : new URL(location.href);
        url.hash='ink='+InkFlight.pack(sealed);
        openDialog('Send a drawing','<div class="dialog-form"><label>Challenge link<input id="ink-url" readonly></label><button id="ink-copy-url" class="button solid">Copy link</button><output role="status" id="ink-link-status"></output></div>');
        const link=document.getElementById('ink-url');
        link.value=url.href;
        document.getElementById('ink-copy-url').onclick=async()=>{
          const out=document.getElementById('ink-link-status');
          try {await navigator.clipboard.writeText(link.value);out.textContent='Link copied.';}
          catch {link.focus();link.select();out.textContent='The link is selected and ready to copy.';}
        };
      };
      tools();
    }

    function show(which,code=null) {
      active=true;finish();
      page=which;
      received=code?InkFlight.unpack(code):null;
      if(code!==null && !received)notify('This drawing link is incomplete. Try sending it again.');
      if(page==='impostor')chasePage();
      else if(page==='giant')giantPage();
      else {
        strokes=page==='hide'?custom:received?[]:state.paper;
        useStarter=!strokes.length && page!=='hide';
        drawPage();
      }
    }

    function renderFrame() {
      if(stage==='draw'){display();return;}
      if(stage==='sealed')return;
      q('#ink-time').value=Math.round(time*100);
      q('#ink-time').style.setProperty('--progress',time*100/InkFlight.duration+'%');
      q('#ink-time').setAttribute('aria-valuetext',time.toFixed(2)+' s');
      q('#ink-clock').textContent=time.toFixed(2)+' s';
      let help;
      if(stage==='flight'){
        frameView=InkArt.flight(canvas,dots,time,gravity,tracked);
        if(tracked!==null) {
          const dot=dots[tracked];
          help='Horizontal '+dot.vx.toFixed(2)+' m/s   ·   Vertical '+(dot.vy-gravity*time).toFixed(2)+' m/s';
          help+='\n'+Language.t('Tap a dot. Positive means right or up.')+'   '+Language.t('Vertical acceleration')+' '+(-gravity).toFixed(2)+' m/s²';
        }else if(solved)help=gravity?'Earth gravity · 9.81 m/s²':'Zero gravity · faint dots show the Earth flight.';
        else help=received?'Pause on the hidden picture.':'Slide the ruler. Look for a word after your drawing.';
        canvas.setAttribute('aria-label',!received && Math.abs(time-2)<.05?'Four letters. Z, E, R, O.':
          Math.abs(time-1)<.05?'Your picture is in focus.':received && Math.abs(time-2)<.05?'The hidden picture is in focus.':'Moving ink dots');
      }else if(stage==='chase'){
        InkArt.chase(canvas,trial,time,pick,revealed);
        help='Marks are 0.2 s apart. Horizontal motion is enlarged.';
      }else {
        InkArt.giant(canvas,dots,time,factor);
        help='Left clock runs at one tenth speed. Both use Earth gravity.';
      }
      const caption=q('#ink-help');
      if(caption.dataset.source!==help){caption.dataset.source=help;caption.textContent=help;}
    }
    function frame(dt) {
      if(!active)return;
      if(playing) {
        if(pauseAtPicture>0){pauseAtPicture-=dt;return;}
        const previous=time;
        time=Math.min(InkFlight.duration,time+dt*(slow?.14:.56));
        if (testing && time>=1) {finishTest();tone('push');}
        else if(stage!=='chase'){
          for (const at of [1,2]) {
            if(previous<at && time>=at){
              time=at;
              pauseAtPicture=at===1?.75:.52;
              tone('push');
            }
          }
        }
        if(time>=InkFlight.duration)stop();
        dirty=true;
      }
      if(dirty) {renderFrame();dirty=false;}
    }
    new ResizeObserver(()=>{dirty=true;}).observe(work);
    document.addEventListener('languagechange',()=>{dirty=true;});
    return {show,frame,leave(){finish();active=false;playing=false;received=null;}};
  }

  return {read,init,names};
})();
