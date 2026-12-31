'use strict';

const InkFlight = (() => {
  const g = 9.81;
  const count = 1080;
  const duration = 2.5;
  // Each stroke uses a 240 × 120 drawing area. Both pictures fit in a 20 m × 10 m window.
  function sample(strokes, size) {
    const segments = [];
    let length = 0;
    for (const { points, color } of strokes) {
      for (let i = 0; i < points.length; i++) {
        const a = points[Math.max(0,i-1)], b = points[i];
        const span = i === 0 ? 2 : Math.hypot(b[0]-a[0],b[1]-a[1]);
        if (!span) continue;
        length += span;
        segments.push({a,b,color,span,end:length});
      }
    }
    if (!segments.length) return [];
    let cursor = 0;
    return Array.from({length:size},(_,i)=>{
      const distance = (i+.5)*length/size;
      while (cursor < segments.length-1 && distance>segments[cursor].end) cursor++;
      const {a,b,color,span,end} = segments[cursor];
      const t = 1-(end-distance)/span;
      return {x:(a[0]+t*(b[0]-a[0])-120)/12, y:(60-a[1]-t*(b[1]-a[1]))/12, color};
    });
  }

  function launch(first, second) {
    const a = sample(first,count), b = sample(second,count);
    if (!a.length || !b.length) return [];
    // A repeatable shuffle keeps neighbouring dots from moving as one block.
    let seed = 8712;
    for (let i = b.length-1; i>0; i--) {
      seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
      const j = seed % (i+1);
      [b[i],b[j]] = [b[j],b[i]];
    }
    // Solve p(t) = p0 + v0 t - g t²/2 at t=1 and t=2. Upward is positive.
    return a.map((p,i)=>({
      x:2*p.x-b[i].x, y:2*p.y-b[i].y-g,
      vx:b[i].x-p.x, vy:b[i].y-p.y+1.5*g, color:p.color
    }));
  }

  function position(dot, t, gravity=g, lengthScale=1, speedScale=1) {
    return {x:dot.x*lengthScale+dot.vx*speedScale*t,
      y:dot.y*lengthScale+dot.vy*speedScale*t-gravity*t*t/2};
  }

  // Keep the introductory case fixed and mix the remaining timings and directions.
  const cases=Array.from({length:50},(_,i)=>i);
  let orderSeed=587;
  for (let i=49; i>1; i--) {
    orderSeed=(orderSeed*48271)%2147483647;
    const j=1+orderSeed%i;
    [cases[i],cases[j]]=[cases[j],cases[i]];
  }
  function caseAt(index) {
    const n = cases[index%50];
    return {dot:(n*3+1)%5, at:.6+((Math.floor(n/5)+n*2)%5)*.2, kick:n<25 ? -.95 : .95};
  }
  function marker(trial,i,t) {
    return {x:.4*t+(i===trial.dot ? trial.kick*Math.max(0,t-trial.at) : 0),
      y:g*t*(duration-t)/2};
  }

  // A shared picture is a compact, single-ink copy. Each pair of bytes is one
  // point. The top bit of its y coordinate marks the start of a stroke.
  function pack(strokes) {
    const points = strokes.reduce((total,s)=>total+s.points.length,0);
    if (!points) return '';
    const bytes = [];
    const budget = Math.max(0,620-strokes.length*2);
    for (const stroke of strokes) {
      const line = stroke.points;
      const n = Math.min(line.length,2+Math.floor(line.length*budget/points));
      for (let j=0; j<n; j++) {
        const index = n===1 ? 0 : Math.round(j*(line.length-1)/(n-1));
        const [x,y] = line[index];
        bytes.push(Math.round(x), Math.round(y)+(j===0?128:0));
      }
    }
    return '1.'+btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
  }
  function unpack(data) {
    if (typeof data!=='string' || !/^1\.[a-zA-Z0-9_-]{3,1654}$/.test(data)) return null;
    try {
      const raw = atob(data.slice(2).replaceAll('-','+').replaceAll('_','/'));
      if (raw.length%2 || raw.length>1240) return null;
      const strokes = [];
      for (let i=0;i<raw.length;i+=2) {
        const x = raw.charCodeAt(i), y = raw.charCodeAt(i+1);
        if (y&128) strokes.push({color:'#253b42',points:[]});
        if (!strokes.length || strokes.length>120 || x>240 || (y&127)>120) return null;
        strokes.at(-1).points.push([x,y&127]);
      }
      return strokes;
    } catch { return null; }
  }
  function read(value) {
    return {solved:value?.solved===true,
      round:Number.isSafeInteger(value?.round) && value.round>=0 ? value.round%50 : 0,
      big:value?.big===true};
  }
  return {g, count, duration, launch, sample, position, caseAt, marker, pack, unpack, read};
})();
