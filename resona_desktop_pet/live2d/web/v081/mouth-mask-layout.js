// Keep existing eye-mask sampling exact when expression-specific apertures are present.
// The supported Cubism renderer allocates a second mask buffer for these mouths.
export function mouthMaskBufferCount(model) {
  const ids = new Set(Array.from({length: model.getDrawableCount()}, (_, i) =>
    model.getDrawableId(i).getString()));
  return ids.has('ArtMesh_angry_innerMask') && ids.has('ArtMesh_laugh_innerMask') ? 2 : 1;
}

export function preserveMouthMaskLayout(renderer, model) {
  if (mouthMaskBufferCount(model) === 1) return false;
  const manager = renderer._drawableClippingManager;
  const contexts = manager?._clippingContextListForMask;
  if (!Array.isArray(contexts) || manager.getRenderTextureCount() !== 2)
    throw Error('Unexpected v007 mouth clipping layout');
  const names = Array.from({length: model.getDrawableCount()}, (_, i) =>
    model.getDrawableId(i).getString());
  const ids = new Set(['angry','laugh','surprised','cry'].map(name=>'ArtMesh_'+name+'_innerMask').filter(id=>names.includes(id)));
  const mouth = contexts.filter(context => {
    const mask = Array.from(context._clippingIdList || []);
    return mask.length === 1 && ids.has(names[mask[0]]);
  });
  if (mouth.length !== ids.size || ids.size>4) throw Error('Mouth clipping context count does not match the model');
  const legacy = contexts.filter(context => !mouth.includes(context));
  const original = manager.setupLayoutBounds;
  manager.setupLayoutBounds = function () {
    // Buffer zero retains the original one-buffer layout. Restore the manager
    // even if an incompatible future SDK rejects the request.
    const count = this._renderTextureCount;
    this._clippingContextListForMask = legacy;
    this._renderTextureCount = 1;
    try {
      original.call(this, legacy.filter(context => context._isUsing).length);
    } finally {
      this._clippingContextListForMask = contexts;
      this._renderTextureCount = count;
    }
    // Stable RG channels for angry/laugh and BA for surprised/cry in buffer one provide a full-resolution aperture
    // for each expression. No channel or tile of an existing eye is moved.
    mouth.forEach(context => {
      const channel=['ArtMesh_angry_innerMask','ArtMesh_laugh_innerMask','ArtMesh_surprised_innerMask','ArtMesh_cry_innerMask'].indexOf(names[context._clippingIdList[0]]);
      context._layoutChannelIndex = channel;
      context._bufferIndex = 1;
      Object.assign(context._layoutBounds, {x: 0, y: 0, width: 1, height: 1});
    });
  };
  return true;
}
