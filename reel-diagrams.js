'use strict';

const ReelDiagrams = (() => {
  const W = 620, H = 300, TAU = Math.PI * 2;
  const {radians} = ReelExperiments;
  const ink = '#253f42', teal = '#1d7773', red = '#a83f2c', gold = '#d79c37', grid = '#b4beb1', pale = '#fffaf0';
  const clip = (n, a, b) => Math.min(b, Math.max(a, n));

  function tools(ctx) {
    function line(points, colour = ink, width = 2, dash = []) {
      if (!points.length) return;
      ctx.beginPath();
      ctx.strokeStyle = colour;
      ctx.lineWidth = width;
      ctx.setLineDash(dash);
      points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.stroke();
      ctx.setLineDash([]);
    }
    function dot(x, y, radius, colour, border = ink) {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, TAU);
      ctx.fillStyle = colour;
      ctx.fill();
      if (border) {
        ctx.lineWidth = 2;
        ctx.strokeStyle = border;
        ctx.stroke();
      }
    }
    function rect(x, y, w, h, colour, border) {
      ctx.fillStyle = colour;
      ctx.fillRect(x, y, w, h);
      if (border) {
        ctx.strokeStyle = border;
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, w, h);
      }
    }
    function label(text, x, y, colour = ink, align = 'left') {
      ctx.font = 'bold 19px system-ui, sans-serif';
      ctx.fillStyle = colour;
      ctx.textAlign = align;
      ctx.fillText(Language.t(String(text)), x, y);
    }
    function arrow(x, y, ex, ey, colour = ink) {
      const a = Math.atan2(ey - y, ex - x);
      line([[x, y], [ex, ey]], colour, 3);
      if (Math.hypot(ex - x, ey - y) < 4) return;
      line([[ex - 12 * Math.cos(a - .44), ey - 12 * Math.sin(a - .44)], [ex, ey], [ex - 12 * Math.cos(a + .44), ey - 12 * Math.sin(a + .44)]], colour, 3);
    }
    function curve(fn, colour, width, dash) {
      line(Array.from({length: 201}, (_, i) => fn(i / 200)), colour, width, dash);
    }
    return {line, dot, rect, label, arrow, curve};
  }

  function colour(channels) {
    return 'rgb(' + channels.map((c, i) => c ? [238, 214, 243][i] : 17).join(',') + ')';
  }

  const animated = new Set(['clocks','collision','roll','quiet','beats','string','orbit','gas']);
  const draw = {
    mirror({line, dot, label, arrow}, [beam, tilt], r) {
      const x = 392, y = 148, stop = 158;
      const project = angle => y + Math.tan(radians(angle)) * (x - stop);
      line([[stop, y], [x + 80, y]], grid, 2, [5, 6]);
      for (const angle of [-30, 0, 30]) {
        const mark = project(angle);
        line([[stop - 9, mark], [stop + 8, mark]], angle === 30 ? red : grid, 3);
        label((angle > 0 ? '+' : '') + angle + '°', stop - 16, mark + 6, angle === 30 ? red : ink, 'right');
      }
      const a = radians(tilt);
      line([[x + 100 * Math.sin(a), y + 100 * Math.cos(a)], [x - 100 * Math.sin(a), y - 100 * Math.cos(a)]], ink, 8);
      const incoming = clip(project(beam), 9, 291);
      const reflected = clip(project(r.angle), 9, 291);
      const edge = (angle, height) => Math.abs(Math.tan(radians(angle))) > .001 ? x - (height - y) / Math.tan(radians(angle)) : stop;
      arrow(Math.max(stop, edge(beam, incoming)), incoming, x, y, gold);
      arrow(x, y, Math.max(stop, edge(r.angle, reflected)), reflected, teal);
      dot(x, y, 5, pale);
      label('Mirror', 470, 45);
    },
    fiber({line, label, rect, arrow}, _, r) {
      rect(0, 150, W, 150, '#dbe8df');
      line([[0,150],[W,150]], ink, 3);
      line([[310, 18],[310, 282]], grid, 2, [5, 6]);
      const a = radians(r.angle);
      arrow(310 - Math.sin(a) * 132, 150 + Math.cos(a) * 132, 310, 150, gold);
      if (r.trapped) arrow(310, 150, 310 + Math.sin(a) * 132, 150 + Math.cos(a) * 132, teal);
      else arrow(310, 150, 310 + Math.sin(r.exit) * 132, 150 - Math.cos(r.exit) * 132, teal);
      label('Outside', 30, 42);
      label('Glass  n = 1.50', 30, 280);
      label('Normal', 322, 34);
    },
    filters({line, dot, rect, label}, _, r) {
      line([[24,150],[580,150]], grid, 2, [4, 6]);
      const planes = [[111, 0, 1], [300, r.angle, r.mid], [488, 90, r.light / 100]];
      planes.forEach(([x, angle, brightness], i) => {
        if (i === 1 && !r.inserted) {
          label('Slot empty', x, 252, ink, 'center');
          return;
        }
        dot(x, 150, 49, '#d5e5da');
        const a = radians(angle);
        line([[x - 39 * Math.sin(a), 150 + 39 * Math.cos(a)], [x + 39 * Math.sin(a), 150 - 39 * Math.cos(a)]], teal, 5);
        label(angle + '° axis', x, 252, ink, 'center');
        const end = i === 2 ? 584 : planes[i + 1][0] - 54;
        rect(x + 54, 146, Math.max(0, end - x - 54), 8, 'rgba(215,133,24,' + brightness + ')');
      });
      label('Light travels from left to right', 30, 47);
    },
    shadows({rect, line, label}, _, r) {
      rect(42, 50, 536, 163, colour(r.lamps), ink);
      const names = ['Left', 'Centre', 'Right'];
      r.patches.forEach((channels, i) => {
        const x = 85 + i * 168;
        rect(x, 76, 115, 111, colour(channels));
        line([[x, 225],[x+115,225]], grid);
        label(names[i], x + 57, 254, ink, 'center');
      });
    },
    lift({rect, line, arrow, dot, label}, _, r) {
      rect(185, 36, 253, 229, '#e3eae1', ink);
      line([[209, 234],[419,234]], ink, 5);
      dot(291, 117, 34, '#f3ce73');
      dot(303, 112, 4, ink, null);
      rect(267, 150, 48, 59, '#f3ce73', ink);
      rect(241, 208, 105, 25, '#eee0bd', ink);
      arrow(380, 185, 380, 185 - r.weight / 15, teal);
      arrow(243, 110, 243, 110 + r.mass * 9.8 / 11, red);
      if (r.acceleration) arrow(489, 147, 489, 147 - 8 * r.acceleration, ink);
      label('Gravity', 106, 107, red);
      label('Floor push', 367, 280, teal);
      label('Lift', 469, 48);
    },
    clocks({line, dot, label}, _, r, t) {
      for (const [x, length, mass, period, name] of [[166,.25,.3,r.reference,'Reference'],[450,r.length,r.mass,r.period,'Adjustable']]) {
        const rope = 30 + 72 * length;
        const theta = .2094 * Math.cos(TAU * t * 4 / period);
        const bx = x + rope * Math.sin(theta), by = 62 + rope * Math.cos(theta);
        line([[x - 47,61],[x + 47,61]], ink, 5);
        line([[x,62],[bx,by]], teal, 3);
        dot(bx, by, 10 + 12 * mass, gold);
        label(name, x, 278, ink, 'center');
      }
    },
    collision({line, rect, dot, label, arrow}, _, r, t) {
      const after = Math.max(0, t - .32);
      const a = t < .32 ? 148 + 430 * t : 285 + 85 * r.a * after;
      const b = 342 + 85 * r.b * after;
      line([[38,196],[582,196]], ink, 4);
      for (const [x, colour, speed] of [[a, gold, t < .32 ? 4 : r.a],[b, teal, t < .32 ? 0 : r.b]]) {
        rect(x - 27, 130, 54, 50, colour, ink);
        dot(x - 16, 184, 8, pale);
        dot(x + 16, 184, 8, pale);
        arrow(x, 109, x + 20 * speed, 109, colour);
      }
      label('2 kg in', 36, 248);
      label('Waiting: ' + r.mass + ' kg', 584, 248, ink, 'right');
    },
    roll({line, dot, label}, _, r, t) {
      const drop = 40 + r.slope * 2.6;
      const end = 70 + r.length * 122;
      const elapsed = t * Math.max(r.ring, r.disk);
      [r.disk, r.ring].forEach((time, i) => {
        const y = 69 + i * 89;
        const m = Math.min(1, (elapsed / time) ** 2);
        line([[70,y],[end,y+drop/2],[end + 25,y+drop/2]], grid, 4);
        dot(70 + (end - 70) * m, y + drop / 2 * m - 15, 13, i ? pale : gold, i ? teal : red);
        label(i ? 'Ring' : 'Disk', 29, y + 46, i ? teal : red);
      });
    },
    quiet({curve, line, label}, _, r, t) {
      const phase = TAU * r.distance / r.wavelength;
      const a = f => Math.sin(TAU * (f - t)), b = f => Math.sin(TAU * (f - t) - phase);
      [[a, 78, red, 'A'],[b, 150, teal, 'B'],[f => (a(f) + b(f)) / 2, 222, ink, 'A + B']].forEach(([fn, y, colour, name]) => {
        line([[104,y],[581,y]], grid, 1);
        curve(f => [104 + 477 * f, y - 29 * fn(f)], colour, 3);
        label(name, 29, y + 6, colour);
      });
    },
    beats({curve, line, label}, _, r, t) {
      const envelope = f => Math.abs(Math.cos(Math.PI * r.beats * f));
      for (const s of [-1,1]) curve(f => [44 + 532 * f, 149 + s * 84 * envelope(f)], red, 2, [4,4]);
      curve(f => [44 + 532 * f, 149 - 83 * envelope(f) * Math.sin(TAU * (34 * f + t))], teal, 2);
      line([[44,241],[576,241]], grid, 2);
      label('0 s', 44, 272);
      label('1 s', 576, 272, ink, 'right');
    },
    string({curve, rect, line, label}, _, r, t) {
      const end = 100 + 455 * r.length / 1.2;
      rect(78, 110, 22, 80, ink);
      rect(end, 110, 22, 80, ink);
      line([[100,150],[end,150]], grid, 2, [5,6]);
      curve(f => [100 + (end - 100) * f, 150 + 46 * Math.sin(Math.PI * f) * Math.cos(TAU * t * r.ratio)], red, 4);
      line([[100,221],[end,221]], teal, 2);
      label(r.length + ' m between clamps', 99, 257);
    },
    slits({rect, line, label, dot}, _, r) {
      dot(51, 154, 12, gold);
      const gap = 19 + r.gap * 78;
      for (let y = 36; y < 264; y += 2) {
        if (Math.abs(Math.abs(y - 150) - gap / 2) > 4) rect(175, y, 12, 2, ink);
        const band = (y - 150) / 4;
        const amount = Math.cos(Math.PI * band / r.spacing) ** 2;
        rect(443, y, 78, 2, 'rgba(18,42,42,' + (1 - amount * .98) + ')');
      }
      line([[69,154],[175,150-gap/2],[443,150]], red, 2, [4,5]);
      line([[69,154],[175,150+gap/2],[443,150]], teal, 2, [4,5]);
      label('Two slits', 138, 286);
      label('Screen', 447, 286);
    },
    eclipse({line, dot, label}, _, r) {
      line([[82,150],[538,150]], grid, 2, [6,6]);
      line([[310,44],[310,252]], grid, 2, [6,6]);
      dot(310, 150, 22, '#efbe57', red);
      dot(310 + r.phase * 17, 150 - r.height * 19, 20, '#314b50', ink);
      label('Sun centre', 68, 49, red);
      label('Moon position', 548, 49, ink, 'right');
      label('Sideways and vertical miss shown at different scales', 310, 277, ink, 'center');
    },
    orbit({line, dot, label}, _, r, t) {
      const scale = 31, cx = 262, cy = 150;
      dot(cx, cy, scale, '#d7ad63');
      const points = [];
      for (let i = 0; i <= 220; i++) {
        const theta = TAU * i / 220;
        const divisor = 1 + (r.speed ** 2 - 1) * Math.cos(theta);
        if (divisor <= 0) break;
        const radius = r.radius * r.speed ** 2 / divisor;
        if (radius < 1) break;
        const x = cx + radius * scale * Math.cos(theta), y = cy - radius * scale * Math.sin(theta);
        if (x < 5 || x > W - 5 || y < 5 || y > H - 5) break;
        points.push([x,y]);
      }
      line(points, teal, 3);
      dot(...points[0], 5, pale);
      dot(...points[Math.floor(t * (points.length - 1))], 8, red);
      label(r.outcome, 575, 265, ink, 'right');
    },
    tides({line, dot, curve, label, arrow}, _, r) {
      const cx = 270, cy = 150;
      curve(f => {
        const a = f * TAU;
        const reach = 63 + 12 * r.amplitude * Math.cos(2 * (a - r.axis));
        return [cx + reach * Math.cos(a), cy - reach * Math.sin(a)];
      }, teal, 4);
      dot(cx, cy, 48, '#dce9de');
      const moonX = cx + r.distance * 1.85;
      dot(moonX, cy, 14, '#e0d7c0');
      label('Moon', moonX, 197, ink, 'center');
      arrow(cx + 78 * Math.cos(radians(r.angle)), cy - 78 * Math.sin(radians(r.angle)),
        cx + 123 * Math.cos(radians(r.angle)), cy - 123 * Math.sin(radians(r.angle)), gold);
      label('Direction to Sun', 47, 37);
      label('Exaggerated tide shape', 44, 275, teal);
      line([[64,140],[64,179]], grid, 2);
    },
    touch({rect, line, arrow, label}, _, r) {
      rect(100, 72, 420, 74, '#f1c67b', ink);
      rect(100, 147, 420, 72, ['#c9a272','#c7e1db','#c6d0d2'][r.material], ink);
      const pull = (33 - r.contact) * 5;
      [198, 246, 294, 342, 390, 438].forEach(x => arrow(x, 146, x, 146 + pull, red));
      line([[58,146],[550,146]], ink, 2, [3,6]);
      label('Hand: 33 °C', 120, 112);
      label('Same thermometer: ' + r.room + ' °C', 117, 254);
    },
    gas({rect, dot, label, arrow}, _, r, t) {
      const width = 380 * r.volume / 100;
      rect(59, 63, width, 162, '#e2eadd', ink);
      rect(59 + width, 62, 19, 164, '#b2c4bc', ink);
      const bounce = n => Math.abs((n % 2 + 2) % 2 - 1);
      for (let i = 1; i <= 19; i++) {
        const rate = Math.sqrt(r.temperature / 300);
        const x = 68 + (width - 18) * bounce(i * .618 + t * 3.1 * rate * (1 + i % 3 / 5));
        const y = 75 + 137 * bounce(i * .82 - t * 2.7 * rate * (1 + i % 4 / 6));
        dot(x, y, 4, i % 3 ? teal : red, null);
      }
      arrow(523, 143, 86 + width, 143, red);
      label('Piston', 523, 116, red, 'right');
      label('Same number of particles', 59, 266);
    },
    dye({curve, line, label}, _, r) {
      line([[44,207],[575,207]], grid, 2);
      const sigma = r.spread;
      curve(f => {
        const x = f * 40 - 20, n = x / sigma;
        return [44 + 531 * f, 207 - 250 * Math.exp(-n*n/2) / sigma];
      }, teal, 3);
      for (const sign of [-1,1]) {
        const x = 309.5 + 531 * sign * sigma / 40;
        line([[x, 98],[x,207]], red, 2, [4,5]);
      }
      label('Typical spread from centre', 309, 91, red, 'center');
      label('−20 mm', 44, 257);
      label('+20 mm', 575, 257, ink, 'right');
    },
    circuit({line, rect, dot, label, arrow}, _, r) {
      line([[91,149],[91,63],[530,63],[530,230],[91,230],[91,169]], ink, 3);
      line([[73,149],[109,149]], red, 3);
      line([[79,169],[103,169]], red, 3);
      rect(249, 35, 122, 56, '#e4e9dc', ink);
      label('Sealed box', 310, 71, ink, 'center');
      dot(432, 230, 28, pale);
      label('A', 432, 237, teal, 'center');
      arrow(242, 230, 285 + 22 * r.current, 230, teal);
      label(r.voltage + ' V', 116, 166, red);
    }
  };

  function paint(canvas, tape, values, reading, time) {
    const scale = Math.min(2, Math.max(1, window.devicePixelRatio || 1));
    if (canvas.width !== W * scale || canvas.height !== H * scale) {
      canvas.width = W * scale;
      canvas.height = H * scale;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
    ctx.clearRect(0, 0, W, H);
    draw[tape.id](tools(ctx), values, reading, time);
  }
  return {paint, animated};
})();
