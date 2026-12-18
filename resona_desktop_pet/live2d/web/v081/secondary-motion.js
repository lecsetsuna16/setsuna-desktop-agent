// Secondary motion for small accessories, applied to vertices right after model.update().
//
// amplify: scale the model's own keyform delta for a parameter. The authored per-vertex
//   delta is measured once at the default pose, so shape and pivot stay the original rig's.
//   Only usable where the parts deform coherently (checked: collar up to x6; the bow tears at x8).
// swing:   rotate a group of drawables as one piece about a pivot, more strongly further
//   below it (knot and wings turn a little, the tails most). Every vertex uses the same
//   continuous field, so neighbouring parts cannot separate. The angle comes from a
//   parameter (driven by physics3), so the dynamics stay in the physics file.
export function createSecondaryMotion({model, params, specs}) {
  const reset = () => { for (const p of params) model.setParameterValueByIndex(p.index, p.default); };
  const snapshot = () => {
    model.update();
    return Array.from({length: model.getDrawableCount()}, (_, i) => Float32Array.from(model.getDrawableVertices(i)));
  };
  const drawableIndex = new Map(Array.from({length: model.getDrawableCount()}, (_, i) => [model.getDrawableId(i).getString(), i]));
  reset();
  const base = snapshot();
  const entries = [];
  for (const spec of specs) {
    const p = params.find(x => x.id === spec.id);
    if (!p) continue;
    if (spec.type === 'swing') {
      const members = spec.drawables.map(id => drawableIndex.get(id)).filter(i => i !== undefined);
      if (!members.length) continue;
      const bbox = d => { const v = base[d]; let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
        for (let k = 0; k < v.length; k += 2) { x0 = Math.min(x0, v[k]); x1 = Math.max(x1, v[k]); y0 = Math.min(y0, v[k + 1]); y1 = Math.max(y1, v[k + 1]); }
        return {x0, x1, y0, y1, area: (x1 - x0) * (y1 - y0)}; };
      const boxes = members.map(bbox);
      const pivotDrawable = members[boxes.indexOf(boxes.reduce((a, b) => (b.area < a.area ? b : a)))];
      const pivot = centroid(base[pivotDrawable]);
      const length = pivot[1] - Math.min(...boxes.map(b => b.y0));
      entries.push({...spec, index: p.index, members, pivotDrawable, length});
      continue;
    }
    const measure = value => {
      reset(); model.setParameterValueByIndex(p.index, value);
      const shot = snapshot(), out = [];
      for (let d = 0; d < shot.length; d++) {
        const delta = new Float32Array(shot[d].length);
        let moved = false;
        for (let k = 0; k < delta.length; k++) { delta[k] = shot[d][k] - base[d][k]; if (Math.abs(delta[k]) > 1e-7) moved = true; }
        if (moved) out.push({drawable: d, delta});
      }
      return out;
    };
    entries.push({...spec, type: 'amplify', index: p.index, max: p.max, min: p.min, pos: measure(p.max), neg: measure(p.min)});
  }
  reset(); model.update();

  const amplify = (entry, value, gain) => {
    if (!value || !gain) return;
    const list = value > 0 ? entry.pos : entry.neg;
    const scale = gain * value / (value > 0 ? entry.max : entry.min);
    for (const {drawable, delta} of list) {
      const pos = model.getDrawableVertices(drawable);
      for (let k = 0; k < pos.length; k++) pos[k] += delta[k] * scale;
    }
  };
  const swing = (entry, value) => {
    const theta = value * entry.maxDegrees * Math.PI / 180;
    if (!theta) return;
    const [px, py] = centroid(model.getDrawableVertices(entry.pivotDrawable));
    for (const d of entry.members) {
      const pos = model.getDrawableVertices(d);
      for (let k = 0; k < pos.length; k += 2) {
        const below = Math.max(0, Math.min(1, (py - pos[k + 1]) / entry.length));
        const a = theta * (entry.rigid + (1 - entry.rigid) * below), c = Math.cos(a), s = Math.sin(a);
        const x = pos[k] - px, y = pos[k + 1] - py;
        pos[k] = px + x * c - y * s; pos[k + 1] = py + x * s + y * c;
      }
    }
  };
  return {
    entries,
    // Call right after model.update(). For amplify, the core already applied gain 1.
    apply(override) {
      for (const e of entries) {
        const current = model.getParameterValueByIndex(e.index), o = override?.[e.id];
        const value = o?.value ?? current;
        if (e.type === 'swing') swing(e, value);
        else { amplify(e, value, o?.gain ?? e.gain); amplify(e, current, -1); }
      }
    },
  };
}

function centroid(v) {
  let x = 0, y = 0;
  for (let k = 0; k < v.length; k += 2) { x += v[k]; y += v[k + 1]; }
  return [x / (v.length / 2), y / (v.length / 2)];
}
