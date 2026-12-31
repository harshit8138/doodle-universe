'use strict';

const Art = (() => {
  const paths = {
    send: '<path d="M3 10 22 3l-7 18-4-8-8-3Zm8 3L22 3"/>',
    book: '<path d="M2 5q5-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1Zm10 1v14M5 9l4 1m6 0 4-1"/>',
    orbit: '<circle cx="12" cy="12" r="7" fill="#edc970"/><ellipse cx="12" cy="12" rx="11" ry="3.8" transform="rotate(-32 12 12)"/><circle cx="20.9" cy="4" r="1.4" fill="currentColor" stroke="none"/>',
    pencil: '<path d="m4 16 12-12 4 4L8 20l-5 1 1-5Zm9-9 4 4M4 16l4 4"/>',
    quiz: '<path d="M8.3 8.1a3.9 3.9 0 1 1 6.3 3l-1.6 1.3a3 3 0 0 0-1 2.2"/><circle cx="12" cy="18.7" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="10"/>',
    up: '<path d="M12 20V4m-6 6 6-6 6 6"/>',
    pause: '<path d="M8 5v14m8-14v14" stroke-width="3"/>',
    play: '<path d="m8 5 11 7-11 7Z" fill="currentColor"/>',
    slow: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l-3 2m1-12h4"/>',
    reset: '<path d="M4 10a8 8 0 1 1 1 8M4 4v6h6"/>',
    jump: '<path d="M3 20h18M11 17V4m-4 4 4-4 4 4m3 8 3-3m-17 3-2-3"/>',
    push: '<path d="M3 8h11m-7 4h14m-5-5 5 5-5 5M3 16h9"/>',
    drop: '<circle cx="12" cy="17" r="4" fill="#edc970"/><path d="M12 3v7M8 5v3m8-3v3"/>',
    launch: '<path d="M4 20h8M6 16 17 5M11 5h6v6m2 4 2 1M8 3l1 2"/>',
    chute: '<path d="M2 11a10 8 0 0 1 20 0H2Zm0 0 10 9 10-9M9 11l3 9 3-9m-3 9v2"/>',
    shout: '<path d="M4 10h4l6-5v14l-6-5H4Zm13-2c3 2 3 6 0 8m3-11c4 4 4 10 0 14"/>',
    pour: '<path d="M12 3C9 8 5 12 5 16a7 7 0 1 0 14 0c0-4-4-8-7-13Zm-3 13a3 3 0 0 0 3 3"/>',
    sliders: '<path d="M3 5h18M3 12h18M3 19h18"/><circle cx="8" cy="5" r="2.2" fill="#fbf7ed"/><circle cx="15" cy="12" r="2.2" fill="#fbf7ed"/><circle cx="10" cy="19" r="2.2" fill="#fbf7ed"/>',
    bookmark: '<path d="M6 3h12v18l-6-4-6 4Z"/>',
    folder: '<path d="M3 6h7l2 3h9v11H3Z"/>',
    legs: '<path d="m6 4 2 9-3 6h5m6-15-1 9 2 6h4"/>',
    wings: '<path d="M19 4c-4 1-9 2-13 6-3 3-2 8 2 8 4 0 7-4 8-6l-4 1c4-3 6-6 7-9Z"/>',
    eyes: '<path d="M2 12c4-6 16-6 20 0-4 6-16 6-20 0Z"/><circle cx="12" cy="12" r="2.7" fill="currentColor"/>',
    tail: '<path d="M4 16c6 4 11 2 13-3 2-5 0-8-4-8 0 3-1 5-4 6l-5 1Z"/>',
    mute: '<path d="M3 9h4l5-4v14l-5-4H3Zm13 0 5 6m0-6-5 6"/>',
    sound: '<path d="M3 9h4l5-4v14l-5-4H3Zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    link: '<path d="m9 15 6-6m-7 4-3 3a3 3 0 0 0 4 4l3-3m0-10 3-3a3 3 0 0 1 4 4l-3 3"/>'
  };
  function icons(root = document) {
    for (const node of root.querySelectorAll('[data-icon]')) {
      const key = node.dataset.icon;
      if (node.dataset.drawn === key) continue;
      node.dataset.drawn = key;
      node.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + (paths[key] || '') + '</svg>';
    }
  }
  function fit(canvas) {
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return null;
    const dpr = Math.min(globalThis.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(width*dpr) || canvas.height !== Math.round(height*dpr)) {
      canvas.width = Math.round(width*dpr); canvas.height = Math.round(height*dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return {ctx, width, height};
  }
  const pal = {
    Mars: {sky:'#edbb91', pale:'#f4ceb0', sun:'#e8a553', far:'#d1936f', mid:'#bd7559', near:'#a85f46', ground:'#d79569', grit:'#784533', ink:'#5f3c31', dark:'#8d665d'},
    Earth: {sky:'#cbd8cc', pale:'#e8e3c1', sun:'#eac06d', far:'#aaba9e', mid:'#899d80', near:'#677c62', ground:'#a7a276', grit:'#525d40', ink:'#3d5448', dark:'#778d87'},
    Moon: {sky:'#525a58', pale:'#787d75', sun:'#e9d3a4', far:'#929b8c', mid:'#777f75', near:'#676f64', ground:'#b5af92', grit:'#515344', ink:'#373d36', dark:'#383f41'},
    Jupiter: {sky:'#e6c6a8', pale:'#f4ddbc', sun:'#e0a36a', far:'#d5a483', mid:'#b87e66', near:'#985c51', ground:'#bc8e75', grit:'#6d4939', ink:'#663e35', dark:'#816e6e'},
    mystery: {sky:'#d0cbb8', pale:'#ded8c0', sun:'#d3bd88', far:'#b9b39e', mid:'#a59b86', near:'#817c6b', ground:'#b3a78d', grit:'#645949', ink:'#4f493d', dark:'#726f66'}
  };
  function shape(ctx, fill, stroke, draw, width = 1.15) {
    ctx.beginPath(); draw();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  }
  function ellipse(ctx, x, y, rx, ry, fill, stroke, rotate = 0, width = 1.15) {
    shape(ctx, fill, stroke, () => ctx.ellipse(x,y,rx,ry,rotate,0,Math.PI*2), width);
  }
  function line(ctx, points, color, width = 1) {
    shape(ctx, null, color, () => {
      ctx.moveTo(...points[0]);
      for (const p of points.slice(1)) ctx.lineTo(...p);
    }, width);
  }
  function polygon(ctx, points, fill, stroke, width = 1) {
    shape(ctx, fill, stroke, () => {
      ctx.moveTo(...points[0]);
      for (const p of points.slice(1)) ctx.lineTo(...p);
      ctx.closePath();
    }, width);
  }
  function noise(i) {
    const x = Math.sin(i*127.1+19.7)*43758.5453;
    return x-Math.floor(x);
  }
  function landscape(ctx, w, h, floor, world, showDial) {
    const theme = world.planet.look in pal ? world.planet.look : 'mystery';
    const c = pal[theme];
    const surveying = theme !== 'mystery' || showDial;
    const light = surveying ? world.light : 1;
    ctx.fillStyle = c.sky; ctx.fillRect(0,0,w,h);
    ctx.fillStyle = c.dark; ctx.globalAlpha = (1-light) * (theme === 'Moon' ? .50 : .54);
    ctx.fillRect(0,0,w,floor); ctx.globalAlpha = 1;
    for (let i = 0; i < 33; i++) {
      const x = noise(i+2)*w, y = noise(i+51)*floor*.78;
      ctx.globalAlpha = theme === 'Moon' ? .55-light*.15 : .36-light*.24;
      ellipse(ctx,x,y,noise(i+13)*1.15+.34,.65,c.pale,null);
    }
    ctx.globalAlpha = .34;
    for (let i = 1; i <= 4; i++) {
      const y = floor*(.18+i*.15);
      line(ctx,[[0,y],[w,y]],c.pale,.7);
    }
    for (let i = 1; i < 12; i++) line(ctx,[[w*i/12,0],[w*i/12,floor]],c.pale,.5);
    ctx.globalAlpha = 1;
    const cycle = surveying ? (world.hour/world.planet.day) % 1 : .34;
    const elevation = surveying ? world.solarElevation : .84;
    const sunX = w*(.975-.86*Physics.clamp((cycle-.18)/.5,0,1));
    const sunY = floor*(.91-.62*elevation);
    const r = Math.max(20, Math.min(w*.068, floor*.19));
    if (elevation > -.1) {
      ellipse(ctx,sunX,sunY,r,r,c.sun,c.ink,0,.95);
      ctx.globalAlpha = .20;
      for (let i=0;i<72;i++) {
        const angle = noise(i+31)*Math.PI*2;
        const distance = Math.sqrt(noise(i+78))*r*.94;
        if (Math.cos(angle) > -.55) {
          ellipse(ctx,sunX+Math.cos(angle)*distance,sunY+Math.sin(angle)*distance,.6,.6,c.ink,null);
        }
      }
      ctx.globalAlpha = .28;
      ellipse(ctx,sunX,sunY,r+7,r+7,null,c.ink,0,.7);
      ctx.globalAlpha = .46;
      for (let i = 0; i < 9; i++) {
        const a = cycle * 2 + i*Math.PI*2/9;
        line(ctx,[[sunX+Math.cos(a)*(r+12),sunY+Math.sin(a)*(r+12)], [sunX+Math.cos(a)*(r+16),sunY+Math.sin(a)*(r+16)]],c.ink,.85);
      }
      ctx.globalAlpha = 1;
    }
    const ridge = (points, fill, outline) => polygon(ctx, [...points.map(([x,y])=>[x*w,y*floor]),[w,floor+1],[0,floor+1]],fill,outline);
    if (theme === 'Mars' || theme === 'mystery') {
      ridge([[0,.7],[.11,.59],[.17,.58],[.23,.49],[.31,.5],[.39,.61],[.48,.67],[.57,.65],[.63,.61],[.77,.62],[.86,.45],[.92,.43],[.97,.48],[1,.54]],c.far,null);
      ridge([[0,.73],[.048,.68],[.075,.68],[.105,.65],[.135,.65],[.17,.53],[.235,.53],[.267,.59],[.29,.66],[.335,.72],[.40,.78],[.48,.78],[.55,.75],[.60,.70],[.65,.7],[.69,.64],[.75,.643],[.78,.70],[.83,.68],[.88,.59],[.94,.59],[.965,.62],[1,.64]],c.mid,c.ink);
      ridge([[0,.88],[.075,.85],[.15,.86],[.21,.9],[.28,.9],[.36,.86],[.46,.89],[.53,.9],[.6,.86],[.68,.87],[.73,.83],[.78,.82],[.82,.77],[.87,.76],[.9,.8],[.96,.81],[1,.76]],c.near,c.ink);
      ctx.globalAlpha = .48;
      for (const [x,y,len] of [[.087,.71,.087],[.141,.68,.13],[.168,.57,.077],[.16,.61,.10],[.205,.64,.075],[.29,.725,.063],[.59,.733,.16],[.677,.685,.072],[.853,.72,.12],[.88,.629,.09],[.817,.8,.054],[.74,.854,.12]]) {
        line(ctx,[[x*w,y*floor],[(x+len*.55)*w,(y+.006)*floor],[(x+len)*w,(y+.024)*floor]],c.ink,.85);
      }
      ctx.globalAlpha = 1;
    } else if (theme === 'Earth') {
      ridge([[0,.72],[.09,.63],[.17,.69],[.28,.48],[.36,.59],[.41,.54],[.49,.65],[.55,.69],[.68,.58],[.73,.54],[.88,.69],[1,.62]],c.far,null);
      polygon(ctx,[[.216*w,.602*floor],[.28*w,.48*floor],[.36*w,.59*floor],[.319*w,.568*floor],[.292*w,.583*floor],[.266*w,.555*floor]],c.pale,null);
      ridge([[0,.77],[.10,.71],[.20,.74],[.32,.69],[.40,.74],[.5,.76],[.57,.73],[.68,.77],[.78,.64],[.92,.72],[1,.69]],c.mid,c.ink);
      for (let i = 0; i < 46; i++) {
        const x = noise(i+238)*w, y = floor*(.83+noise(i+36)*.14), size = 3+noise(i+123)*14;
        polygon(ctx,[[x-size*.43,y],[x,y-size],[x+size*.43,y]],c.near,null);
      }
    } else if (theme === 'Moon') {
      ridge([[0,.67],[.10,.72],[.21,.60],[.27,.52],[.36,.68],[.50,.71],[.63,.63],[.76,.72],[.92,.56],[1,.64]],c.mid,c.ink);
      ridge([[0,.90],[.12,.87],[.24,.82],[.34,.85],[.45,.89],[.61,.85],[.72,.79],[.85,.81],[.91,.84],[1,.77]],c.far,c.ink);
      for (let i = 0; i < 7; i++) {
        ellipse(ctx,w*noise(i+37),floor*(.90+noise(i+23)*.08),w*(.012+noise(i+84)*.05),3+noise(i+89)*6,c.mid,c.ink,-.02,.75);
      }
    } else {
      for (let i = 0; i < 7; i++) {
        const y = floor*(.29+i*.091);
        shape(ctx,null,i%2 ? c.pale : c.far,()=>{
          ctx.moveTo(0,y);ctx.bezierCurveTo(.3*w,y+40,.65*w,y-28,w,y+5);
        }, 5+i*2.3);
      }
      ellipse(ctx,w*.73,floor*.66,w*.105,floor*.067,c.near,c.ink,-.12);
      ellipse(ctx,w*.73,floor*.66,w*.076,floor*.05,null,c.pale,-.12,.85);
      ellipse(ctx,w*.73,floor*.66,w*.042,floor*.026,null,c.pale,-.12,.75);
      ridge([[0,.89],[.12,.84],[.28,.85],[.41,.91],[.51,.88],[.65,.89],[.77,.9],[.88,.84],[1,.84]],c.mid,c.ink);
    }
    if (floor >= h) return c;
    ctx.fillStyle = c.ground; ctx.fillRect(0,floor,w,h-floor);
    line(ctx,[[0,floor],[w*.2,floor+.7],[w*.42,floor-.1],[w*.68,floor+.6],[w,floor]],c.ink,1.45);
    for (let i = 0; i < 85; i++) {
      const x = noise(i+391)*w, y = floor+4+noise(i+89)*(h-floor);
      const len = 1.5+noise(i+73)*5.5;
      ctx.globalAlpha = .2+noise(i+19)*.3;
      line(ctx,[[x,y],[x+len,y-.7]],c.grit,.85);
    }
    ctx.globalAlpha = .44;
    for (let i = 0; i < 9; i++) {
      const x = noise(i+885)*w, y = floor+10+noise(i+189)*(h-floor-10);
      const size = 4+noise(i+773)*10;
      polygon(ctx,[[x,y],[x+size*.26,y-size*.38],[x+size*.7,y-size*.44],[x+size,y-.4]],c.far,c.ink,.8);
    }
    ctx.globalAlpha = 1;
    return c;
  }

  function creature(ctx, spec, state, selection = null) {
    const ink = '#392d24';
    const part = id => spec.parts[id];
    const renderPart = (id, draw) => {
      const p = part(id);
      if (!p) return;
      ctx.save(); ctx.translate(p.x*300,p.y*200); ctx.scale(p.size,p.size);
      draw(); ctx.restore();
    };
    renderPart('tail', () => {
      shape(ctx,'#cd874a',ink,()=>{
        ctx.moveTo(12,11); ctx.bezierCurveTo(-5,24,-39,20,-45,-7);
        ctx.bezierCurveTo(-26,2,-10,4,3,-8); ctx.closePath();
      },3.1);
      line(ctx,[[-30,9],[-24,13],[-15,14]],'#774b36',1.4);
    });
    renderPart('legs', () => {
      const kick = state?.down === false ? Physics.clamp(state.vy*2,-12,12) : 0;
      for (const x of [-14,11]) {
        shape(ctx,null,ink,()=>{
          ctx.moveTo(x,-4); ctx.quadraticCurveTo(x+2,10,x+5+kick,16); ctx.lineTo(x+14+kick,16);
        },5);
      }
    });
    if (spec.starter) {
      shape(ctx,'#efbd62',ink,()=>{
        ctx.moveTo(96,105);ctx.bezierCurveTo(95,79,132,61,164,67);
        ctx.bezierCurveTo(173,57,192,58,199,69);ctx.bezierCurveTo(205,77,199,83,210,89);
        ctx.bezierCurveTo(222,95,224,113,211,123);ctx.bezierCurveTo(197,138,161,151,129,148);
        ctx.bezierCurveTo(103,146,89,129,96,105);ctx.closePath();
      },3.5);
      shape(ctx,null,'#a1693a',()=>{ctx.moveTo(150,129);ctx.quadraticCurveTo(175,137,198,120);},1.7);
      shape(ctx,null,ink,()=>{ctx.moveTo(207,106);ctx.quadraticCurveTo(212,109,218,104);},2.1);
      ellipse(ctx,193,109,5,2.3,'#d28052',null,.1);
    }
    for (const stroke of spec.strokes) {
      const points = stroke.points;
      if (!points.length) continue;
      const color = stroke.color;
      if (points.length === 1) {
        ellipse(ctx,points[0][0]*300,points[0][1]*200,2.2,2.2,color,null);
      } else {
        line(ctx,points.map(([x,y])=>[x*300,y*200]),color,4.4);
      }
    }
    renderPart('wings', () => {
      const spread = state && !state.down ? .68+Math.sin(state.moveTime*9)*.15 : 1;
      ctx.scale(1,spread);
      shape(ctx,'#f3dfaa',ink,()=>{
        ctx.moveTo(32,12);ctx.bezierCurveTo(20,-13,-11,-26,-36,-17);
        ctx.bezierCurveTo(-34,-6,-25,0,-16,2);ctx.bezierCurveTo(-21,3,-24,6,-22,7);
        ctx.bezierCurveTo(-13,15,-5,13,2,10);ctx.bezierCurveTo(10,20,24,22,32,12);ctx.closePath();
      },2.8);
      shape(ctx,null,'#9b7352',()=>{ctx.moveTo(-24,-12);ctx.quadraticCurveTo(6,-11,22,8);},1.55);
    });
    renderPart('eyes', () => {
      const dx = state?.look ? Physics.clamp(state.look.x-state.x,-1,1)*2.5 : 1;
      const dy = state?.look ? Physics.clamp(state.y+.65-state.look.y,-1,1)*2.5 : -.3;
      ellipse(ctx,-5,-3,6.6,8.4,'#ffeed0',ink,.08,1.9);
      ellipse(ctx,7,-5,6.1,7.7,'#ffeed0',ink,.08,1.9);
      ellipse(ctx,-5+dx,-3+dy,2.6,3.6,ink,null,.08);
      ellipse(ctx,7+dx,-5+dy,2.4,3.3,ink,null,.08);
    });
    renderPart('chute', () => {
      if (state && !state.chuteOpen) {
        polygon(ctx,[[-9,-2],[-6,-11],[7,-11],[10,-1],[6,7],[-6,7]],'#a34d34',ink,2);
        line(ctx,[[-6,-2],[7,-2]],'#f6be8c',1.6);
        return;
      }
      shape(ctx,'#c95b42',ink,()=>{
        ctx.moveTo(-50,-11); ctx.bezierCurveTo(-43,-53,41,-53,50,-11);
        ctx.quadraticCurveTo(32,-16,17,-10);ctx.quadraticCurveTo(0,-16,-17,-10);
        ctx.quadraticCurveTo(-32,-16,-50,-11);ctx.closePath();
      },2.6);
      shape(ctx,'#efc281',ink,()=>{
        ctx.moveTo(-17,-10);ctx.bezierCurveTo(-13,-52,13,-52,17,-10);ctx.quadraticCurveTo(0,-15,-17,-10);ctx.closePath();
      },1.5);
      for (const x of [-49,-17,17,49]) line(ctx,[[x,-10],[0,25]],ink,1.3);
    });
    if (selection && part(selection)) {
      const p = part(selection);
      ctx.setLineDash([4,4]);
      ellipse(ctx,p.x*300,p.y*200,29*p.size,25*p.size,null,'#84351f',0,1.6);
      ctx.setLineDash([]);
    }
  }

  function sketch(canvas, spec, selection) {
    const box = fit(canvas);
    if (!box) return;
    const {ctx,width,height} = box;
    const scale = Math.min(width/300,height/200);
    ctx.clearRect(0,0,width,height);
    ctx.translate((width-300*scale)/2,(height-200*scale)/2);
    ctx.scale(scale,scale); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.setLineDash([4,4]);
    ctx.strokeStyle = '#9e815b62'; ctx.strokeRect(1,1,298,198);
    ctx.setLineDash([]);
    creature(ctx,spec,null,selection);
  }
  function world(canvas, state, camera, scaleNode, showDial = false) {
    const box = fit(canvas);
    if (!box) return;
    const {ctx,width:w,height:h} = box;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const floor = h*.82;
    const ppm = camera.ppm || Math.min(w*.083,h*.15);
    const groundY = floor+camera.y*ppm;
    const c = landscape(ctx,w,h,Math.min(h+28,groundY),state,showDial);
    const x = pos => w*.43+(pos-camera.x)*ppm;
    const y = pos => floor-(pos-camera.y)*ppm;
    const zoom = Math.max(.31,Math.min(.64,ppm/82));
    if (state.planet.look !== 'mystery' && state.planet.air > 0 && Math.abs(state.planet.wind) >= .5) {
      const wind = state.planet.wind;
      for (let i=0;i<12;i++) {
        const sx = ((noise(i+17)*w + state.time*wind*7) % (w+25)+w+25)%(w+25);
        const sy = 22+noise(i+107)*floor*.83;
        ctx.globalAlpha = .23;
        line(ctx,[[sx,sy],[sx+Math.sign(wind)*(5+Math.abs(wind)*1.7),sy-.5]],c.ink,.83);
      }
      ctx.globalAlpha = 1;
    }
    for (const dot of state.trail) {
      ctx.globalAlpha = .18+.48*(1-(state.moveTime-dot.t)/4);
      ellipse(ctx,x(dot.x),y(dot.y+.75),2,2,c.ink,null);
    }
    ctx.globalAlpha = 1;
    if (groundY < h+10) {
      const shadow = Math.max(.22,1-state.y*.10);
      ctx.globalAlpha = shadow*.24;
      ellipse(ctx,x(state.x),groundY+3,36*shadow*(zoom/.62),4, '#352619',null);
      ctx.globalAlpha = 1;
    }
    for (const o of state.objects) {
      const ox = x(o.x), oy = y(o.y);
      if (o.kind === 'ball') {
        for (const mark of o.trail.slice(-15)) {
          ctx.globalAlpha = .35; ellipse(ctx,x(mark.x),y(mark.y)-4,1.8,1.8,c.ink,null);
        }
        ctx.globalAlpha = 1;
        ellipse(ctx,ox,oy-5,5.6,5.6,'#dfac54','#57372b',0,1.4);
        line(ctx,[[ox-2,oy-7],[ox+1,oy-7]],'#f5ddad',1);
      } else if (o.kind === 'paper') {
        ctx.save();
        ctx.translate(ox,oy-(o.rest ? 1 : 4));
        if (!o.rest && state.planet.air) ctx.rotate(Math.sin(o.age*11)*.66);
        polygon(ctx,[[-5,-3],[3,-4],[5,2],[-4,3]],'#f8e8c2','#654f3f',.9);
        line(ctx,[[-3,0],[3,-1]],'#8d7962',.8);
        ctx.restore();
      } else if (o.phase === 'ice') {
        polygon(ctx,[[ox,oy-5],[ox+4,oy-2],[ox+2,oy+2],[ox-3,oy+1],[ox-4,oy-2]],'#b9d3cf','#45666d',.8);
      } else if (o.phase === 'vapour') {
        ctx.globalAlpha = Math.max(.09,.55-o.age*.18);
        ellipse(ctx,ox,oy,4+o.age*2,2+o.age,'#fef5dc','#9b886c',0,.7);
        ctx.globalAlpha = 1;
      } else if (!o.rest) {
        ellipse(ctx,ox,oy,2.3,3.4,'#658e91','#385d66',.15,.8);
      }
    }
    for (const e of state.effects) {
      const ox = x(e.x), oy = y(e.y);
      const t = e.age/e.lifespan;
      ctx.globalAlpha = (1-t)*.78;
      if (e.kind === 'dust') {
        for (let i=0;i<7;i++) {
          const offset = (i-3)*t*9;
          ellipse(ctx,ox+offset,oy-(5+noise(i)*12)*t,1.5+noise(i+83)*2,1.2,c.ink,null);
        }
      } else if (e.kind === 'ripple') {
        ellipse(ctx,ox,oy,1+t*18,1+t*3,null,'#315f6b');
      } else if (e.kind === 'sound') {
        for(let i=0;i<3;i++) {
          const radius = 9+t*65-i*8;
          if (radius>2) shape(ctx,null,c.ink,()=>ctx.arc(ox+11,oy,radius,-.6,.6),1.3);
        }
      } else {
        line(ctx,[[ox+12,oy-4],[ox+19,oy+3]],c.ink,1.5);
        line(ctx,[[ox+12,oy+3],[ox+19,oy-4]],c.ink,1.5);
      }
      ctx.globalAlpha = 1;
    }
    canvas.dataset.ground = Math.round(groundY);
    ctx.save();
    ctx.translate(x(state.x),y(state.y)-37*zoom);
    ctx.rotate(state.tilt+state.nudge*.55);
    const deform = state.squash;
    ctx.scale(zoom*(1+deform*.43),zoom*(1-deform));
    ctx.translate(-151,-124);
    creature(ctx,state.creature,state);
    ctx.restore();
    if (state.down && Math.abs(state.vx) < .025 && Math.abs(state.x-camera.x)<4) {
      const px = x(state.x)-58*zoom, py = y(state.y)-83*zoom;
      ctx.font = 'bold 10px Courier New, monospace';
      const tag = state.creature.name.slice(0,16).toUpperCase();
      const labelWidth = ctx.measureText(tag).width;
      ctx.fillStyle = '#f7e8ce'; ctx.fillRect(px-labelWidth-13,py-13,labelWidth+8,15);
      ctx.fillStyle = c.ink; ctx.fillText(tag,px-labelWidth-9,py-2);
      line(ctx,[[px-4,py-6],[px+2,py-6],[px+12,py+7]],c.ink,.9);
    }
    if (scaleNode) scaleNode.style.width = (ppm*2).toFixed(1)+'px';
  }
  return {icons, sketch, world, fit, creature};
})();
