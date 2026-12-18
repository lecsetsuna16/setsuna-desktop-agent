// The neutral reference keeps a silent hug still. When enabled, the spoken hug
// inherits a small, delayed part of the actual shoulder motion in model space.
export function createHugHandHold(model, spec, readArm, writeArm) {
  if (!spec) return null;
  const previous = readArm();
  const layers = [];
  const ease = x => { const u = Math.max(0, Math.min(1, x)); return u*u*(3-2*u); };
  try {
    writeArm(spec.holdArm);
    model.update();
    for (let i = 0; i < model.getDrawableCount(); i++) {
      if (!spec.drawables.includes(model.getDrawableId(i).getString())) continue;
      const rest = model.getDrawableVertices(i).slice();
      const uv = model.getDrawableVertexUvs(i);
      const ys = uv.filter((_, k) => k % 2 === 1);
      const lo = Math.min(...ys), hi = Math.max(...ys);
      if (!(hi > lo)) continue;
      // Determine which atlas end is the shoulder using the neutral model pose.
      let top = 0, bottom = 0, nt = 0, nb = 0;
      for (let j = 0; j < ys.length; j++) {
        const u = (ys[j]-lo)/(hi-lo);
        if (u < .15) { top += rest[j*2+1]; nt++; }
        if (u > .85) { bottom += rest[j*2+1]; nb++; }
      }
      const topAtLo = top/nt > bottom/nb;
      const weight = ys.map(y => ease(((topAtLo ? y-lo : hi-y)/(hi-lo)-.06)/.39));
      const root = [];
      for (let j=0; j<weight.length; j++) if (weight[j]===0) root.push(2*j);
      const pivot = center(rest, root);
      layers.push({i, rest, weight, root, pivot});
    }
  } finally {
    writeArm(previous);
    model.update();
  }
  const follow = spec.speechFollow;
  const span = layers.length===2 ? Math.hypot(layers[1].pivot.x-layers[0].pivot.x,
                                              layers[1].pivot.y-layers[0].pivot.y) : 0;
  const reach=(follow?.maxShiftShoulderRatio || 0)*span;
  const angle=(follow?.maxRotationDegrees || 0)*Math.PI/180;
  const enabled=span>0 && follow?.lagSeconds>0 && (reach>0 || angle>0);
  let gate=0, linger=0, shiftX=0, shiftY=0, tilt=0;
  return (arm, dt, level) => {
    const blend = ease((arm-spec.blendStartArm)/(spec.holdArm-spec.blendStartArm));
    if (!blend) { gate=linger=shiftX=shiftY=tilt=0; return; }
    if (enabled) {
      // Bridge syllable gaps, but let real silence (even in a playing file) settle.
      if (level>.035 && blend>.995) {
        linger=.14;
        gate=Math.min(1,gate+dt/.26);
      } else {
        gate=Math.max(0,gate-Math.max(0,dt-linger)/.46);
        linger=Math.max(0,linger-dt);
      }
      if (gate>0) {
        const [a,b]=layers;
        const p=center(model.getDrawableVertices(a.i),a.root);
        const q=center(model.getDrawableVertices(b.i),b.root);
        const dx=(p.x-a.pivot.x+q.x-b.pivot.x)*.5,dy=(p.y-a.pivot.y+q.y-b.pivot.y)*.5;
        const sx=b.pivot.x-a.pivot.x,sy=b.pivot.y-a.pivot.y,ux=q.x-p.x,uy=q.y-p.y;
        const roll=Math.atan2(sx*uy-sy*ux,sx*ux+sy*uy);
        const lag=-Math.expm1(-dt/follow.lagSeconds);
        const targetX=reach>0?reach*Math.tanh(dx/reach):0;
        const targetY=reach>0?reach*Math.tanh(dy/reach):0;
        const targetTilt=angle>0?angle*Math.tanh((roll+.45*dx/span)/angle):0;
        shiftX+=(targetX-shiftX)*lag;
        shiftY+=(targetY-shiftY)*lag;
        tilt+=(targetTilt-tilt)*lag;
      } else { shiftX=shiftY=tilt=0; }
    }
    // v100-b: scale the filtered rigid displacement, retaining the speech gate and settling time.
    const amount=5*ease(gate);
    const sin=Math.sin(amount*tilt),cosDelta=Math.cos(amount*tilt)-1;
    for (const {i, rest, weight, pivot} of layers) {
      const vertices = model.getDrawableVertices(i);
      for (let j=0; j<weight.length; j++) {
        const k=j*2, a=blend*weight[j];
        if (a===0) continue; // The untampered shoulder also measures the next frame's drive.
        const x=rest[k]-pivot.x,y=rest[k+1]-pivot.y;
        const tx=rest[k]+amount*shiftX+cosDelta*x-sin*y;
        const ty=rest[k+1]+amount*shiftY+sin*x+cosDelta*y;
        vertices[k]=a===1?tx:vertices[k]+a*(tx-vertices[k]);
        vertices[k+1]=a===1?ty:vertices[k+1]+a*(ty-vertices[k+1]);
      }
    }
  };
}

function center(vertices, indices) {
  let x=0,y=0;
  for (const k of indices) {x+=vertices[k];y+=vertices[k+1];}
  return {x:x/indices.length,y:y/indices.length};
}
