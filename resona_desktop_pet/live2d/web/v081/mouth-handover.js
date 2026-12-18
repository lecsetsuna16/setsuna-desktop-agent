// Mouth-only draw handover for expressions with their own authored speech mouth. Facial expression weights
// continue to use the existing j6e controller and transition patch.
export function createMouthHandover(model) {
  const enabled = Array.from({length: model.getParameterCount()}, (_, index) =>
    model.getParameterId(index).getString()).includes('ParamMouthOwn');
  const groups = new Map();
  if (enabled) for (let index = 0; index < model.getDrawableCount(); index++) {
    const id = model.getDrawableId(index).getString();
    const match = /^ArtMesh_(.+)_(cavity|tongue|teeth|upperLip|lowerLip|mouth|lip)$/.exec(id);
    const group = id === 'ArtMesh_mouth' ? 'neutral' : match?.[1];
    if (!group) continue;
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(index);
  }
  let remaining = 0, current = 'neutral', selected = null, saved = [];
  const hasP1=groups.has('surprised') && Array.from({length:model.getParameterCount()},(_,i)=>model.getParameterId(i).getString()).includes('ParamSpeechEngage');
  const own = name => name === 'angry' || name === 'laugh' || (hasP1 && (name==='surprised' || name==='cry'));
  function restore() {
    const draw = model._model.drawables;
    for (const [index, opacity, flags] of saved) {
      draw.opacities[index] = opacity;
      draw.dynamicFlags[index] = flags;
    }
    saved = [];
  }
  function request(previous, name) {
    current = name;
    if (own(previous) || own(name)) remaining = .65;
  }
  function apply(dt, singing) {
    const active = enabled && !singing && (own(current) || remaining > 0);
    remaining = Math.max(0, remaining - dt);
    model.__mouthMaterialHandoff = {active, selected: null};
    if (!active) return;
    const draw = model._model.drawables;
    let winner = null, weight = 0;
    for (const [name, indices] of groups) {
      let value = 0;
      for (const index of indices)
        if (draw.dynamicFlags[index] & 1) value = Math.max(value, draw.opacities[index]);
      if (value > weight + 1e-6 || Math.abs(value - weight) <= 1e-6 && name === selected) {
        winner = name;
        weight = value;
      }
    }
    if (!winner || weight < 1e-6) return;
    selected = winner;
    for (const [name, indices] of groups) for (const index of indices) {
      saved.push([index, draw.opacities[index], draw.dynamicFlags[index]]);
      if (name === winner) {
        draw.opacities[index] = Math.min(1, draw.opacities[index] / weight);
        if (draw.opacities[index] > 1e-6) draw.dynamicFlags[index] |= 1 | 2;
      } else {
        draw.opacities[index] = 0;
        draw.dynamicFlags[index] &= ~1;
      }
    }
    model.__mouthMaterialHandoff = {active: true, selected};
  }
  return {request, restore, apply};
}
