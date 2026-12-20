// Halcyon Reach aircraft renderer: a built-looking chase-view aeroplane with
// spinning propellers, lit cabin windows, nav strobes, gear, flaps and liveries.

export function drawAircraftChase(ctx, cx, cy, scale, aircraft, flight, timeSec) {
  const [body, stripe, accent] = aircraft.livery;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(flight.bank * 0.62);
  ctx.scale(scale, scale);
  // soft shadow / wake glow beneath
  ctx.fillStyle = "rgba(4,18,30,.28)";
  ctx.beginPath(); ctx.ellipse(0, 118, 190, 22, 0, 0, Math.PI * 2); ctx.fill();

  // tail fin + horizontal stabiliser
  ctx.fillStyle = stripe;
  ctx.beginPath(); ctx.moveTo(-14, -58); ctx.lineTo(10, -132); ctx.lineTo(42, -128); ctx.lineTo(30, -52); ctx.closePath(); ctx.fill();
  ctx.fillStyle = accent; ctx.fillRect(6, -126, 30, 13);
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.moveTo(-118, -34); ctx.lineTo(118, -34); ctx.lineTo(88, -12); ctx.lineTo(-88, -12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = stripe; ctx.fillRect(-118, -36, 236, 7);

  // main wing with dihedral, ailerons and flap deflection
  const flapDrop = flight.flaps * 9;
  for (const side of [-1, 1]) {
    const grad = ctx.createLinearGradient(0, -20, side * 270, 34);
    grad.addColorStop(0, body); grad.addColorStop(1, stripe);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(side * 34, -6); ctx.lineTo(side * 272, 30); ctx.lineTo(side * 286, 52);
    ctx.lineTo(side * 120, 40 + flapDrop); ctx.lineTo(side * 40, 30); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(10,28,42,.45)"; ctx.lineWidth = 2; ctx.stroke();
    // wing stripe + registration-ish roundel
    ctx.fillStyle = accent; ctx.fillRect(side > 0 ? 196 : -252, 34, 56, 9);
    ctx.beginPath(); ctx.arc(side * 150, 22, 17, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff"; ctx.fill();
    ctx.beginPath(); ctx.arc(side * 150, 22, 11, 0, Math.PI * 2);
    ctx.fillStyle = stripe; ctx.fill();
    // nav light: red port, green starboard, strobing
    const strobe = Math.sin(timeSec * 7) > 0.72;
    ctx.beginPath(); ctx.arc(side * 284, 48, strobe ? 9 : 6, 0, Math.PI * 2);
    ctx.fillStyle = side < 0 ? "#ff5348" : "#51ff8a"; ctx.fill();
    if (strobe) { ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.beginPath(); ctx.arc(side * 284, 48, 17, 0, Math.PI * 2); ctx.fill(); }
  }

  // fuselage: tapered body, cheatline, lit windows, door outline
  const bodyGrad = ctx.createLinearGradient(-58, 0, 58, 0);
  bodyGrad.addColorStop(0, stripe); bodyGrad.addColorStop(0.28, body);
  bodyGrad.addColorStop(0.62, "#ffffff"); bodyGrad.addColorStop(1, stripe);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-52, 66); ctx.quadraticCurveTo(-60, -30, -30, -72);
  ctx.quadraticCurveTo(0, -92, 30, -72); ctx.quadraticCurveTo(60, -30, 52, 66);
  ctx.quadraticCurveTo(0, 88, -52, 66); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(10,28,42,.4)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = stripe; ctx.fillRect(-54, 34, 108, 13);
  ctx.fillStyle = accent; ctx.fillRect(-54, 47, 108, 5);
  // cabin windows, warm and lit
  for (let i = 0; i < 5; i++) {
    const y = -44 + i * 17;
    for (const side of [-1, 1]) {
      ctx.fillStyle = "#ffd98a";
      roundRect(ctx, side * 40 - 7, y, 14, 10, 4); ctx.fill();
      ctx.strokeStyle = "rgba(10,28,42,.5)"; ctx.lineWidth = 1.2; ctx.stroke();
    }
  }
  // cockpit glass with sky reflection
  const glass = ctx.createLinearGradient(0, -86, 0, -48);
  glass.addColorStop(0, "#bfe8ff"); glass.addColorStop(1, "#1d4a6b");
  ctx.fillStyle = glass;
  ctx.beginPath(); ctx.moveTo(-30, -52); ctx.quadraticCurveTo(0, -90, 30, -52);
  ctx.quadraticCurveTo(0, -40, -30, -52); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -84); ctx.lineTo(0, -48); ctx.stroke();

  // engines + propeller blur discs
  const nacelles = aircraft.engines === 2 ? [-132, 132] : [0];
  for (const nx of nacelles) {
    const ny = aircraft.engines === 2 ? 30 : 74;
    ctx.fillStyle = stripe;
    roundRect(ctx, nx - 25, ny - 20, 50, 52, 16); ctx.fill();
    ctx.fillStyle = "#12242f";
    ctx.beginPath(); ctx.ellipse(nx, ny + 30, 21, 12, 0, 0, Math.PI * 2); ctx.fill();
    if (flight.engineOn) {
      ctx.save(); ctx.translate(nx, ny + 34);
      ctx.fillStyle = "rgba(220,238,250,.2)";
      ctx.beginPath(); ctx.ellipse(0, 0, 62, 15, 0, 0, Math.PI * 2); ctx.fill();
      ctx.rotate(timeSec * 38 % (Math.PI * 2));
      ctx.fillStyle = "rgba(24,38,50,.75)";
      for (let b = 0; b < 3; b++) {
        ctx.rotate(Math.PI * 2 / 3);
        ctx.beginPath(); ctx.ellipse(34, 0, 34, 6.5, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(nx, ny + 34, 8, 0, Math.PI * 2);
    ctx.fillStyle = accent; ctx.fill();
  }

  // landing gear / floats / skis
  if (aircraft.floats) {
    for (const side of [-1, 1]) {
      ctx.strokeStyle = "#33505f"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(side * 30, 62); ctx.lineTo(side * 52, 104); ctx.stroke();
      ctx.fillStyle = stripe; roundRect(ctx, side * 52 - 58, 100, 116, 17, 8); ctx.fill();
      ctx.fillStyle = accent; ctx.fillRect(side * 52 - 58, 100, 116, 5);
    }
  } else if (flight.gearDown) {
    for (const [gx, gy] of [[-46, 104], [46, 104], [0, 92]]) {
      ctx.strokeStyle = "#c8d6e2"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(gx * 0.55, 58); ctx.lineTo(gx, gy - 14); ctx.stroke();
      ctx.fillStyle = "#141c24"; roundRect(ctx, gx - 13, gy - 16, 26, 30, 9); ctx.fill();
      ctx.fillStyle = "#8fa8ba"; ctx.beginPath(); ctx.arc(gx, gy, 6, 0, Math.PI * 2); ctx.fill();
    }
    if (aircraft.ski) {
      ctx.fillStyle = "#eef3f6";
      roundRect(ctx, -86, 118, 72, 8, 4); ctx.fill();
      roundRect(ctx, 14, 118, 72, 8, 4); ctx.fill();
    }
  }
  // beacon + landing light beam
  if (Math.sin(timeSec * 5.2) > 0.4) {
    ctx.beginPath(); ctx.arc(0, -96, 7, 0, Math.PI * 2);
    ctx.fillStyle = "#ff5348"; ctx.fill();
  }
  ctx.fillStyle = "rgba(255,243,207,.16)";
  ctx.beginPath(); ctx.moveTo(-24, 66); ctx.lineTo(24, 66); ctx.lineTo(90, 190); ctx.lineTo(-90, 190); ctx.closePath(); ctx.fill();
  ctx.restore();
}

export function drawAircraftSide(ctx, cx, cy, scale, aircraft, timeSec) {
  const [body, stripe, accent] = aircraft.livery;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(scale, scale);
  ctx.fillStyle = "rgba(4,18,30,.3)";
  ctx.beginPath(); ctx.ellipse(0, 74, 215, 17, 0, 0, Math.PI * 2); ctx.fill();
  // fuselage profile
  const grad = ctx.createLinearGradient(0, -52, 0, 46);
  grad.addColorStop(0, "#ffffff"); grad.addColorStop(0.55, body); grad.addColorStop(1, stripe);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-238, 8); ctx.quadraticCurveTo(-246, -34, -196, -40);
  ctx.lineTo(96, -44); ctx.quadraticCurveTo(196, -40, 238, -8);
  ctx.quadraticCurveTo(248, 16, 196, 30); ctx.lineTo(-150, 38);
  ctx.quadraticCurveTo(-226, 34, -238, 8); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(10,28,42,.45)"; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = stripe; ctx.fillRect(-232, 16, 452, 12);
  ctx.fillStyle = accent; ctx.fillRect(-232, 28, 452, 5);
  // tail + wing
  ctx.fillStyle = stripe;
  ctx.beginPath(); ctx.moveTo(-238, -30); ctx.lineTo(-282, -104); ctx.lineTo(-238, -108); ctx.lineTo(-196, -38); ctx.closePath(); ctx.fill();
  ctx.fillStyle = accent; ctx.fillRect(-276, -104, 38, 14);
  ctx.fillStyle = body;
  ctx.beginPath(); ctx.moveTo(-30, 26); ctx.lineTo(66, 92); ctx.lineTo(112, 92); ctx.lineTo(58, 22); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(10,28,42,.4)"; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-224, 22); ctx.lineTo(-268, 58); ctx.lineTo(-232, 60); ctx.lineTo(-196, 26); ctx.closePath(); ctx.fill();
  // windows + cockpit + door
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = "#ffd98a"; roundRect(ctx, -168 + i * 34, -24, 19, 15, 5); ctx.fill();
    ctx.strokeStyle = "rgba(10,28,42,.5)"; ctx.lineWidth = 1.3; ctx.stroke();
  }
  const glass = ctx.createLinearGradient(0, -44, 0, -12);
  glass.addColorStop(0, "#bfe8ff"); glass.addColorStop(1, "#1d4a6b");
  ctx.fillStyle = glass;
  ctx.beginPath(); ctx.moveTo(150, -38); ctx.quadraticCurveTo(208, -34, 232, -10); ctx.lineTo(168, -10); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(10,28,42,.55)"; roundRect(ctx, 118, -30, 30, 58, 7); ctx.stroke();
  ctx.fillStyle = "#17384e"; ctx.font = "700 21px system-ui, sans-serif"; ctx.textAlign = "left";
  ctx.fillText(aircraft.name.toUpperCase(), -168, 8);
  // prop at nose
  ctx.save(); ctx.translate(246, 2); ctx.rotate(timeSec * 30 % (Math.PI * 2));
  ctx.fillStyle = "rgba(24,38,50,.8)";
  for (let b = 0; b < 3; b++) { ctx.rotate(Math.PI * 2 / 3); ctx.beginPath(); ctx.ellipse(0, -46, 8, 48, 0, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  ctx.beginPath(); ctx.arc(246, 2, 11, 0, Math.PI * 2); ctx.fillStyle = accent; ctx.fill();
  // gear
  for (const gx of [-176, 44, 196]) {
    ctx.strokeStyle = "#c8d6e2"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(gx, 34); ctx.lineTo(gx, 64); ctx.stroke();
    ctx.fillStyle = "#141c24"; ctx.beginPath(); ctx.arc(gx, 70, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#8fa8ba"; ctx.beginPath(); ctx.arc(gx, 70, 6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
