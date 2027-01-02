'use strict';

const ScienceShow=(()=>{
  const S=ShowScience,A=ShowArt,N=ShowNotes,T=N.text;
  const localise = text => Language.t(text);
  const signatureText = (i,x) => S.signature(i,x).map(localise).join('  ·  ');
  const references=[
    ['https://www.exploratorium.edu/snacks/blind-spot','Exploratorium · Blind Spot'],
    ['https://phet.colorado.edu/en/simulations/bending-light','PhET · Bending Light'],
    ['https://mude.citg.tudelft.nl/book/2026/signal/sampling.html','TU Delft · Sampling and aliasing'],
    ['https://www.exploratorium.edu/tinkering/projects/shadow-skyline','Exploratorium · Shadow Skyline'],
    ['https://openstax.org/books/university-physics-volume-1/pages/17-2-speed-of-sound','OpenStax · Speed of Sound'],
    ['https://openstax.org/books/college-physics/pages/11-7-archimedes-principle','OpenStax · Archimedes’ Principle'],
    ['https://openstax.org/books/college-physics/pages/9-5-simple-machines','OpenStax · Simple Machines'],
    ['https://science.nasa.gov/exoplanets/whats-a-transit/','NASA · What’s a transit?']
  ];
  const digits=n=>String(n+1).padStart(2,'0');
  const limited=(x,n)=>Number.isInteger(x)&&x>=0&&x<n?x:0;
  const num=v=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=1e5;
  const same=(i,a,b)=>S.signature(i,a).join('/')===S.signature(i,b).join('/');
  function read(saved){
    const cuts={},records={};
    for(let i=0;i<9;i++){
      const e=saved?.records?.[i];
      if(e&&i!==8){
        const home=e.home;
        records[i]={note:typeof e.note==='string'?e.note.slice(0,320):'',home:home&&num(home.value)&&num(home.error)&&home.error>=0&&S.valid(i,home.x)?{x:home.x,value:home.value,error:home.error}:null};
      }
      for(let l=0;l<(i===8?1:3);l++){
        const key=3*i+l,r=saved?.cuts?.[key];
        if(!r)continue;
        const v=limited(r.v,S.count),s=S.take(i,l,v);
        const legal=x=>S.valid(i,x)&&s.x.every((w,n)=>s.controls.includes(n)||w===x[n]);
        const list=items=>Array.isArray(items)?[...new Set(items.filter(n=>Number.isInteger(n)&&n>=0&&n<S.count))]:[];
        cuts[key]={v,x:legal(r.x)?r.x:[...s.x],pin:legal(r.pin)?r.pin:null,
          solved:list(r.solved),remaining:list(r.remaining).filter(n=>n!==v),
          observation:['seen','stayed'].includes(r.observation)?r.observation:''};
      }
    }
    const last=limited(saved?.last,25);
    return {cuts,records,last:selected(last,cuts),opened:saved?.opened===true&&pieces(cuts)===8};
  }
  const selected=(key,cuts)=>key===24&&pieces(cuts)<8?0:key;
  const has=(cuts,i)=>[0,1,2].some(l=>cuts[3*i+l]?.solved?.length);
  const pieces=cuts=>Array.from({length:8},(_,i)=>has(cuts,i)).filter(Boolean).length;
  function fresh(i,l,v=0){
    const x=S.take(i,l,v).x;
    if(!i&&!l&&matchMedia('(max-width: 600px)').matches)x[0]=14-v*.5;
    return {v,x,pin:null,solved:[],remaining:Array.from({length:S.count},(_,n)=>n).filter(n=>n!==v),observation:''};
  }
  function shuffleCut(i,l,r){
    const opts=r.remaining.length?r.remaining:Array.from({length:S.count},(_,n)=>n).filter(n=>n!==r.v);
    const next=opts[Math.floor(Math.random()*opts.length)];
    return {...fresh(i,l,next),solved:r.solved,remaining:opts.filter(n=>n!==next)};
  }
  function init(root,data,{persist,notify,openDialog,getCreature,tone,cast}){
    const q=s=>root.querySelector(s);
    const icon=id=>'<span data-icon="'+id+'"></span>';
    const btn=(id,title,style='')=>'<button type="button" id="show-'+id+'" class="'+style+'">'+title+'</button>';
    const on=(id,fn)=>{const el=q('#show-'+id);if(el)el.onclick=fn;};
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    let i=0,l=0,r,s,guest=null,mode='case',live=false,dirty=true,playing=false,trace=false,reveal=false,solution=false;
    let time=0,ping=-1,drag=null,feedback='',hint=0,custom,modelBoard;
    const values=()=>mode==='custom'?custom:r.x;
    const save=()=>{if(!guest&&mode!=='custom')persist()};
    const entry=()=>data.records[i]||=( {note:'',home:null} );
    const cut=()=>i*3+l;
    const done=()=>r.solved.includes(r.v);
    const controls=()=>guest||mode==='custom'?S.inputs[i].map((_,k)=>k):s.controls;
    const first=()=>i===0&&l===0&&!guest&&mode==='case';
    const anim=()=>[2,7,8].includes(i);
    const finishLabel=(k)=>k===8?'Final reel':N.stories[k][3];
    function go(k,part=0){
      const hash='#show/'+S.names[k]+'/'+(part+1);
      if(location.hash===hash)show(hash);else location.hash=hash;
    }
    function show(hash){
      live=true;guest=null;mode='case';
      let key=data.last;
      if(hash.startsWith('#show=')){
        guest=S.decode(hash.slice(6));
        if(!guest)notify(T('This film link is incomplete. Your notebook is safe.|Film link incomplete hai. Your notebook is safe.'));
      }else if(hash.startsWith('#show/')){
        const m=/^#show\/([a-z]+)\/([123])$/.exec(hash);
        const n=m?S.names.indexOf(m[1]):-1;
        if(n<0||n===8&&m[2]!=='1')notify('Unknown film. Returning to your last take.');
        else key=n*3+Number(m[2])-1;
      }
      i=guest?guest.i:Math.floor(key/3);l=guest?0:key%3;
      if(i===8&&!data.opened){i=0;l=0;queueMicrotask(archive);}
      if(guest){
        r=fresh(i,l);r.x=[...S.base[i]];
        if(same(i,r.x,guest.x))r.x[0]=S.inputs[i][0][2];
        if(same(i,r.x,guest.x))r.x[0]=S.inputs[i][0][1];
      }else{
        r=data.cuts[cut()]||=fresh(i,l);data.last=cut();
        if(hash.startsWith('#show/'))save();
      }
      resetStage();
      q('h1').focus({preventScroll:true});
      window.scrollTo({top:0,behavior:'instant'});
    }
    function resetStage(){
      s=S.take(i,l,r.v);time=0;ping=-1;drag=null;playing=anim()&&!reduce.matches;
      trace=i===1;reveal=i===0&&(l!==0||done()||!!guest||mode==='custom');
      hint=0;feedback='';solution=false;render();
    }
    function filmstrip(){
      const count=pieces(data.cuts);
      return '<section class="show-shelf" aria-labelledby="show-starters"><div class="show-roll-head"><div>'+
        '<h2 id="show-starters">Start with these 8</h2><p>Find one clue in each film to unlock the finale.</p></div>'+
        '<a class="show-all-reels" href="#reels">Explore all 28</a></div>'+
        '<nav class="show-roll" aria-labelledby="show-starters">'+S.names.slice(0,8).map((name,j)=>
        '<a href="#show/'+name+'/1" class="show-thumb" '+(i===j?'aria-current="page"':'')+'>'+A.thumb(j)+'<b>'+digits(j)+'</b><span>'+finishLabel(j)+'</span>'+(has(data.cuts,j)?'<i aria-label="Clue found"></i>':'')+'</a>').join('')+'</nav>'+
        '<div class="show-shelf-tools">'+btn('vault',icon('bookmark')+' '+(data.opened?'Final reel':count+' / 8 clues'),'text-button')+
        '<details class="show-options"><summary>More show tools</summary><div class="show-below">'+
        btn('join',icon('link')+' Join with code')+btn('create',icon('pencil')+' Create a code')+btn('shuffle',icon('reset')+' Surprise me')+
        '<a href="'+ReelDoubleTake.route+'">Play Double Take →</a></div></details></div></section>';
    }
    function prompt(){
      if(guest&&mode!=='custom')return T(N.challenges[i])+'<strong class="show-target">'+signatureText(i,guest.x)+'</strong>';
      if(mode==='custom')return T('Make a reading for someone to match. They start with a different setup.|Ek target set karo. They start with different settings.');
      if(first()&&reveal)return T('The dot stayed on the screen. The gold line shows where the optic nerve leaves the eye. Can you get the red ray to hit it in Take 2?|Dot screen par hi tha. Gold line shows the optic nerve. Take 2 mein red ray ko wahaan aim karo.');
      if(first())return T(N.stories[0][5].replace('Cover your left eye gently. Look at the cross with your right eye.',r.x[3]?'Cover your right eye gently. Look at the cross with your left eye.':'Cover your left eye gently. Look at the cross with your right eye.').replace('Left eye cover karo. Right eye',r.x[3]?'Right eye cover karo. Left eye':'Left eye cover karo. Right eye'));
      return T(s.task);
    }
    function finaleEvidence(){
      const y=S.readout(8,s.goal);
      return '<div class="show-target">'+localise('Clap echo')+'  '+y.ms.toFixed(1)+' ms<br>'+localise('Shadow')+'  '+y.height.toFixed(2)+' m<br>'+localise('Film')+'  '+localise(y.apparent+' turns/s')+'  ·  12 fps</div><small>20 °C air · 0.5 m cutout · 6 spokes</small>';
    }
    function instrument(k){
      const [title,min,max,step,unit]=S.inputs[i][k],v=values()[k];
      const name=(i===0&&k===0&&!reveal?'Spacing':i===0&&k===0?'Model gap':title);
      if(Array.isArray(unit))return '<div class="show-switch"><span>'+name+'</span><div>'+unit.map((label,n)=>'<button data-switch="'+k+'" data-value="'+n+'" aria-pressed="'+(v===min+step*n)+'">'+label+'</button>').join('')+'</div></div>';
      const precise=(max-min)/step>60;
      const nudge=inc=>precise?'<button type="button" data-nudge="'+k+'" data-by="'+inc+'" aria-label="'+(inc>0?'Increase ':'Decrease ')+name+' by '+step+' '+unit+'">'+(inc>0?'+':'−')+'</button>':'';
      return '<div class="show-range'+(precise?' fine-control':'')+'"><label for="show-x'+k+'">'+name+'</label> <output for="show-x'+k+'"></output>'+
        '<div class="show-scale">'+nudge(-1)+'<input id="show-x'+k+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'" data-adjust="'+k+'" aria-label="'+name+'">'+nudge(1)+'</div></div>';
    }
    function render(){
      const st=i===8?['The missing','reel','Reconstruction','Final','How did a giant ride backwards through a room this small?|Itne small room mein giant backwards kaise chala?']:N.stories[i];
      const intro=first()&&!reveal;
      const label=i===8?'THE LOST FOOTAGE':mode==='custom'?'DIRECTOR’S CUT':guest?'A CHALLENGE FOR YOU':'REEL '+digits(i)+' / 08  ·  '+st[2].toUpperCase();
      const main=guest?'Match result':i===8?(r.x[3]===12?'Capture frame':'Check replay'):i===4?'Check echo':i===0?'Check model':l===0?'Check evidence':'Test my idea';
      const tips= i!==8?T(st[5]):'';
      root.innerHTML='<article class="show-spread" data-reel="'+i+'"><div class="show-lead"><div class="show-tag">'+label+'</div>'+
        '<h1 tabindex="-1">'+st[0]+' <em>'+st[1]+'</em></h1><p class="show-claim">'+T(st[4])+'</p>'+
        '<p class="show-question" id="show-goal">'+prompt()+'</p>'+(i===8?finaleEvidence():'')+
        (!guest&&mode==='case'&&i!==8?'<details class="show-options show-levels"><summary><span>Other takes</span> <span>Take '+(l+1)+'</span></summary>'+
          '<div class="show-takes" role="group" aria-label="Choose challenge">'+[0,1,2].map(j=>'<button data-level="'+j+'" aria-pressed="'+(l===j)+'">Take '+(j+1)+(data.cuts[i*3+j]?.solved?.length?'<i aria-label="Solved"></i>':'')+'</button>').join('')+'</div></details>':'')+
        (intro?A.projector:'')+'</div>'+
        '<div class="show-bench"><section class="show-film">'+
        '<div class="shot-header"><span>'+icon(i===0?'eyes':i===4?'shout':i===7?'orbit':'play')+(i===8?'Studio B':i===0?(reveal?'Blind spot model':'Blind spot'):['','Rim camera','Six spokes','Projection table','Pulse recorder','Flotation tank','Test rig','Transit recorder'][i])+'</span>'+
        btn('reset',icon('reset')+' Reset')+'</div>'+
        '<canvas id="show-view" role="img" aria-label="Experiment diagram"></canvas>'+
        '<p id="show-reading" class="show-measure"></p>'+
        '<div class="show-rack">'+controls().map(instrument).join('')+'</div>'+
        '<div class="show-actions">'+
        (anim()?btn('play',''):'')+(i===2?btn('step','+1 frame'):'')+
        (i===1?btn('ray',trace?'Hide ray':'Trace ray'):'')+(i===4?btn('ping',icon('shout')+' Ping'):'')+
        (mode==='custom'?btn('discard','Back')+btn('link',icon('link')+' Make code & link','button solid'):first()?(solution?'':reveal?btn('repeat','Try again')+btn('model','Move the eye','button solid'):btn('miss','Still there')+btn('saw','It vanished','button solid')):btn('test',main,'button solid'))+
        '</div><div id="show-feedback" role="status"></div></section>'+
        '<div class="show-below">'+(i!==8&&mode!=='custom'&&!guest&&!first()?btn('pin',icon('bookmark')+(r.pin?' Replace pin':' Pin reading')):'')+
        (mode!=='custom'?btn('hint',icon('quiz')+' Hint'):'')+
        ((i===3||i===8)&&!guest&&mode!=='custom'?btn('cast',icon('pencil')+' Draw the actor'):'')+
        (i!==8?btn('notes',icon('book')+' Field notes'):'')+
        (mode!=='custom'&&!guest?'<details class="show-options"><summary>More experiment tools</summary><div class="show-below">'+
          (i!==8?btn('make',icon('send')+' Challenge someone'):'')+
          btn('new',icon('reset')+' Remix'+(r.solved.length?' · '+r.solved.length+'/5':''))+'</div></details>':'')+'</div>'+
        '<div id="show-evidence"></div></div></article>'+filmstrip();
      modelBoard=q('#show-view');
      modelBoard.dataset.drag= [0,1,3,4,5,6,7].includes(i)?'yes':'no';
      for(const el of root.querySelectorAll('[data-level]'))el.onclick=()=>go(i,+el.dataset.level);
      for(const el of root.querySelectorAll('[data-switch]'))el.onclick=()=>change(+el.dataset.switch,+el.dataset.value,true);
      for(const el of root.querySelectorAll('[data-nudge]'))el.onclick=()=>{
        const k=+el.dataset.nudge;
        change(k,values()[k]+S.inputs[i][k][3]*Number(el.dataset.by),true);
      };
      for(const el of root.querySelectorAll('[data-adjust]')){
        el.oninput=()=>change(+el.dataset.adjust,Number(el.value),false);
        el.onchange=save;
      }
      on('repeat',()=>{reveal=false;solution=false;feedback='';render()});on('model',()=>go(0,1));
      on('saw',()=>observe('seen'));on('miss',()=>observe('stayed'));
      on('test',check);on('play',()=>{playing=!playing;refreshPlay()});
      on('step',()=>{playing=false;time=(Math.floor(time*.34*values()[1]+1e-8)+1)/(.34*values()[1]);refreshPlay();dirty=true});
      on('ray',()=>{trace=!trace;q('#show-ray').textContent=trace?'Hide ray':'Trace ray';dirty=true});
      on('ping',()=>{ping=reduce.matches?275:0;dirty=true;refresh()});
      on('new',remix);on('vault',archive);on('notes',notes);
      on('reset',reset);on('cast',()=>cast('#show/'+S.names[i]+'/'+(l+1)));
      on('hint',()=>{hint++;solution=false;feedback=hint===1&&tips&&!first()?tips:advice();respond();showResponse()});
      on('make',()=>{custom=[...r.x];mode='custom';resetStage();q('.show-lead').scrollIntoView({block:'nearest',behavior:'instant'})});
      on('discard',()=>{mode='case';resetStage()});on('link',share);
      on('pin',()=>{r.pin=[...r.x];save();renderPin();q('#show-evidence').scrollIntoView({block:'nearest',behavior:'instant'});});
      on('shuffle',surprise);on('join',joinCode);on('create',createCode);
      for(const [n,el] of [...root.querySelectorAll('.show-thumb')].entries())el.onclick=e=>{
        if(!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.shiftKey){e.preventDefault();go(n)}
      };
      wireCanvas();refresh();refreshPlay();renderPin();respond();Art.icons(root);dirty=true;
    }


    function refreshPlay(){
      if(!anim())return;
      q('#show-play').innerHTML=icon(playing?'pause':'play')+(playing?'Pause':'Play');Art.icons(q('#show-play'));
    }
    function reading(x){
      const [a,b,c,d]=x,y=S.readout(i,x);
      if(i===0&&!reveal)return innerWidth<=600?T('Try landscape for a wider gap. Both marks stay drawn.|Wider gap ke liye landscape try karo. Both marks stay drawn.'):T('Keep your gaze on the cross. Both marks stay drawn.|Cross par focus rakho. Both marks stay drawn.');
      const signature=S.signature(i,x).join('  ·  ');
      if(guest||mode==='custom')return signature;
      switch(i){
        case 0:return (first()?'Model at '+b+' cm  ·  ':'')+signature+'  ·  '+(y.spot?'On target':'Outside blind spot');
        case 1:return (y.seen?'Star visible':'Star hidden')+'  ·  '+a.toFixed(1)+' cm of water';
        case 2:return 'Nearest spoke  '+(y.ambiguity?'±30° per frame':(y.apparent===0?'still':Math.abs(y.apparent)+' turns/s '+(y.apparent<0?'backwards':'forward')));
        case 3:return 'Shadow  '+signature+'  ·  '+y.mag.toFixed(2)+'×';
        case 4:return (ping<0?'Prediction':ping<Math.max(y.ms,l===2?y.other:0)?'Travelling':'Return')+'  '+y.ms.toFixed(1)+' ms'+(l===2?'  ·  '+y.other.toFixed(1)+' ms':'  ·  '+y.speed.toFixed(1)+' m/s');
        case 5:return y.mass+' g on board  ·  '+(y.afloat?y.free.toFixed(2)+' cm dry':'Floods at '+y.capacity.toFixed(0)+' g');
        case 6:return (Math.abs(y.torque)<1e-6?'Balanced':y.torque>0?'Load lifts':'Load stays down')+'  ·  '+(c?'Travel needed '+(100*y.travel).toFixed(0)+' cm':'Push '+(a*b).toFixed(2)+' vs 0.80 N·m');
        case 7:return 'Recorded dip '+(s.goal[0]**2/100).toFixed(2)+'%  ·  Your dip '+y.depth.toFixed(2)+'%';
        case 8:return signature+(r.pin?'  ·  12 fps captured':'');
      }
    }
    const shownReading = x => reading(x).split('  ·  ').map(localise).join('  ·  ');
    function refresh(){
      const x=values();
      for(const el of root.querySelectorAll('[data-adjust]')){
        const k=+el.dataset.adjust;
        el.value=x[k];
        el.style.setProperty('--progress',(x[k]-el.min)*100/(el.max-el.min)+'%');
        const val=k===0&&i===0&&!reveal?Math.round(x[k]*6)+'%':(x[k]+' '+localise(S.inputs[i][k][4])).trim();
        el.setAttribute('aria-valuetext',val);
        el.closest('.show-range').querySelector('output').textContent=val;
        for(const button of el.parentNode.querySelectorAll('button'))button.disabled=x[k]===Number(+button.dataset.by===1?el.max:el.min);
      }
      for(const el of root.querySelectorAll('[data-switch]'))el.setAttribute('aria-pressed',x[+el.dataset.switch]===+el.dataset.value);
      const value=shownReading(x);
      q('#show-reading').textContent=value;
      const diagramTitle=i===0?localise('Cross and target.'):localise(finishLabel(i))+'.';
      const observed=i===7&&!guest&&mode==='case'?localise('Observed dips at days 1 and '+(s.goal[1]+1)+'.'):'';
      modelBoard.setAttribute('aria-label',[diagramTitle,value,observed].filter(Boolean).join(' '));
      dirty=true;
    }
    function renderPin(){
      const panel=q('#show-evidence');
      if(!r.pin||guest||mode==='custom'||i===8||first()){panel.innerHTML='';return;}
      panel.innerHTML='<div class="show-pinned"><b>Pinned</b><span></span>'+btn('swap','Swap')+btn('unpin','Remove')+'</div>';
      panel.querySelector('span').textContent=shownReading(r.pin)+' · '+settings(i,r.pin);
      on('swap',()=>{[r.x,r.pin]=[r.pin,r.x];save();solution=false;feedback='';ping=-1;render()});
      on('unpin',()=>{r.pin=null;save();renderPin()});
    }
    function settings(j,x){return x.map((v,k)=>{const [name,,,,u]=S.inputs[j][k];return localise(name)+' '+(Array.isArray(u)?localise(u[v]):(v+' '+localise(u)).trim())}).join(' · ')}
    function change(k,val,commit){
      const [,min,max,step]=S.inputs[i][k];
      values()[k]=+Math.max(min,Math.min(max,min+step*Math.round((val-min)/step))).toFixed(3);
      if(i===0&&k===3)q('#show-goal').innerHTML=prompt();
      if(i===4)ping=-1;
      if(i===8){
        reveal=false;
        if(k!==3&&r.pin&&r.pin[k]!==val){r.pin=null;save()}
        q('#show-test').textContent=values()[3]===12?'Capture frame':'Check replay';
      }
      if(feedback||solution){solution=false;feedback='';respond()}
      refresh();if(commit)save();
    }
    function wireCanvas(){
      function position(e){
        const box=modelBoard.getBoundingClientRect(),k=Math.min(box.width/600,box.height/290);
        const X=(e.clientX-box.left-box.width/2)/k+300,Y=(e.clientY-box.top-box.height/2)/k+145;
        const [a,b,c,d]=values();
        const free=n=>controls().includes(n);
        switch(i){
          case 0:if(free(0))change(0,Math.abs(X-300)/18);else change(1,15+X/15);break;
          case 1:if(free(0)&&(!free(1)||X<318))change(0,(250-Y)/23);else change(1,24+(X-300)/25);break;
          case 3:if(free(0)&&(!free(1)||X<=345))change(0,(X-36)*b/285);else change(1,free(0)?4+(X-350)/31:4+X/75);break;
          case 4:if(free(0)){const k=free(2)&&X<300?2:0;change(k,free(2)?Math.abs(X-300)/6.6:(X-48)/12.5)}else change(1,-10+X/12);break;
          case 5:if(free(0)&&(!free(1)||Y>145))change(0,(2*Math.abs(X-300)-100)/3.25);else if(free(1))change(1,(255-Y)/7.5);break;
          case 6:if(free(1)&&X<130)change(1,(250-Y)/11);else change(0,c?(X-308)*15/119:X>=430?15:.1*(X-110)/(430-X));break;
          case 7:time=Math.min(20.99,Math.max(0,(X-158)/20));playing=false;refreshPlay();dirty=true;break;
        }
      }
      modelBoard.onpointerdown=e=>{
        if(e.button!==0||drag!==null||modelBoard.dataset.drag!=='yes')return;
        drag=e.pointerId;modelBoard.setPointerCapture(drag);position(e);
      };
      modelBoard.onpointermove=e=>{if(e.pointerId===drag)position(e)};
      modelBoard.onpointercancel=modelBoard.onpointerup=modelBoard.onlostpointercapture=e=>{
        if(drag!==e.pointerId)return;
        if(e.type==='pointerup')position(e);
        drag=null;save();
      };
    }
    function reset(){
      if(mode==='custom')custom=[...S.base[i]];
      else if(guest){r.x=[...S.base[i]];if(same(i,r.x,guest.x))r.x[0]=S.inputs[i][0][2];if(same(i,r.x,guest.x))r.x[0]=S.inputs[i][0][1];}
      else {r.x=fresh(i,l,r.v).x;if(i===8)r.pin=null;save()}
      resetStage();if(first()){reveal=false;render()}
    }
    function remix(){
      data.cuts[cut()]=r=shuffleCut(i,l,r);save();resetStage();
    }
    function surprise(){
      let pool=[];
      for(let k=0;k<24;k++)if(Math.floor(k/3)!==i&&!data.cuts[k]?.solved?.length)pool.push(k);
      if(!pool.length)pool=Array.from({length:24},(_,n)=>n).filter(n=>Math.floor(n/3)!==i);
      const k=pool[Math.floor(Math.random()*pool.length)],j=Math.floor(k/3);
      if(data.cuts[k]?.solved?.includes(data.cuts[k].v)){data.cuts[k]=shuffleCut(j,k%3,data.cuts[k]);persist()}
      go(j,k%3);
    }
    function observe(outcome){
      r.observation=outcome;
      reveal=true;complete();render();showResponse();
    }
    function complete(){
      if(!guest){
        if(!done())r.solved.push(r.v);
        save();
      }
      tone('chute');solution=true;feedback='';
    }
    function showResponse(){
      const el=q('#show-feedback');
      const primary=q('#show-follow-up');
      if(primary)primary.focus({preventScroll:true});
      if(el.textContent)el.scrollIntoView({block:'nearest',behavior:'instant'});
    }
    function check(){
      const x=values();
      if(i===8&&x.every((v,n)=>v===s.goal[n])){
        r.pin=[...x];save();refresh();solution=false;
        feedback=T('Frame saved. Keep everything else fixed, switch to 24 fps, then check the replay. Which way will the wheel go?|Frame saved. Sirf camera 24 fps karo. Which way will the wheel go?');
        respond();showResponse();return;
      }
      if(guest?same(i,x,guest.x):((i!==4||ping>=0)&&S.test(i,l,r.v,x,r.pin))){
        if(i===8)reveal=true;
        complete();render();showResponse();return;
      }
      solution=false;
      feedback=guest?T('The readings still differ. Compare each part of the target with the line below the film.|Readings different hain. Compare each part with the target.'):advice();
      respond();showResponse();
    }
    function advice(){
      const x=values(),[a,b,c,d]=x,y=S.readout(i,x),g=s.goal;
      if(i===8&&!r.pin&&d!==12)return T('Set the camera to 12 fps and capture the original shot first.|Pehle 12 fps camera par original frame capture karo.');
      if(guest)return T(hint>1?N.stories[i][6]:N.challenges[i]);
      if(i===0){
        if(first()&&reveal)return T('The gold line marks the exit of the optic nerve. Try moving the eye in Take 2.|Gold line optic nerve ka exit hai. Take 2 mein eye move karo.');
        if(first())return T('Change the spacing or turn your phone sideways. If it stays visible, tap Still there to try the eye model.|Spacing change karo or turn the phone sideways. Still there opens the eye model.');
        if(l===2&&!c)return T('Switch the target to Broken line. The gap replaces the dot.|Broken line select karo. Gap replaces the dot.');
        return T('Aim for about 15°. A larger gap gives a larger angle. Moving farther away shrinks it.|15° aim karo. Bigger gap gives a bigger angle. Move farther away to reduce it.');
      }
      if(i===1){
        if(l===2)return T('Keep water between 0.1 and 2 cm. Try the eye just beyond 24 cm. Check the empty cup from the same place.|Water 0.1 to 2 cm rakho. Try eye just beyond 24 cm. Check dry too.');
        if(l===1)return T('Step farther back. Look for the ray hitting the inside wall.|Eye farther move karo. Ray should hit the inside wall.');
        return T(y.seen?'The star is visible. Lower the water until one more 0.1 cm step would hide it.|Visible hai. Lower the level until 0.1 cm less hides it.':'The rim is in the way. Add water so the ray bends earlier.|Rim blocks the ray. Thoda water add karo.');
      }
      if(i===2)return T([
        'One spoke gap is 60°. Aim for a rotation just under 60° per frame. Try about seven frames per turn.|Ek gap 60° hai. Try about seven frames per turn for a small backward step.',
        'One spoke needs to take the last one’s place. Try one turn for every six frames.|Ek turn every six frames. A new spoke takes the old one’s place.',
        'Paint the spoke. Use more than twelve frames per turn so each step is less than half a gap.|Spoke mark karo. Try more than twelve frames per turn.'
      ][l]);
      if(i===3){
        if(l===2){
          if(!r.pin||!S.near(S.readout(3,r.pin).height,2))return T('Set the wall four times as far from the lamp as the puppet. Pin this 2 m shadow.|Wall distance = 4 × puppet distance. Pin this 2 m shadow.');
          return T('Keep the pin. Change the wall and move the puppet to keep the same 4 to 1 distance ratio.|Pin rehne do. Wall and puppet move karo. Keep the 4 to 1 ratio.');
        }
        return T('Shadow height = 0.5 × wall distance ÷ puppet distance. A puppet near the lamp looks larger.|Lamp ke paas puppet looks larger. Height = 0.5 × wall distance ÷ puppet distance.');
      }
      if(i===4){
        if(ping<0)return T('Send a ping after changing the room. Check the measured return.|Change ke baad Ping dabao. Check the measured return.');
        if(l===2)return T('Find the difference between arrivals. Your gap is |Dono return times ka difference dekho. Your gap is ')+Math.abs(y.ms-y.other).toFixed(1)+' ms.';
        return T(l?'Warmer air makes the return earlier. Compare your reading to the target.|Warm air mein echo returns earlier. Compare with target.':'The pulse goes there and back. Divide the time in ms by 1,000, multiply by speed, then halve.|Time ko 1,000 se divide karo, multiply by speed, then halve.');
      }
      if(i===5)return T([
        'A wider bottom can push more water aside before the rim floods. Aim for at least 0.50 cm dry.|Base wider karo. Aim for 0.50 cm dry.',
        'First add just enough to flood in water. Then switch to brine with the same load.|Water mein just enough blocks add karo to flood. Then switch to brine.',
        y.afloat?'There is room for another block. The rim can get closer to the water.|Ek aur block try karo. Watch the rim.':'The rim went under. Take off blocks until it stays dry.|Rim underwater hai. Remove blocks until it stays dry.'
      ][l]);
      if(i===6&&l===2&&y.travel>.8+.05*r.v+1e-6)return T('Your hand travels too far. Shorten the long arm until you are within the limit.|Hand travel zyada hai. Shorten the long arm first.');
      if(i===6&&l===0&&b>4+r.v)return T('The push exceeds your limit. What distance would give the same turning effect with less effort?|Push limit se zyada hai. Can a longer arm help?');
      if(i===6)return T([
        'The box gives 0.8 N·m. Multiply your push by its arm length and check the force limit.|Box gives 0.8 N·m. Push × arm length match karo. Check the force limit.',
        y.torque>0?'It lifts, but you can shorten the arm. Find the first working 0.1 m step.|Lift ho gaya. Shorten the arm to the first working 0.1 m step.':'The car gives 98.1 N·m. Your push times arm length has to beat that.|98.1 N·m beat karo. Multiply push by arm length.',
        'Use all the allowed travel first. Each metre of arm means 10 cm of hand travel. Then reduce your push.|Pehle full travel use karo. Each metre of arm gives 10 cm hand travel. Now reduce the push.'
      ][l]);
      if(i===7)return T(a!==g[0]?'Radius is a length. Area grows as its square. A 10% radius covers 1% of the disk.|Radius length hai. Area grows as its square. 10% radius gives a 1% dip.':'Count days from the centre of one recorded dip to the next. Ignore the first flat stretch.|Ek dip ke centre se next centre tak days count karo.');
      return T(!S.near(y.ms,S.readout(8,g).ms)?'Start with the room. Sound travels about 343 m/s, twice across the studio.|Pehle room. Sound speed ≈ 343 m/s. Echo travels both ways.':!S.near(y.height,S.readout(8,g).height)?'The shadow is half the room depth divided by lamp-to-cutout distance.|Shadow height = 0.5 × room depth ÷ lamp distance.':c!==g[2]?'At 12 fps, 2 turns/s looks still. Subtract the backwards speed on the film from 2.|12 fps par 2 turns/s looks still. Film ki backwards speed ko 2 se subtract karo.':'Now switch to 24 fps. Watch what changes.|Ab 24 fps select karo. What changed?');
    }


    function respond(){
      const el=q('#show-feedback');
      const handsOn=!guest&&mode==='case'&&i<8;
      const solvedTake=handsOn&&done();
      el.className=solution||(!feedback&&solvedTake)?'proof':'';
      const followUp=handsOn?btn('follow-up',i===5?'Try the foil-boat experiment':'Try it off-screen','button solid'):'';
      if(solution){
        const earned=pieces(data.cuts);
        const heading=guest?'Target matched':i===8?'A tabletop actor':first()?(r.observation==='seen'?'A gap in your view':'The dot stayed visible'):'Evidence fits';
        const why=guest||i<8?T(N.stories[i][6]):T('The clap crossed a small studio twice. A close lamp made your actor look huge. At 12 fps the nearest spoke stepped backwards. At 24 fps you can see the real forward turn.|Clap travelled across the small studio twice. Lamp close tha, so the shadow grew. At 24 fps the real forward turn is clear.');
        const next=i===8?'Replay the shot':guest?'Make one back':earned===8&&!data.opened?'Assemble clues':l<2?'Try take '+(l+2):'Another reel';
        el.innerHTML='<b>'+heading+'</b>'+(guest||i===8?'':'<span class="film-piece">CLUE '+digits(i)+' · '+letters[i]+'</span>')+
          '<p>'+why+'</p>'+followUp+(handsOn?
            '<details class="show-options"><summary>More ways to play</summary><p class="show-counter">'+T(N.next[i][l])+'</p>'+
              btn('next',next,'button outline')+'</details>':btn('next',next,'button outline'));
        on('next',()=>{
          if(i===8){reset();return}
          if(guest){custom=[...r.x];mode='custom';resetStage();return}
          if(earned===8&&!data.opened)archive();
          else if(l<2)go(i,l+1);else surprise();
        });
      }else if(feedback)el.textContent=feedback;
      else if(solvedTake)el.innerHTML='<p>'+T('You’ve solved this take.|Yeh take tum solve kar chuke ho.')+'</p>'+followUp;
      else el.textContent='';
      on('follow-up',notes);
    }
    const letters='KCABKOOL';
    function archive(){
      const got=pieces(data.cuts),open=got===8;
      const cards=Array.from(letters,(letter,n)=>'<button type="button" data-reel="'+n+'"><b>'+digits(n)+'</b><span>'+(has(data.cuts,n)?letter:'?')+'</span></button>');
      openDialog('The missing reel','<div class="show-archive"><p>'+T(open?'The film was threaded backwards. Read from the last frame to the first.|Film backwards lagi hai. Read from the last frame to the first.':'One successful take per reel finds a frame. Tap a missing frame to investigate it.|Each reel ka one successful take gives a frame. Tap a missing one.')+
        '</p><div class="show-code">'+cards.join('')+'</div>'+
        (open&&!data.opened?'<form id="film-password"><label>What does it say?<input maxlength="16" autocomplete="off" placeholder="____ ____"></label><button class="button solid">Unlock</button></form><button class="text-button" id="reverse-reel">Reverse the strip</button><output role="status"></output>':
          open?btn('final','Play the final reel','button solid'):'<p>'+got+' / 8 frames</p>')+'</div>');
      const dialog=document.getElementById('dialog');
      for(const b of dialog.querySelectorAll('[data-reel]'))b.onclick=()=>{dialog.close();go(+b.dataset.reel)};
      const launch=()=>{dialog.close();go(8)};
      if(!open)return;
      if(data.opened){document.getElementById('show-final').onclick=launch;return}
      const form=document.getElementById('film-password');
      document.getElementById('reverse-reel').onclick=()=>{
        const row=dialog.querySelector('.show-code');
        [...row.children].reverse().forEach(child=>row.append(child));
      };
      form.onsubmit=e=>{
        e.preventDefault();
        if(form.querySelector('input').value.replace(/\s+/g,'').toUpperCase()==='LOOKBACK'){
          data.opened=true;persist();launch();
        }else dialog.querySelector('output').textContent=T('Start at frame 08. The first word means “see”.|Frame 08 se start karo. First word means “see”.');
      };
    }
    function notes(){
      const st=N.stories[i],log=guest?{note:'',home:null}:entry(),unit=N.homeUnits[i];
      const expected=arr=>N.measurement(i,arr);
      const setup=[...values()],reference=expected(setup);
      const valid=n=>num(n)&&n>=-1e5&&n<=1e5;
      const ok=valid(reference)&&(i!==1||reference>=0&&reference<=8);
      openDialog(i===5?'The foil-boat experiment':st[0]+' '+st[1],'<div class="show-notes">'+
        '<h3>Try it here</h3><p>'+T(st[7])+'</p><h3>Compare your result</h3><p>'+T(st[8])+'</p>'+
        '<p class="show-ref">'+(ok?'Model  '+reference.toFixed(2)+' '+unit:T(N.unavailable[i]||'No reading at this setting. Try another setup.|Iss setting par reading nahi hai. Try another.'))+'</p>'+
        '<form id="show-real"><label>Reading ('+unit+')<input name="reading" type="number" required step="any" min="'+(i===2?-180:0)+'" max="100000"></label><label>Uncertainty (±)<input name="uncertainty" type="number" min="0" max="100000" step="any" required value="0.1"></label><button class="button outline" '+(!ok?'disabled':'')+'>Compare</button></form><div id="show-real-result" role="status"></div>'+
        '<h3>Where does this happen?</h3><p>'+T(st[9])+'</p><details><summary>What the model assumes</summary><p>'+T(st[10])+'</p></details>'+
        '<p><a href="'+references[i][0]+'">'+references[i][1]+'</a></p>'+
        (!guest?'<label for="field-memo">'+T('Explain it to Pip. What would you change next?|Pip ko explain karo. What would you change next?')+'</label><textarea rows="3" id="field-memo" maxlength="320"></textarea><small>Saved with your notebook</small>':'<p>Guest experiment · readings are temporary</p>')+'</div>');
      const form=document.getElementById('show-real'),out=document.getElementById('show-real-result'),memo=document.getElementById('field-memo');
      if(memo){memo.value=log.note;memo.oninput=()=>{log.note=memo.value;persist()}}
      function compare(value,error){
        const difference=Math.abs(value-reference);
        out.textContent=value+' ± '+error+' '+unit+' · Model '+reference.toFixed(2)+' '+unit+'. '+
          T(difference<=error+1e-8?'The prediction is inside your range. What would narrow it?|Prediction range mein hai. How could you narrow it?':'Outside your range. Which assumption would you check first?|Range se bahar. Which assumption would you test?')+
          ' ('+settings(i,setup)+')';
      }
      if(log.home){
        const {x,value,error}=log.home;
        form.elements.reading.value=value;
        form.elements.uncertainty.value=error;
        if(ok&&x.every((setting,index)=>setting===setup[index]))compare(value,error);
      }
      form.oninput=form.onchange=()=>{out.textContent='';};
      form.onsubmit=e=>{
        e.preventDefault();
        const value=form.elements.reading.valueAsNumber,error=form.elements.uncertainty.valueAsNumber;
        if(!ok||!valid(value)||!valid(error)||error<0)return;
        log.home={value,error,x:setup};if(!guest)persist();compare(value,error);
      };
    }
    function joinCode(){
      openDialog('Join a friend’s experiment','<div class="dialog-form"><p>Type the code they sent. Once this game is open, joining works offline too.</p><form id="show-join-form"><label for="show-join-input">Experiment code<input id="show-join-input" maxlength="16" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="DU-ABCDE-FGHI" aria-describedby="show-join-help"></label><small id="show-join-help">Nine characters after DU. Hyphens and spaces are optional.</small><button class="button solid">Join experiment</button><output role="status" aria-live="polite"></output></form></div>');
      const form=document.getElementById('show-join-form'),input=document.getElementById('show-join-input');
      form.onsubmit=e=>{
        e.preventDefault();const target=S.decodeRoomCode(input.value),out=form.querySelector('output');
        if(!target){out.textContent='That code has a typo or is incomplete. Check all nine characters after DU.';input.focus();return;}
        guest=target;i=target.i;l=0;r=fresh(i,0);r.x=[...S.base[i]];
        if(same(i,r.x,target.x))r.x[0]=S.inputs[i][0][2];
        if(same(i,r.x,target.x))r.x[0]=S.inputs[i][0][1];
        mode='case';document.getElementById('dialog').close();resetStage();window.scrollTo({top:0,behavior:'instant'});
      };
      input.focus();
    }
    function createCode(){
      const cards=S.names.slice(0,8).map((name,j)=>'<button type="button" class="code-reel" data-create-reel="'+j+'">'+A.thumb(j)+'<b>'+digits(j)+' · '+localise(finishLabel(j))+'</b><span>'+T(N.stories[j][4])+'</span></button>').join('');
      openDialog('Choose the experiment','<div class="code-picker"><p>Pick a machine. You’ll set its controls and choose what your friend has to match.</p><div class="code-reels">'+cards+'</div></div>');
      const dialog=document.getElementById('dialog');
      for(const card of dialog.querySelectorAll('[data-create-reel]'))card.onclick=()=>{
        const j=Number(card.dataset.createReel);document.getElementById('dialog').close();
        guest=null;mode='case';i=j;l=0;r=data.cuts[cut()]||=fresh(i,l);data.last=cut();save();
        custom=[...r.x];mode='custom';resetStage();window.scrollTo({top:0,behavior:'instant'});
      };
    }
    function share(){
      const url=new URL(location.protocol==='file:'?'https://harshit8138.github.io/doodle-universe/':location.href);
      url.search='';url.hash='show='+S.code(i,custom);
      const code=S.roomCode(i,custom);
      openDialog('Pass the challenge','<div class="dialog-form"><p>'+T('Can they recreate your reading? The link and short code carry only the instrument settings.|Reading match kar sakte ho? Link aur code mein sirf instrument settings hain.')+'</p><b>'+signatureText(i,custom)+'</b><p class="code-share-label">They can join with the code, or use the link below.</p><label>Join code<input id="film-code" readonly></label>'+btn('copy-code','Copy code','button solid')+'<button type="button" id="share-code" class="button outline">Send code and link…</button><label>Challenge link<input id="film-url" readonly></label>'+btn('copy','Copy link','button outline')+btn('pass','Pass this device','button outline')+'<output id="copy-status" role="status"></output></div>');
      document.getElementById('film-code').value=code;
      const input=document.getElementById('film-url');input.value=url.href;
      const native=document.getElementById('share-code');
      if(!navigator.share)native.hidden=true;
      native.onclick=async()=>{try{await navigator.share({title:'Doodle Universe challenge',text:'Join my science experiment with code '+code+'.',url:url.href});document.getElementById('copy-status').textContent='Ready to send.'}catch(error){if(error.name!=='AbortError')document.getElementById('copy-status').textContent='Copy the code or link to send it.'}};
      document.getElementById('show-copy-code').onclick=async()=>{
        const o=document.getElementById('copy-status'),field=document.getElementById('film-code');
        try{await navigator.clipboard.writeText(code);o.textContent='Code copied.'}
        catch{field.focus();field.select();o.textContent='Code selected. Use Copy on your device.'}
      };
      document.getElementById('show-copy').onclick=async()=>{
        const o=document.getElementById('copy-status');
        try{await navigator.clipboard.writeText(input.value);o.textContent='Link copied.'}
        catch{input.focus();input.select();o.textContent='Link selected. Use Copy on your device.'}
      };
      document.getElementById('show-pass').onclick=()=>{
        document.getElementById('dialog').close();
        if(location.hash===url.hash)show(url.hash);else location.hash=url.hash;
      };
    }
    function frame(dt){
      if(!live)return;
      if(playing){time+=dt;dirty=true}
      if(ping>=0&&ping<275&&!reduce.matches){ping+=dt*1000/12;const v=shownReading(values());if(v!==q('#show-reading').textContent)refresh();dirty=true}
      if(dirty&&modelBoard.isConnected){
        A.render(modelBoard,i,values(),{time,level:l,reveal,goal:i===7?(guest?guest.x:mode==='custom'?custom:s.goal):null,creature:getCreature(),trace,ping,shared:!!guest||mode==='custom'});
        dirty=false;
      }
    }
    new ResizeObserver(()=>dirty=true).observe(root);
    document.addEventListener('languagechange',()=>{if(live)render()});
    return {show,frame,leave(){if(drag!==null)save();live=false;playing=false;drag=null}};
  }
  return {init,read,pieces};
})();
