// Between roughly EyeOpen 0.12 and 0.28 the model cross-fades the open-eye drawings (iris,
// eye white, lashes) with the closed-eye line, so both show half transparent: a grey "ghost"
// iris (evidence/eye_open_sweep.png). Instead of skipping eye values (which pops), keep the
// eye value continuous and swap those drawables cleanly at the midpoint of their fade.
//
// The fading drawables are found once at load by sweeping each eye parameter at the default
// pose. At runtime, only a drawable that is currently part-way through its fade (and only while
// the eye openness is inside the ghost range) is changed, to its fully shown or hidden opacity, so drawables that are hidden for other reasons
// (expression materials, angry/crying eye families) stay untouched.
export function createEyeSwap({model, params, eyes = ['ParamEyeLOpen', 'ParamEyeROpen']}) {
  const reset = () => { for (const p of params) model.setParameterValueByIndex(p.index, p.default); };
  const count = model.getDrawableCount(), entries = new Map();
  for (const id of eyes) {
    const p = params.find(x => x.id === id);
    if (!p) continue;
    const lo = new Float32Array(count).fill(Infinity), hi = new Float32Array(count).fill(-Infinity);
    for (let v = 0; v <= 1.0001; v += .02) {
      reset(); model.setParameterValueByIndex(p.index, v); model.update();
      for (let d = 0; d < count; d++) { const o = model.getDrawableOpacity(d); if (o < lo[d]) lo[d] = o; if (o > hi[d]) hi[d] = o; }
    }
    for (let d = 0; d < count; d++) if (hi[d] - lo[d] > .05) entries.set(d, {drawable: d, min: lo[d], max: hi[d]});
  }
  reset(); model.update();
  const list = [...entries.values()];
  const eyeIndex = eyes.map(id => params.find(x => x.id === id)?.index).filter(i => i !== undefined);
  return {
    drawables: list.map(e => model.getDrawableId(e.drawable).getString()),
    // Call right after model.update(). Only inside the ghost range of eye openness; below it
    // the closed line keeps the model's own fade. Hysteresis stops a drawable whose opacity
    // sits near the midpoint from flipping every frame (flicker).
    apply() {
      const open = Math.min(...eyeIndex.map(i => model.getParameterValueByIndex(i)));
      const ops = model._model.drawables.opacities;
      const active = open > .08 && open < .32;
      for (const e of list) {
        const o = ops[e.drawable], u = (o - e.min) / (e.max - e.min);
        if (!active || u <= .01 || u >= .99) { e.shown = u >= .5; continue; }
        if (e.shown === undefined) e.shown = u >= .5;
        else if (e.shown && u < .4) e.shown = false;
        else if (!e.shown && u > .6) e.shown = true;
        ops[e.drawable] = e.shown ? e.max : e.min;
      }
    },
  };
}
