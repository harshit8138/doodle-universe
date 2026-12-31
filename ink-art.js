'use strict';

const InkArt = (() => {
  const ink = '#253b42', red = '#bd4931', blue = '#2c7283', gold = '#d79423';

  // The starter is drawn with exactly the same stroke primitives as the player's sketch.
  function rocket() {
    const strokes = [];
    function line(points,color=ink) { strokes.push({points,color}); }
    function oval(x,y,rx,ry,color=ink) {
      line(Array.from({length:41},(_,i)=>[x+rx*Math.cos(i*Math.PI/20),y+ry*Math.sin(i*Math.PI/20)]),color);
    }
    function star(x,y,r,color=gold) {
      line([[x,y-r],[x+r*.25,y-r*.2],[x+r*.9,y],[x+r*.2,y+r*.2],[x,y+r],[x-r*.2,y+r*.2],[x-r*.9,y],[x-r*.2,y-r*.2],[x,y-r]],color);
    }
    line([[103,62],[108,52],[116,42],[125,34],[136,27],[149,22],[162,19],[167,19],[166,29],[163,42],[159,52],[152,64],[143,73],[132,81],[124,84],[103,62]]);
    line([[142,25],[148,32],[155,38],[163,42]],red);
    line([[148,24],[162,37],[153,22],[163,32],[158,22],[164,27],[162,21]],red);
    oval(135,50,10,10);oval(135,50,7.5,7.5,blue);
    line([[132,49],[135,46]],blue);
    line([[114,45],[102,46],[93,50],[85,58],[81,66],[93,62],[103,62]]);
    line([[109,52],[101,52],[91,58],[104,56]],red);
    line([[124,84],[124,92],[119,104],[129,98],[136,89],[139,77]]);
    line([[130,84],[129,92],[134,82]],red);
    line([[103,63],[98,68],[118,88],[124,83]]);
    line([[114,65],[105,78],[121,71],[125,61],[114,65]],blue);
    line([[98,73],[87,77],[92,78],[77,91],[84,90],[75,100],[91,97],[107,86],[105,91],[112,87]],red);
    line([[100,79],[93,87],[102,84],[93,92]],gold);
    line([[89,72],[73,80]],blue);line([[82,69],[68,75]],blue);
    line([[146,86],[137,100]],blue);
    star(183,67,7);star(77,32,6);star(108,16,3.5,blue);star(57,87,4,blue);
    star(166,91,3.5,red);star(195,37,3,blue);
    oval(59,50,1,1);oval(96,31,.8,.8);oval(190,88,1,1);oval(172,55,.7,.7);
    return strokes;
  }

  function word() {
    const letters = [
      [[26,41],[64,41],[26,79],[64,79]],
      [[112,41],[78,41],[78,79],[112,79]],
      [[78,60],[105,60]],
      [[126,79],[126,41],[150,41],[158,44],[161,50],[161,54],[157,59],[150,61],[126,61]],
      [[143,61],[163,79]],
      [[188,41],[202,41],[210,44],[214,51],[214,69],[210,76],[202,79],[188,79],[180,76],[176,69],[176,51],[180,44],[188,41]]
    ];
    return letters.map(points=>({points,color:ink}));
  }

  const detective = `<svg viewBox="0 0 360 164" aria-hidden="true" class="pip-detective">
    <g stroke="#263638" stroke-linecap="round" stroke-linejoin="round" fill="none">
      <path d="M9 143q48-5 102 0t116-1m-202 6h32m17 0h42m52 0 26-1" stroke-width="1.5"/>
      <g stroke-width="2.8">
        <path d="M69 99Q34 99 24 71q-7 29 12 40 14 10 39 7" fill="#df7547"/>
        <path d="m25 82 10 16m0 3 10 7" stroke-width="1.4"/>
        <path d="M86 122q-7 15 5 17l14-1m21-16-2 12q2 6 18 4" stroke-width="4"/>
        <path d="M52 99q0-28 34-44 25-9 72 4 14 8 20 26 13 21-13 35-33 17-86 6-28-5-27-27Z" fill="#f5be54"/>
        <path d="m67 94-21-17q-11-12-14-2-1 8 10 15-15-1-9 7 6 6 20 5-11 6-2 10 17 4 34-7" fill="#fff1c5"/>
        <path d="M99 75q22-6 42-3m-53 5 4-1M72 111q3 5 10 4" stroke-width="1.3" stroke="#ad652a"/>
        <path d="M66 60Q61 25 99 21t50 27l-1 7" fill="#7a9d8b"/>
        <path d="M97 22Q82 31 83 52m20-30q17 9 23 25M73 37q30-11 62-4m-66 9q41-10 70-4" stroke-width="1.4"/>
        <path d="M67 52q44-16 84-4 34 10 5 15L87 62Q68 68 53 69t14-17Z" fill="#95b4a3"/>
        <path d="M66 59q66-9 85-6" stroke-width="1.3"/>
        <path d="M96 21q-4-9 5-8 6 2 4 7" fill="#557a6a"/>
        <path d="M119 84c0 11-11 11-11 0s11-12 11 0" fill="#273538"/>
        <path d="M135 99q9 9 15-2"/>
        <path d="M99 97q5-3 13 0" stroke="#c26635" stroke-width="4"/>
        <path d="m178 104 30 28q7 6 12-2 3-5-4-10l-30-25Z" fill="#b85535"/>
        <circle cx="164" cy="75" r="34" fill="#77a5b0"/>
        <circle cx="164" cy="75" r="28.5" fill="#e1f0eb"/>
        <ellipse cx="162" cy="76" rx="11" ry="15" fill="#213940"/>
        <circle cx="166" cy="70" r="3" stroke="none" fill="white"/>
        <path d="M143 70q2-10 12-14m-12 20v2" stroke="white" stroke-width="4"/>
        <path d="M161 111q6 4 17-2 15-8 17-1 2 5-6 10 5 6-9 9-17 4-23-5" fill="#f7c758"/>
      </g>
      <path d="M206 76q30-7 35 8t30 5q25-13 3-23-21-5-8 21t60-32" stroke-width="1.8" stroke-dasharray="4 6"/>
      <path d="m315 56 13-5-2 12" stroke-width="2.3"/>
      <path d="M218 25q-1 12 11 14-12 1-12 13-2-12-12-13 11-2 13-14Z" fill="#f3be57" stroke-width="1.7"/>
      <path d="m42 31 9 8m-21 3 13 3m11-23 4 9" stroke="#b64a30" stroke-width="2.5"/>
      <circle cx="250" cy="54" r="2" fill="#273538"/>
      <circle cx="234" cy="115" r="2.4" fill="#b6442c" stroke="none"/>
    </g></svg>`;

  const icons = {
    chase: '<path d="M7 40Q8 8 26 8t19 33" stroke-dasharray="2 5"/><circle cx="11" cy="23" r="4" fill="#e6ae4e"/><circle cx="33" cy="30" r="13" fill="#d6e5e1"/><path d="m43 40 10 10" stroke-width="6"/><path d="m43 40 10 10" stroke="#ce6844" stroke-width="2.6"/><path d="M27 27c1-8 13-6 11 0-1 4-5 3-5 6m0 4h.1"/>',
    scale: '<path d="M8 39 38 6l10 9-31 34Z" fill="#f6ca69"/><path d="m13 34 5 4m0-10 3 3m2-8 5 4m0-10 3 3m2-8 5 4M33 45h17V28m-17 17 17-17" stroke-width="2"/><path d="m40 28 10 0v10M10 8v9m-5-4h10" stroke="#b74c31"/>',
    letter: '<g transform="rotate(-12 28 28)"><path d="M5 18 28 3l23 15v28H5Z" fill="#eab957"/><path d="M11 33V10h34v23" fill="#fff9e7"/><path d="m17 18 21 0m-21 6h15" stroke="#659290"/><path d="m5 18 23 16 23-16v28H5Z" fill="#ffe2ac"/><path d="m5 46 16-16m30 16-16-16"/></g><circle cx="29" cy="34" r="5" fill="#c34e36"/>'
  };
  function emblem(id) {
    return '<svg aria-hidden="true" viewBox="0 0 56 56" fill="none" stroke="#243a3f" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">'+icons[id]+'</svg>';
  }

  function pad(canvas,strokes) {
    const box=Art.fit(canvas);
    if (!box) return;
    const {ctx,width,height}=box;
    ctx.clearRect(0,0,width,height);
    ctx.scale(width/240,height/120);
    ctx.lineJoin='round'; ctx.lineCap='round'; ctx.lineWidth=1.45;
    for (const {points,color} of strokes) {
      if (!points.length) continue;
      ctx.strokeStyle=color;
      ctx.beginPath();
      ctx.moveTo(...points[0]);
      for (const [x,y] of points) ctx.lineTo(x,y);
      if (points.length===1) ctx.lineTo(points[0][0]+.01,points[0][1]);
      ctx.stroke();
    }
  }

  function stamp(ctx,x,y,title) {
    ctx.font='bold 12px "Courier New", monospace';
    ctx.fillStyle=ink;
    ctx.textAlign='center';
    ctx.fillText(title,x,y);
  }

  function drawCloud(ctx,dots,time,transform,options) {
    const {gravity=InkFlight.g,lengthScale=1,speedScale=1,ghost=false} = options;
    const {x,y,k,radius} = transform;
    ctx.globalAlpha=ghost?.24:.94;
    for (const dot of dots) {
      const p=InkFlight.position(dot,time,gravity,lengthScale,speedScale);
      ctx.fillStyle=ghost ? '#85aeb5' : dot.color;
      ctx.beginPath();
      ctx.arc(x+k*p.x,y-k*p.y,radius,0,Math.PI*2);
      ctx.fill();
    }
    ctx.globalAlpha=1;
  }
  // Frame both views with a common scale. The small launch uses 1/100 of
  // these lengths, 1/10 of the time and 1/10 of each velocity.
  function frameCloud(dots,time,width,height,speeds,offset=0) {
    let halfWidth=11.5, bottom=-5.5, top=5.5+offset;
    for (const dot of dots) {
      for (const speed of speeds) {
        const pos=InkFlight.position(dot,time,InkFlight.g,1,speed);
        halfWidth=Math.max(halfWidth,Math.abs(pos.x)+.45);
        bottom=Math.min(bottom,pos.y-.45);
        top=Math.max(top,pos.y+offset+.45);
      }
    }
    const k=Math.min(width/(2*halfWidth),height/(top-bottom));
    return {k, centre:(top+bottom)*k/2};
  }

  function flight(canvas,dots,time,gravity,tracked) {
    const box=Art.fit(canvas);
    if (!box) return;
    const {ctx,width:w,height:h}=box;
    ctx.clearRect(0,0,w,h);
    const offset=(InkFlight.g-gravity)*time*time/2;
    const {k,centre}=frameCloud(dots,time,w-24,h-26,[1],offset);
    const x=w/2,y=h/2+centre;
    const view={x,y,k,radius:Math.max(1.18,k*.085)};
    if (offset>.01) {
      drawCloud(ctx,dots,time,view,{ghost:true});
      ctx.strokeStyle=blue;ctx.lineWidth=1.5;
      ctx.beginPath();ctx.moveTo(16,y);ctx.lineTo(16,y-k*offset);
      for(const target of [y,y-k*offset]) {ctx.moveTo(10,target);ctx.lineTo(22,target);}
      ctx.stroke();
      ctx.fillStyle=blue;ctx.font='bold 12px monospace';ctx.fillText('+'+offset.toFixed(2)+' m',24,h/2);
    }
    drawCloud(ctx,dots,time,view,{gravity});
    if (tracked!==null) {
      const dot=dots[tracked];
      ctx.strokeStyle=red;ctx.lineWidth=1.75;ctx.setLineDash([4,4]);ctx.beginPath();
      for (let i=0; i<=100; i++) {
        const p=InkFlight.position(dot,i*.025,gravity);
        ctx.lineTo(x+k*p.x,y-k*p.y);
      }
      ctx.stroke();ctx.setLineDash([]);
      const p=InkFlight.position(dot,time,gravity);
      ctx.lineWidth=3;ctx.fillStyle='#ffe49e';ctx.beginPath();
      ctx.arc(x+k*p.x,y-k*p.y,6,0,Math.PI*2);ctx.fill();ctx.stroke();
    }
    return view;
  }

  function giant(canvas,dots,time,factor) {
    const box=Art.fit(canvas);
    if(!box)return;
    const {ctx,width:w,height:h}=box;
    ctx.clearRect(0,0,w,h);
    const {k,centre}=frameCloud(dots,time,w/2-14,h-82,[1,factor/10]);
    ctx.lineWidth=1;ctx.strokeStyle='#b2ae9d';
    ctx.beginPath();ctx.moveTo(w/2,0);ctx.lineTo(w/2,h);ctx.stroke();
    for (const desk of [true,false]) {
      const x=w*(desk?.25:.75);
      ctx.save();ctx.beginPath();ctx.rect(desk?0:w/2,29,w/2,h-60);ctx.clip();
      const y=h/2+centre;
      ctx.strokeStyle='#759c9a';ctx.setLineDash([3,5]);
      ctx.beginPath();ctx.moveTo(x-10*k,y);ctx.lineTo(x+10*k,y);ctx.stroke();ctx.setLineDash([]);
      drawCloud(ctx,dots,desk?time/10:time,
        {x,y,k:k*(desk?100:1),radius:Math.max(1,k*.1)},
        {lengthScale:desk?.01:1,speedScale:desk?.1:factor/10});
      ctx.restore();
      stamp(ctx,x,20,desk?'20 cm':'20 m');
      stamp(ctx,x,h-12,(desk?time/10:time).toFixed(desk?3:2)+' s');
      ctx.strokeStyle=blue;
      ctx.beginPath();ctx.moveTo(x-10*k,26);ctx.lineTo(x+10*k,26);
      for(let i=-10;i<=10;i++){
        ctx.moveTo(x+i*k,26);ctx.lineTo(x+i*k,26+(i%5?3:7));
      }
      ctx.stroke();
    }
  }

  function chase(canvas,trial,time,pick,revealed) {
    const box=Art.fit(canvas);
    if (!box)return;
    const {ctx,width:w,height:h}=box;
    ctx.clearRect(0,0,w,h);
    const lane=w/5;
    for(let i=0;i<5;i++){
      const x=(i+.5)*lane;
      if(i===pick) {ctx.fillStyle='#efbd5329';ctx.fillRect(i*lane,0,lane,h);}
      ctx.strokeStyle='#c7c0b0';ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(i*lane,0);ctx.lineTo(i*lane,h);ctx.stroke();
      stamp(ctx,x,21,'ABCDE'[i]);
      function point(t){
        const p=InkFlight.marker(trial,i,t);
        // Use the same scale in every lane, leaving room for either direction of push.
        const dx=trial.kick<0 ? (p.x-.1)*.36 : (p.x-1.4)*.24;
        return [x+dx*lane,h-21-p.y*(h-60)/7.7];
      }
      ctx.strokeStyle=i===pick?red:ink;ctx.lineWidth=1.4;
      ctx.beginPath();
      for(let j=0;j<=Math.floor(time*100);j++) ctx.lineTo(...point(j/100));
      ctx.stroke();
      for(let j=0;j<=Math.floor(time*5+.0001);j++) {
        ctx.fillStyle=blue;ctx.beginPath();ctx.arc(...point(j/5),2.6,0,Math.PI*2);ctx.fill();
      }
      ctx.fillStyle='#f5bc58';ctx.beginPath();ctx.arc(...point(time),6,0,Math.PI*2);ctx.fill();ctx.stroke();
      if(revealed&&i===trial.dot) {
        ctx.strokeStyle=red;ctx.lineWidth=2;ctx.beginPath();ctx.arc(...point(trial.at),11,0,Math.PI*2);ctx.stroke();
      }
    }
  }

  function postcard(first,second) {
    const card=document.createElement('canvas');
    card.width=1440;card.height=810;
    const ctx=card.getContext('2d');
    ctx.fillStyle='#fbf6e8';ctx.fillRect(0,0,1440,810);
    ctx.strokeStyle='#e7dcc6';
    for(let i=0;i<1440;i+=30) {
      ctx.beginPath();ctx.moveTo(i,0);ctx.lineTo(i,810);ctx.moveTo(0,i);ctx.lineTo(1440,i);ctx.stroke();
    }
    ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.strokeRect(35,35,1370,740);
    ctx.fillStyle=ink;ctx.font='bold 66px Georgia,serif';ctx.fillText('The Secret Second',90,138);
    ctx.fillStyle=red;ctx.font='bold 30px monospace';ctx.fillText('DOODLE UNIVERSE',1060,134);
    const dots=InkFlight.launch(first,second);
    for(const t of [1,2]){
      const x=360+(t-1)*720;
      drawCloud(ctx,dots,t,{x,y:395,k:29,radius:3.2},{});
      ctx.textAlign='center';ctx.fillStyle=ink;ctx.font='bold 28px monospace';ctx.fillText(t+'.00 s',x,625);
    }
    ctx.fillStyle=blue;ctx.font='italic 36px Georgia,serif';
    ctx.fillText(Language.t('One flight, two pictures. Can you hide one for me?'),720,723);
    return card;
  }
  return {ink,red,blue,gold,rocket,word,detective,emblem,pad,flight,giant,chase,postcard};
})();
