'use strict';

const ShowArt=(()=>{
  const black='#203c41',brick='#bd452c',blue='#26788a',gold='#efb94e',light='#fffaf0',mint='#a1cbbb';
  const textures=['#faebba','#cde2de','#f5c4a6','#efd483','#bad4cf','#acd8de','#f1d3aa','#24444b','#34474b'];
  const projector='<svg class="director" viewBox="0 0 400 140" aria-hidden="true" stroke="'+black+'" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round" fill="none">'+
    '<path d="M214 70 388 12V121L214 93" fill="#edc05a" opacity=".23" stroke="none"/><path d="M8 124q94-4 258 0m-237 6h59m20-1h12m26 0h54" stroke-width="1.5"/>'+
    '<path d="M37 101Q9 102 14 78q-12 19 2 30 12 6 25 4" fill="#dd7841"/><path d="M39 83Q46 52 83 60q29 1 33 33-1 25-58 21Q26 113 39 83Z" fill="#f1b749"/>'+
    '<path d="M74 61Q83 41 74 36q13-2 14 18 3-10 14-10" stroke-width="3"/><path d="m53 113 1 9h10m19-9 1 8 9 1M95 96q6 6 11-2"/>'+
    '<path d="M57 82q-30-18-31-4-1 5 12 11-17 0-13 8 7 7 28 1" fill="#fff6cf"/><g fill="#fffae4"><circle cx="77" cy="80" r="13"/><circle cx="104" cy="77" r="12"/></g><path d="m39 83 24-2m27-3h2"/><path d="m83 78 1 5m25-9v5" stroke-width="5"/><path d="M108 99q12 0 20-11l8 5q-5 15-24 14" fill="#f1b749"/>'+
    '<path d="m155 99-10 24m42-23 12 23m-26-24v23" stroke-width="5"/><rect x="133" y="56" width="72" height="47" rx="5" fill="#649687"/><path d="M206 72h12l15-10v37l-15-10h-12Z" fill="#c75132"/><path d="M217 73v16m-46-18h19m-19 6h19m-19 6h19m-56 10 -10-8 2-12"/><circle cx="126" cy="72" r="5" fill="#d16335"/><circle cx="151" cy="77" r="7" fill="#f6ca61"/>'+
    [[148,36,23],[198,29,26]].map(([x,y,r])=>'<g transform="translate('+x+' '+y+')"><circle r="'+r+'" fill="#efe4c5"/><circle r="3" fill="'+brick+'"/>'+[0,72,144,216,288].map(a=>'<circle cx="13" r="5.1" fill="#567174" stroke-width="1.4" transform="rotate('+a+')"/>').join('')+'</g>').join('')+
    '<path d="M244 65 258 56m-12 21 22-1m-24 13 13 5" stroke="'+brick+'"/><path d="M329 66c-3-14-24-14-24 1q0 10 23 24 22-14 23-25c1-15-19-13-22 0Z" fill="#cb5537" transform="rotate(-10,330,70)"/><path d="m281 51 3 8 8 2-8 2-2 8-3-8-8-2 8-2Zm82 33 2 6 6 1-6 2-2 6-2-6-6-2 6-1Z" fill="#efbd58" stroke-width="2"/></svg>';

  function thumb(i){
    const shapes=[
      '<path d="M6 32Q40-10 84 30 46 70 6 32Z" fill="#fffaf0"/><circle cx="46" cy="30" r="15" fill="#72a99e"/><circle cx="46" cy="30" r="7" fill="#203c41"/><circle cx="50" cy="26" r="3" fill="white" stroke="none"/><path d="m31 16-3-6m15 4V7m13 9 3-6"/>',
      '<path d="M46 21q37-7 23 15l-12 4" stroke-width="6"/><path d="M15 16h48l-6 29q-14 9-36 0Z" fill="#f7f1df"/><ellipse cx="39" cy="16" rx="24" ry="6" fill="#7ebabe"/><circle cx="69" cy="41" r="12" fill="#efb843"/><path d="m69 33 2 6 6 1-5 3 1 5-4-3-5 3 1-5-4-3 6-1Z" fill="#feecae" stroke-width="1.3"/>',
      '<g fill="#fff6e1"><circle cx="21" cy="38" r="15"/><circle cx="70" cy="38" r="15"/></g><path d="m17 18 13 0 11 20 18-16H30L20 38H41M70 38 55 11l10-1" stroke-width="3.4"/><path d="M9 8h25M6 13h7" stroke="#ab3d28"/>',
      '<path d="M29 27 80 5v47L29 36" fill="#fffbda" stroke="none"/><path d="M7 33 27 19 35 34 13 45Zm5 13-4 2" fill="#5a938d"/><path d="m57 31-1-13 9 7 10-7-2 15q-6 9-16 0Z" fill="#203c41"/><path d="M60 31h1m7-1h1" stroke="white"/>',
      '<path d="M9 24h10l17-10v35L18 38H9Z" fill="#c55a3a"/><path d="M44 25q6 6 0 12m7-20q15 16 1 27m9-35q20 21 1 42M76 7v46"/>',
      '<path d="M10 36h69L67 48H24Z" fill="#ce5c38"/><path d="M45 35V6L22 30h23m5-16 16 16H50Z" fill="#fef0c9"/><path d="M8 50q8 6 16 0t16 0 16 0 16 0 12 0" stroke="#26788a"/>',
      '<path d="M9 14 82 43" stroke-width="5"/><path d="m53 33 8 17H42Z" fill="#f5ae43"/><path d="M60 26h22l4 10-26-6Z" fill="#b34c32"/><circle cx="68" cy="34" r="4" fill="#203c41"/><circle cx="81" cy="37" r="4" fill="#203c41"/><path d="M22 6v10m-5-6 5 6 5-6"/>',
      '<circle cx="43" cy="30" r="22" fill="#f6c059" stroke="#fef6cb"/><circle cx="53" cy="24" r="9" fill="#263f41"/><path d="M6 37 85 16M12 12v10m-5-5h10M74 37v12m-6-6h12" stroke="white" stroke-width="1.6"/>',
      '<rect x="27" y="26" width="36" height="26" rx="4" fill="#e5b958"/><path d="M34 26V15a11 11 0 0 1 22 0v11" stroke="#fff8db" stroke-width="5"/><path d="M45 38v6" stroke-width="5"/>'
    ];
    return '<svg viewBox="0 0 90 60" aria-hidden="true" fill="none" stroke="'+black+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" style="background:'+textures[i]+'">'+shapes[i]+'</svg>';
  }

  // A drawing is unchanged for the lifetime of the canvas. Rasterise the two prints once.
  const prints=new WeakMap(),charts=new WeakMap();
  function render(canvas,i,x,options){
    const box=Art.fit(canvas);if(!box)return;
    const {ctx:g,width:w,height:h}=box;
    const {time:t,level:l,reveal,goal,creature,trace,ping,shared}=options;
    const [a,b,c,d]=x, y=ShowScience.readout(i,x);
    const TAU=Math.PI*2,scale=Math.min(w/600,h/290);
    g.clearRect(0,0,w,h);g.save();g.translate(w/2-300*scale,h/2-145*scale);g.scale(scale,scale);
    g.lineCap='round';g.lineJoin='round';
    function paint(fill,stroke=black,line=2.6){
      if(fill){g.fillStyle=fill;g.fill()}
      if(stroke){g.strokeStyle=stroke;g.lineWidth=line;g.stroke()}
    }
    function circle(x,y,r,fill,stroke=black,line=2.5){g.beginPath();g.arc(x,y,r,0,TAU);paint(fill,stroke,line)}
    function rect(x,y,w,h,fill,stroke=black,line=2.5){g.beginPath();g.rect(x,y,w,h);paint(fill,stroke,line)}
    function line(points,color=black,size=2.5,dash=false,fill=null){
      g.beginPath();g.setLineDash(dash?[6,6]:[]);
      for(let j=0;j<points.length;j+=2)g.lineTo(points[j],points[j+1]);
      if(fill)g.closePath();paint(fill,color,size);g.setLineDash([]);
    }
    function label(str,x,y,fill=black,size=17,align='center',font='monospace'){
      str=Language.t(String(str));
      g.textAlign=align;g.font='bold '+Math.max(size,11/scale)+'px '+font;g.fillStyle=fill;
      const width=g.measureText(str).width;
      x=Math.max(5+(align==='center'?width/2:align==='right'?width:0),Math.min(595-(align==='center'?width/2:align==='left'?width:0),x));
      g.fillText(str,x,y);
    }
    function star(x,y,r,fill=gold){
      const pts=[];for(let j=0;j<10;j++)pts.push(x+r*(j%2?.41:1)*Math.sin(j*Math.PI/5),y-r*(j%2?.41:1)*Math.cos(j*Math.PI/5));
      line(pts,black,1.6,false,fill);
    }
    function eye(x,y){
      g.beginPath();g.moveTo(x-24,y);g.quadraticCurveTo(x,y-28,x+24,y);g.quadraticCurveTo(x,y+28,x-24,y);paint(light);circle(x-4,y,9,mint);circle(x-6,y+1,4,black);circle(x-4,y-3,2,light,null);
    }
    function tire(cx,cy,r,ang,marked){
      g.save();g.translate(cx,cy);g.rotate(ang);
      circle(0,0,r,'#fff8e4',black,Math.max(3,.09*r));
      circle(0,0,r*.87,null,'#beaa88',1.8);
      for(let k=0;k<6;k++){
        line([0,0,r,0],k===0&&marked?brick:black,k===0&&marked?8:Math.max(2,.04*r));
        if(k===0&&marked)circle(.78*r,0,r*.085,gold);
        g.rotate(TAU/6);
      }
      circle(0,0,.11*r,gold);g.restore();
    }
    function actor(cx,bottom,unit,silhouette=false){
      if(!prints.has(canvas))prints.set(canvas,[]);
      const frames=prints.get(canvas);
      let el=frames[+silhouette];
      if(!el){
        el=frames[+silhouette]=document.createElement('canvas');el.width=360;el.height=250;
        const c=el.getContext('2d');c.translate(30,25);
        Art.creature(c,creature,null);
        if(silhouette){c.globalCompositeOperation='source-in';c.fillStyle=black;c.fillRect(-30,-25,360,250)}
      }
      // The printed film is a fixed-height transparency, including margins.
      const dh=unit*(creature.starter?2.36:1.1);
      g.drawImage(el,cx-dh*.72,bottom-dh*(creature.starter?.76:.96),dh*1.44,dh);
    }
    if(i===0){
      // The actual stimulus is always visible. Only the lower schematic simulates a retina.
      const delta=a*36, dir=d?-1:1, cross=300-dir*delta/2,dot=300+dir*delta/2,mid=reveal?74:141;
      const marker=13;
      if(c){
        line([Math.max(13,dot-102),mid,dot-marker,mid],brick,8);
        line([dot+marker,mid,Math.min(587,dot+102),mid],brick,8);
      }else circle(dot,mid,11,'#c63f27',null);
      line([cross-14,mid,cross+14,mid],black,5);line([cross,mid-14,cross,mid+14],black,5);
      if(!reveal){
        label('FIX HERE',cross,mid-58,black,16);
        line([cross-4,mid-45,cross+3,mid-38,cross,mid-28],black,1.7);
        line([cross-5,mid-35,cross,mid-27,cross+6,mid-34],black,1.7);
        line([Math.min(cross,dot),224,Math.max(cross,dot),224],'#c7b897',1.8,true);
        for(const target of [cross,dot])line([target,219,target,229],'#a39880',2);
      }else{
        line([18,122,582,122],'#bfb6a3',1.5,true);
        const radius=78,cy=207,ang=y.angle*Math.PI/180,stop=15*Math.PI/180;
        circle(143,cy,radius,light);circle(143,cy,radius-9,null,mint,5);
        circle(86,cy,25,'#c1e3e1');line([15,cy,86,cy,211,cy],blue,2,true);
        function onRetina(phi){
          const dist=57*Math.cos(phi)+Math.sqrt(69**2-(57*Math.sin(phi))**2);
          return [86+dist*Math.cos(phi),cy+dist*Math.sin(phi)];
        }
        const [sx,sy]=onRetina(stop),[px,py]=onRetina(ang);
        line([sx,sy,263,sy+7],gold,10);
        line([17,cy-69*Math.tan(ang),86,cy,px,py],brick,3);circle(px,py,5,brick,null);
        label('EYE MODEL',295,164,blue,16,'left');
        label(y.angle.toFixed(1)+'°',295,202,black,26,'left');
        label(y.spot?'Blind spot':'On the retina',295,244,y.spot?brick:black,20,'left');
      }
    }
    if(i===1){
      const X=154,Y=250,u=23,top=Y-8*u,water=Y-u*a,side=X+4*u;
      rect(X-4*u,water,8*u,a*u,'#99d0d4',null);
      for(let j=0;j<8;j++){
        const z=Y-j*u;line([X-4*u-13,z,X-4*u-4,z],black,1.7);
        if(j%2===0)label(j,31,z+5,black,15);
      }
      line([X-4*u,top,X-4*u,Y,side,Y,side,top],black,8);
      line([X-4*u+4,water,side-4,water],blue,3);
      rect(X-24,Y-8,48,7,gold);star(X,Y-8,7);
      const bx=X+y.bend*u,rx=X+y.rim*u;
      if(trace||reveal){
        line([X,Y-2,bx,water,y.seen?rx:side,y.seen?top:water-(side-bx)/y.slope],brick,3);
        if(!y.seen){const hit=water-(side-bx)/y.slope;circle(side,hit,7,brick);line([side-7,hit-7,side+7,hit+7],light,2.6)}
        if(y.seen)line([rx,top,rx+y.slope*50,top-50],brick,2);
        if(a)line([bx,water-36,bx,water+26],blue,1.7,true);
      }
      label('CUTAWAY',X,34,blue);
      line([317,18,317,267],'#cfbf9c',2,true);
      const view=459;eye(view,36);label('EYE VIEW',view,89,black);
      g.save();g.translate(view,171);g.scale(1,.54);circle(0,0,103,light,black,5);
      circle(0,0,87,a?'#b3dbda':'#eadbbc',black,2);g.restore();
      if(y.seen){circle(view,171,34,gold);star(view,171,23,light)}
      else {line([383,187,414,204,457,209,505,204,535,186],blue,3)}
      label(y.seen?'Star visible':'Rim blocks star',view,262,y.seen?blue:brick);
    }
    if(i===2){
      const sec=t*.34,frame=Math.floor(sec*b+1e-8);
      label('REAL WHEEL',150,35,blue);label('CAMERA',450,35,brick);
      line([300,21,300,264],'#b8b49f',2,true);
      tire(150,145,84,sec*a*TAU,c);tire(450,145,84,frame/b*a*TAU,c);
      label(a+' turns/s',150,268);
      label('Frame '+frame,450,268);
      for(const xx of [150,450]){line([xx-6,44,xx,54,xx+6,44],brick,2,false,brick)}
    }
    if(i===3){
      const k=285/b,px=36+a*k,hei=Math.min(39,160/y.mag),mid=144,shadow=hei*y.mag;
      rect(317,48,12,191,mint);
      line([36,mid,321,mid-shadow/2,321,mid+shadow/2],null,1,false,'#f6d57f99');
      for(let h of [-1,1])line([36,mid,321,mid+h*shadow/2],brick,2,true);
      line([36,mid,36,237,17,237,58,237],black,5);
      circle(36,mid,12,gold);circle(36,mid,4,light,null);
      line([px,mid,px,237],black,2.5);
      actor(px,mid+hei*.5,hei);
      line([321,mid-shadow/2,321,mid+shadow/2],black,6);
      label('SIDE VIEW',173,34,blue,16);
      line([13,240,328,240],black,2);
      label('Wall at '+b+' m',173,272,black);
      line([351,15,351,274],'#b8b49f',2,true);
      label('ON SCREEN',475,34,blue,16);
      // Use the same scale for the 2 m doorway and the projected frame.
      const metres=Math.min(46,113/y.height),dh=y.height*metres;
      const floor=220,door=2*metres;
      rect(366,floor-door,.44*door,door,'#e2d0aa',black,2.1);
      circle(366+door*.34,floor-.5*door,2.8,brick,null);
      line([357,floor,590,floor],black,2);
      line([415,floor-dh,590,floor-dh],brick,1.5,true);
      g.save();g.beginPath();g.rect(407,64,190,163);g.clip();
      actor(499,floor,dh,true);g.restore();
      label('2 m',384,254,blue,16);
      label(y.height.toFixed(2)+' m',505,254,brick,18);
    }
    if(i===4){
      const dual=l===2||shared, length=dual?a+c:a;
      const left=38,right=562,origin=dual?left+(right-left)*c/length:69;
      for(const side of dual?[left,right]:[right]){
        rect(side-9,29,18,151,mint);for(let n=0;n<7;n++)line([side-8,48+n*19,side+8,38+n*19],blue,1.5);
      }
      line([22,184,578,184],black);
      actor(origin,178,Math.min(60,(right-origin)*.82,dual?(origin-left)*.82:65));
      for(const [side,ms,col] of [[right,y.ms,brick],...(dual?[[left,y.other,blue]]:[])]){
        line([origin,82,side,82,side,91,origin,91],col,1.5,true);
        if(ping>=0&&ping<=ms){
          const r=1-Math.abs(1-2*ping/ms);
          circle(origin+(side-origin)*r,86,8,col);
        }
      }
      label(dual?c+' m   |   '+a+' m':a+' m',300,42);
      line([32,249,563,249],black,2);
      for(let ms=0;ms<=250;ms+=50){const xx=36+2*ms;line([xx,245,xx,255],black,1.5);label(ms,xx,278,black,14)}
      for(const [v,col] of [[0,black],[y.ms,brick],...(dual?[[y.other,blue]]:[])]){
        const xx=36+v*2;line([xx-7,247,xx-3,220,xx,258,xx+3,208,xx+8,247],col,3);
      }
      if(ping>=0&&ping<=260)line([36+2*ping,200,36+2*ping,255],brick,1.5,true);
      label('ms',576,278);
    }
    if(i===5){
      const width=100+a*3.25,top=y.afloat?145-24*y.free:197;
      rect(8,145,584,127,c?'#8ac4bb':'#a2d8df',null);
      line([14,271,584,271],black,4);
      const left=300-width/2,cols=Math.floor((width-8)/23);
      rect(left,top,width,72,y.afloat?light:'#8fc0ca',null);
      for(let j=0;j<b;j++)rect(left+6+j%cols*23,top+44-Math.floor(j/cols)*22,21,21,gold,black,2);
      line([left,top,left,top+72,left+width,top+72,left+width,top],black,6);
      line([14,145,585,145],blue,2.4,true);
      label(y.afloat?'Afloat':'Flooded',300,33,y.afloat?blue:brick,23);
      label(y.mass+' g',300,65);
      label('3 cm',left-10,top+43,black,15,'right');
      for(const [X,Y] of [[67,200],[491,173],[52,181],[503,230]])line([X,Y,X+19,Y],light,3);
    }
    if(i===6){
      const pivot=c?308+119*a/15:110+320*a/(a+y.short);
      const tilt=Math.abs(y.torque)<1e-6?0:y.torque>0?-.097:.097;
      line([16,235,583,235],black,2);
      line([pivot,151,pivot-44,233,pivot+44,233],black,3,false,mint);
      g.save();g.translate(pivot,151);g.rotate(tilt);
      const left=54-pivot,right=514-pivot;
      rect(left-18,-5,496,12,'#cb9262');circle(0,0,6,black);
      line([left,-50-1.58*b,left,-18],brick,5);line([left-10,-33,left,-17,left+10,-33],brick,4);
      if(c){
        line([right-62,-23,right-56,-49,right-36,-57,right-17,-80,right+20,-80,right+35,-55,right+61,-47,right+65,-23],black,3,false,brick);
        line([right-28,-57,right-12,-73,right+15,-73,right+28,-57],black,2,false,'#d8ede6');
        for(const dx of [-38,37]){circle(right+dx,-17,13,black);circle(right+dx,-17,6,light)}
      }else rect(right-32,-69,64,64,gold);
      g.restore();
      label(b+' N',47,33,brick);label(c?'9,810 N':'8 N',527,32);
      label(a+' m',143,220,black,18);label(y.short+' m',512,212,black,17);
      label('ARM LENGTHS NOT TO SCALE',300,273,blue,15);
    }
    if(i===7){
      const[r,p]=goal||[a,b];
      const time=t%21;
      const tr=ShowScience.transit(time,a,b);
      rect(0,0,600,146,'#213e45',null);
      for(let j=1;j<55;j++)circle(j*149%590,(j*j*47)%132+6,j%3===1?1.6:.8,light,null);
      circle(300,72,59,'#d68736',null);circle(300,72,55,'#ffd05d',null);
      if(Math.abs(tr.s)<5.2)circle(300+tr.s*55,72,55*a/100,'#1a3038',null);
      label('Day '+time.toFixed(1),21,32,light,16,'left');
      label('Record',12,177,brick,15,'left');label('Yours',12,230,blue,15,'left');
      const key=[r,p,a,b].join('/');
      if(charts.get(canvas)?.key!==key){
        const scale=34/(Math.max(r,a)**2/100);
        const curve=(radius,days,top)=>{
          const path=[];
          for(let n=0;n<=420;n++)path.push(158+n,top+scale*ShowScience.transit(n/20,radius,days).loss);
          return path;
        };
        charts.set(canvas,{key,record:curve(r,p,165),model:curve(a,b,217)});
      }
      const chart=charts.get(canvas);
      line(chart.record,brick,2.6);line(chart.model,blue,2.6);
      line([158+time*20,148,158+time*20,256],black,1.3,true);
      for(let j=0;j<=20;j+=5)label(j+'d',158+j*20,278,black,15);
    }
    if(i===8){
      const H=Math.min(142,y.height*34),w=42,sec=t*.34;
      rect(25,12,550,222,'#f4e2ae');
      circle(485,64,31,light,null);star(106,68,15);star(148,119,6);
      for(let j=0;j<17;j++){
        const h=15+j*j*7%48;rect(26+j*32,233-h,31,h,'#aac3ae',null);
      }
      if(reveal){
        line([57,146,547,146-H/2,547,146+H/2],brick,2,false,'#fff0b2');
        circle(57,146,18,gold);actor(57+b*490/a,159,26);
        actor(467,146+H/2,H,true);
        label('0.5 m',57+b*490/a,208);
      }else{
        actor(276,166,H*.8,true);
        for(const xx of [210,353])tire(xx,181,w,Math.floor(sec*d)*c*TAU/d,false);
        line([210,181,250,128,288,181,210,181,288,181,332,128,353,181],black,5);
      }
      label(reveal?'BEHIND THE SCREEN':d+' fps   /   '+y.height.toFixed(2)+' m',300,271);
    }
    g.restore();
  }
  return {render,thumb,projector};
})();
