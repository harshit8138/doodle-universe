'use strict';

// All checks and pictures read the same model. Distances use the units on the instruments.
const ShowScience=(()=>{
  const names=['eye','cup','wheel','shadow','echo','boat','lever','star','final'];
  const count=5;
  const round=x=>+x.toFixed(4);
  const near=(a,b)=>Math.abs(a-b)<1e-6;
  const clamp=(a,lo,hi)=>Math.min(hi,Math.max(lo,a));
  const wheel=(spin,fps)=>{
    // Six identical spokes. The apparent step is the nearest rotation between exposures.
    const steps=6*spin/fps;
    const ambiguity=near(steps%1,.5);
    return {apparent:ambiguity?null:round((steps-Math.round(steps))*fps/6),ambiguity};
  };
  const delay=(m,temp)=>2000*m/Physics.soundSpeed(temp);
  function cup(depth,eyeX){
    // Cross section in cm. Solve Snell's law from the centre of the coin to the pupil.
    const waterSlope=t=>{const s=t/Math.hypot(1,t)/1.333;return s/Math.sqrt(1-s*s);};
    let low=0,high=2;
    for(let i=0;i<44;i++){
      const t=(low+high)/2;
      if(t*(48-depth)+waterSlope(t)*depth<eyeX)low=t;else high=t;
    }
    const slope=(low+high)/2, bend=waterSlope(slope)*depth;
    const rim=bend+slope*(8-depth), edge=(eyeX-4)/40;
    return {slope,bend,rim,seen:rim<=4+1e-8,threshold:(8*edge-4)/(edge-waterSlope(edge))};
  }
  function readout(i,x){
    const [a,b,c,d]=x;
    switch(i){
      case 0:return {angle:Math.atan(a/b)*180/Math.PI,spot:Math.abs(Math.atan(a/b)*180/Math.PI-15)<=1.25};
      case 1:return cup(a,b);
      case 2:return wheel(a,b);
      case 3:return {height:.5*b/a,mag:b/a};
      case 4:return {ms:delay(a,b),speed:Physics.soundSpeed(b),other:delay(c,b)};
      case 5:{
        const density=c?1.2:1, capacity=a*3*density, mass=40+b*10;
        return {mass,capacity,free:3-mass/(density*a),density,afloat:mass<capacity-1e-6};
      }
      case 6:{
        const load=c?9810:8,short=c?.01:.1,effort=load*short/a;
        return {load,short,effort,ratio:a/short,travel:a/short*(c?.001:.01),torque:a*b-load*short};
      }
      case 7:return {depth:a*a/100,period:b};
      case 8:return {ms:delay(a,20),height:.5*a/b,...wheel(c,d)};
    }
  }
  // Fraction of uniform stellar disk covered, including partial entry and exit.
  function transit(time,radius,period){
    const r=radius/100;
    const s=((time+period*10-1+period/2)%period-period/2)*3;
    const z=Math.abs(s);
    if(z>=1+r)return {s,loss:0};
    if(z<=1-r)return {s,loss:100*r*r};
    const phi=Math.acos(clamp((z*z+r*r-1)/(2*z*r),-1,1)),theta=Math.acos(clamp((z*z+1-r*r)/(2*z),-1,1));
    return {s,loss:100*(r*r*phi+theta-z*Math.sin(theta))/Math.PI};
  }
  // The last control in some experiments switches the physical apparatus.
  const inputs=[
    [['Gap',2,14,.5,'cm'],['Eye distance',15,55,1,'cm'],['Target',0,1,1,['Dot','Broken line']],['Open eye',0,1,1,['Right','Left']]],
    [['Water',0,8,.1,'cm'],['Eye position',24,36,.5,'cm']],
    [['Spin',.25,4,.25,'turns/s'],['Camera',6,30,1,'fps'],['Paint one spoke',0,1,1,['Off','On']]],
    [['Lamp to puppet',.5,3.5,.1,'m'],['Lamp to wall',4,12,1,'m']],
    [['Right wall',2,40,.5,'m'],['Air temperature',-10,40,1,'°C'],['Left wall',2,40,.5,'m']],
    [['Hull base',10,100,5,'cm²'],['10 g blocks',0,30,1,''],['Liquid',0,1,1,['Water','Brine']]],
    [['Effort arm',.1,15,.1,'m'],['Push',1,20,1,'N'],['Load',0,1,1,['Box','Car']]],
    [['Radius',2,18,1,'% of star'],['Orbit',2,10,1,'days']],
    [['Studio depth',4,12,1,'m'],['Lamp to cutout',.5,3.5,.1,'m'],['Real spin',.25,3,.25,'turns/s'],['Camera',12,24,12,'fps']]
  ];
  function valid(i,x){
    return !!inputs[i]&&Array.isArray(x)&&inputs[i].length===x.length&&x.every((v,k)=>{
      const [,min,max,step]=inputs[i][k];
      return Number.isFinite(v)&&v>=min&&v<=max&&near((v-min)/step,Math.round((v-min)/step));
    });
  }
  const base=[
    [8,30,0,0],[0,27],[1.75,12,0],[2,6],[10,20,5],[20,6,0],[.2,2,0],[5,4],[5,2,.5,12]
  ];
  // Every take has a specific testable question. Freeze only the variables that make a fair test.
  function take(i,l,v){
    const k=v, spec=(x,controls,goal,task)=>({x,controls,goal,task});
    switch(i){
      case 0:return [
        spec([8+k*.5,30,0,0],[0,3],0,'Keep one eye on the cross. Can you lose sight of the red dot?|Ek eye se cross dekho. Can you make the red dot disappear?'),
        spec([6+k,50,0,k%2],[1],15,'Move the model eye until the ray hits the blind spot. Watch where it lands.|Model eye ko move karo until the ray hits the blind spot.'),
        spec([5.5,25+3*k,0,0],[0,2,3],15,'Change the dot to a broken line. Put its gap in the blind spot. What might fill the gap?|Broken line select karo. Put its gap in the blind spot. Beech mein kya dikhega?')
      ][l];
      case 1:return [
        spec([0,27+k*.5],[0],0,'Reveal the star on the coin. Find the lowest water level that works, to 0.1 cm.|Coin ka star reveal karo. Find the first working level, to 0.1 cm.'),
        spec([8,26+k*.5],[1],0,'The cup is full. Slide the eye away until the rim hides the star again.|Cup full hai. Move the eye away so the star hides behind the rim.'),
        spec([0,31+k],[0,1],0,'Use at most 2 cm of water. Find an eye position where the star disappears if you drain the cup.|Sirf 2 cm water. Find a view where the star appears wet and hides when dry.')
      ][l];
      case 2:return [
        spec([1.25+.25*k,6+k],[1],0,'The bike rides forward. Make its wheel turn backwards on film using only the camera.|Bike forward ja rahi hai. Change the camera so the wheel looks backwards.'),
        spec([.75,9+3*k],[0],0,'Keep the bike moving. Make every frame show identical spokes.|Bike ko moving rakho. Can all the frames show identical spokes?'),
        spec([1+.25*k,8+2*k],[1,2],0,'Tag one spoke and capture the true forward speed. Make both views agree.|Ek spoke mark karo. Find a frame rate that shows the real forward speed.')
      ].map(s=>({...s,x:[...s.x,0]}))[l];
      case 3:{
        const h=4/(1+.2*k);
        return [
          spec([3,8],[0],h,'A half-metre puppet has to cast a '+h.toFixed(2)+' m shadow. Move just the puppet.|Puppet 0.5 m ka hai. Move it to cast a '+h.toFixed(2)+' m shadow.'),
          spec([1,4],[1],3+.5*k,'Leave the puppet where it is. Move the wall until the shadow is '+(3+.5*k)+' m tall.|Puppet fixed hai. Move the wall for a '+(3+.5*k)+' m shadow.'),
          spec([2+k*.2,5+k],[0,1],2,'Make a 2 m shadow twice with different wall distances. Pin one setup before changing it.|Do different wall distances par 2 m shadow banao. Pin the first setup.')
        ][l];
      }
      case 4:{
        const distance=12+3*k, goal=+delay(distance,20).toFixed(1), gap=+delay(10+2*k,20).toFixed(1);
        return [
          spec([4,20,5],[0],goal,'A clap came back after '+goal+' ms. Put the right wall where it must have been. Use Ping.|Clap '+goal+' ms baad return hui. Right wall place karo and ping.'),
          spec([distance,35,5],[1],+delay(distance,5*k).toFixed(1),'The right wall stayed put. Find the air temperature that gives a '+delay(distance,5*k).toFixed(1)+' ms echo.|Right wall fixed hai. Which temperature gives '+delay(distance,5*k).toFixed(1)+' ms?'),
          spec([14,20,14],[0,2],gap,'Separate two echoes by '+gap+' ms. Either wall can be farther away.|Dono echoes ka gap '+gap+' ms rakho. Either wall can be farther away.')
        ][l];
      }
      case 5:return [
        spec([15,6+2*k,0],[0],0,'Reshape the hull without unloading. Leave at least 0.5 cm of side above water.|Cargo fixed hai. Keep at least 0.5 cm of the hull above water.'),
        spec([35+5*k,1,0],[1,2],0,'Make a load that floats in brine but sinks in fresh water. Test it in brine.|Aisa load banao that floats in brine but sinks in water. Finish in brine.'),
        spec([40+10*k,0,k%2],[1],0,'Find the most blocks this hull can carry without flooding. The rim must stay dry.|Maximum blocks kitne? Keep the rim above water.')
      ][l];
      case 6:return [
        spec([.1,1,0],[0,1],0,'Balance the 8 N box exactly. Your push must be '+(4+k)+' N or less.|8 N box ko balance karo with a push of '+(4+k)+' N or less.'),
        spec([1,8+k,1],[0],0,'A 1,000 kg car. A '+(8+k)+' N push. Find the shortest arm that starts to lift it.|1,000 kg car, '+(8+k)+' N push. Sabse short working arm kya hai?'),
        spec([14,4,1],[0,1],0,'Lift the car 1 mm. Your end can move at most '+(80+5*k)+' cm. Find the smallest whole-newton push.|Car ko 1 mm lift karo. Your end can move '+(80+5*k)+' cm max. Find the smallest push.')
      ][l];
      case 7:{
        const r=8+2*k,p=3+k;
        return [
          spec([r,9],[1],[r,p],'Find the repeating gap between dips in the recorded starlight. Match it with your orbit.|Starlight dips ka gap dekho. Match the orbital period.'),
          spec([3,p],[0],[r,p],'The timing matches. Change the planet until the dip is just as deep.|Timing same hai. Match the depth by changing size.'),
          spec([5,2],[0,1],[13-k,9-k],'An unlabelled star chart. Rebuild both the planet size and its orbit from the trace.|Unknown star chart hai. Recover the planet size and orbit from the trace.')
        ][l];
      }
      case 8:return spec([...base[8]],[0,1,2,3],[8+k,1+k*.1,1.75-.25*(k%3),12],'One tiny actor, one studio. Match the three readings at 12 fps. Capture that frame. Then switch to 24 fps.|12 fps par teeno readings match karo. Capture that frame, then switch to 24 fps.');
    }
  }
  const reachLimit=v=>.80+.05*v;
  function test(i,l,v,x,pin=null){
    const {goal}=take(i,l,v), y=readout(i,x),[a,b,c,d]=x;
    switch(i){
      case 0:return l===0||y.spot&&(l===1||c===1);
      case 1:return [y.seen&&!cup(a-.1,b).seen,!y.seen,y.seen&&a<=2&&!cup(0,b).seen][l];
      case 2:return [y.apparent!==null&&y.apparent<0,y.apparent===0,c===1&&near(y.apparent,a)][l];
      case 3:return near(y.height,goal)&&(l!==2||!!pin&&pin[1]!==b&&near(readout(i,pin).height,2));
      case 4:return +(l===2?Math.abs(y.ms-y.other):y.ms).toFixed(1)===goal;
      case 5:return [y.free>=.5-1e-8,!!c&&y.afloat&&y.mass>=a*3,y.afloat&&y.mass+10>=y.capacity-1e-6][l];
      case 6:return [near(y.torque,0)&&b<=4+v,y.torque>0&&(a-.1)*b<=98.1000001,
        y.torque>0&&y.travel<=reachLimit(v)+1e-6&&10*reachLimit(v)*(b-1)<=98.1+1e-6][l];
      case 7:return a===goal[0]&&b===goal[1];
      case 8:return goal.every((v,j)=>v===pin?.[j]&&(j===3||v===x[j]))&&d===24;
    }
  }
  // A challenge carries apparatus settings only. Compare the observable result, accepting equivalent rigs.
  function signature(i,x){
    const y=readout(i,x);
    switch(i){
      case 0:return [y.angle.toFixed(1)+'°',x[2]?'Broken line':'Dot'];
      case 1:return [y.seen?'Visible':'Hidden','Rim offset '+y.rim.toFixed(2)+' cm'];
      case 2:return [y.ambiguity?'Half step':y.apparent+' turns/s',x[2]?'Tagged':'Plain'];
      case 3:return [y.height.toFixed(2)+' m'];
      case 4:return [y.ms.toFixed(1)+' ms',y.other.toFixed(1)+' ms'];
      case 5:return [y.mass+' g',y.free.toFixed(2)+' cm'];
      case 6:return [x[2]?'Car':'Box',y.torque.toFixed(1)+' N·m',y.ratio.toFixed(1)+'×'];
      case 7:return [y.depth.toFixed(2)+'%',x[1]+' days'];
      case 8:return [y.ms.toFixed(1)+' ms',y.height.toFixed(2)+' m',y.ambiguity?'±30° per frame':y.apparent+' turns/s'];
    }
  }
  function code(i,x){return '1.'+i+'.'+x.map(v=>Math.round(100*v)).join('_');}
  function decode(str){
    if(typeof str!=='string'||str.length>42||!/^1\.[0-7]\.\d{1,5}(_-?\d{1,5}){1,3}$/.test(str))return null;
    const [,index,parts]=str.split('.'),i=Number(index),x=parts.split('_').map(n=>n/100);
    return valid(i,x)&&code(i,x)===str?{i,x}:null;
  }
  const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  function roomCode(i,x){
    if(!valid(i,x))return '';
    let bits=BigInt(i);
    for(let k=0;k<4;k++){
      let n=0;
      if(k<inputs[i].length){const [,min,,,]=inputs[i][k];n=Math.round((x[k]-min)/inputs[i][k][3]);}
      if(n>255)return '';
      bits=(bits<<8n)|BigInt(n);
    }
    let checksum=0;
    for(let b=34;b>=0;b--){const top=(checksum>>7)&1;checksum=((checksum<<1)|Number((bits>>BigInt(b))&1n))&255;if(top)checksum^=7;}
    let packed=(bits<<8n)|BigInt(checksum),out='';
    for(let n=0;n<9;n++){out=alphabet[Number(packed&31n)]+out;packed>>=5n;}
    return 'DU-'+out.slice(0,5)+'-'+out.slice(5);
  }
  function decodeRoomCode(raw){
    if(typeof raw!=='string')return null;
    const code=raw.toUpperCase().replace(/[\s-]/g,'');
    if(!/^DU[A-HJ-NP-Z2-9]{9}$/.test(code))return null;
    const body=code.slice(2),num=body.split('').reduce((n,c)=>n*32n+BigInt(alphabet.indexOf(c)),0n);
    const expected=Number(num&255n),bits=num>>8n;let check=0;
    for(let b=34;b>=0;b--){const top=(check>>7)&1;check=((check<<1)|Number((bits>>BigInt(b))&1n))&255;if(top)check^=7;}
    if(check!==expected)return null;
    const i=Number(bits>>32n);if(i>7)return null;
    let rest=bits&0xffffffffn,x=[];
    for(let k=0;k<4;k++){const n=Number((rest>>BigInt((3-k)*8))&255n);
      if(k<inputs[i].length){const [,min,max,step]=inputs[i][k];if(n>Math.round((max-min)/step))return null;x[k]=+(min+n*step).toFixed(3);}
      else if(n!==0)return null;
    }
    return valid(i,x)?{i,x}:null;
  }
  return {names,count,inputs,base,readout,transit,cup,wheel,delay,take,test,signature,valid,code,decode,roomCode,decodeRoomCode,near};
})();
