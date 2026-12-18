// Companion "life" layer for the ordinary (non-singing) pose. Pure function of time and
// host signals; it only returns offsets, the host applies them before expressions so the
// angry/crying head locks and the head soft-limit still win.
//
//  - blink: random 4-9 s intervals (rarer and slower when drowsy), occasional double blink,
//    never once the eyes have shut for sleep
//  - idle micro actions every ~12-35 s: glance aside, head tilt, sigh, look down
//  - speaking: occasional nods on stressed syllables (rate-limited) and a slow head wander
//  - listening: attentive tilt, eyes on the user, small nods
//  - emotion body language: breathing rate/depth and shoulder tension per emotion
//  - drowsy / asleep when the user is away from the computer (or long without chat)
const clamp01 = x => Math.max(0, Math.min(1, x));
const smooth = x => { x = clamp01(x); return x * x * (3 - 2 * x); };
const bump = (u, rise = .25, fall = .25) => smooth(u / rise) * smooth((1 - u) / fall); // 0 -> 1 -> 0
const ease = (value, target, dt, tau) => value + (target - value) * (1 - Math.exp(-dt / tau));

// Breathing rate/depth, shoulder offset (+ = raised/tense), sob tremor and head offsets.
// Head offsets are ignored by angry/cry (their expressions multiply the head angles by 0).
const PROFILES = {
  neutral: {},
  smile: {rate: 1.05, shoulder: .05}, smile_closed: {rate: 1.1, shoulder: .08}, smirk: {rate: 1.05},
  surprised: {rate: 1.2, gasp: 1},
  shy: {rate: 1.1, shoulder: .25, headX: -3, headY: -2.5, headZ: 3},
  embarrassed: {rate: 1.25, shoulder: .2},
  sad: {rate: .7, depth: .85, shoulder: -.35, headY: -3},
  worry: {rate: 1.15, shoulder: .1, headY: -1},
  thinking: {rate: .9},
  dislike: {shoulder: .1},
  angry: {rate: 1.6, depth: .75, shoulder: .35},
  serious: {rate: .95},
  cry: {rate: 1.35, depth: .9, shoulder: .2, tremor: .12},
};
const BASE = {rate: 1, depth: 1, shoulder: 0, tremor: 0, headX: 0, headY: 0, headZ: 0};

// Idle micro actions: duration (s) and offsets as a function of progress u in [0, 1].
const MICRO = {
  glance: {weight: 3, duration: 2.2, pose: (u, dir) => { const e = bump(u, .2, .3); return {eyeX: .5 * dir * e, eyeY: .05 * e, headX: 6 * dir * e}; }},
  tilt: {weight: 2, duration: 3, pose: (u, dir) => { const e = bump(u, .3, .3); return {headZ: 6 * dir * e, headX: 2 * dir * e}; }},
  sigh: {weight: 2, duration: 3.4, pose: u => {
    const inhale = smooth(u / .4) * (1 - smooth((u - .4) / .25)), exhale = smooth((u - .4) / .2) * smooth((1 - u) / .35);
    return {breath: .35 * inhale - .15 * exhale, shoulder: .55 * inhale - .3 * exhale, headY: -2.5 * exhale, eye: 1 - .2 * exhale};
  }},
  lookDown: {weight: 1.5, duration: 2.4, pose: (u, dir) => { const e = bump(u, .25, .3); return {eyeY: -.45 * e, eyeX: .15 * dir * e, headY: -4 * e}; }},
};

// Also used by the explicit 'sigh' motion.
export const sighPose = u => MICRO.sigh.pose(u);

export function createLifeController({random = Math.random, hour = () => new Date().getHours(), drowsyAfter = null, sleepAfter = null} = {}) {
  let time = 0, breathPhase = 0;
  const profile = {...BASE};
  let gasp = 0, lastEmotion = 'neutral';
  // blink
  let nextBlink = 3 + random() * 3, blinkStart = -1, secondBlink = -1, blinkSlow = 1, lastBlink = -10;
  // sustained lid (drowsy/asleep/nod-off) and its quick drop across the narrow-slit range
  let lid = 1, lidClosed = false;
  // micro actions
  let nextMicro = 12 + random() * 15, micro = null;
  // speech and listening
  let speechNodStart = -10, speechNodAmp = 0, speechNods = 0;
  let fast = 0, slow = 0, talk = 0, listen = 0, nextListenNod = 3, listenNodStart = -10;
  // presence
  let userIdle = null, lastHostActivity = 0, drowsy = 0, asleep = 0, nextNodOff = 15, nodOffStart = -10, mode = 'awake';

  const blinkAt = t => {
    if (lidClosed) return; // asleep: the eyes stay shut
    if (blinkStart < 0 || t - blinkStart > .28 * blinkSlow) { blinkStart = t; blinkSlow = 1 + .8 * drowsy; lastBlink = t; }
  };
  const blinkLid = t => { // 1 open .. 0 closed
    if (blinkStart < 0) return 1;
    // Same linear 0.13 s close / 0.13 s open as the original pet blink: a faster close
    // kicks the eye-jelly physics (ParamEyeBallForm) into an exaggerated squash and rebound.
    const a = (t - blinkStart) / blinkSlow; // sleepy blinks are slower
    if (a < .13) return 1 - a / .13;
    if (a < .26) return (a - .13) / .13;
    return 1;
  };
  const heldIdle=(weight,duration)=>({weight,duration,pose:()=>({})});
  const companionMicro={...MICRO,glance:heldIdle(3,4.3),weight_shift:heldIdle(2.4,9),finger_rub:heldIdle(2.1,2.9)};
  let previousMicro=null;
  const pickMicro = enhanced => {
    const entries = Object.entries(enhanced?companionMicro:MICRO).filter(([name])=>!enhanced||name!==previousMicro), total = entries.reduce((s, [, m]) => s + m.weight, 0);
    let r = random() * total;
    for (const [name, m] of entries) { if ((r -= m.weight) <= 0) return {name, m, start: time, dir: random() < .5 ? -1 : 1}; }
    return {name: entries[0][0], m: entries[0][1], start: time, dir: 1};
  };

  return {
    // Any real interaction: chat, gestures, expression changes, voice, gaze chord.
    poke() { lastHostActivity = time; if (asleep > .5 || drowsy > .5) blinkAt(time); },
    // Seconds since the user's last keyboard/mouse input (host-provided, optional).
    setUserIdle(seconds) { if (Number.isFinite(seconds) && seconds >= 0) { if (userIdle !== null && seconds < userIdle - 1) this.poke(); userIdle = seconds; } },
    update(dt, ctx) {
      time += dt;
      const t = time;
      // --- emotion profile (smoothed) and one-shot reactions
      if (ctx.emotion !== lastEmotion) {
        if ((PROFILES[ctx.emotion] || {}).gasp) gasp = 1;
        if (t - lastBlink > 2) blinkAt(t);
        lastEmotion = ctx.emotion;
      }
      const target = {...BASE, ...(PROFILES[ctx.emotion] || {})};
      for (const k of Object.keys(BASE)) profile[k] = ease(profile[k], target[k], dt, .6);
      gasp = Math.max(0, gasp - dt / 1.2);

      // --- presence: drowsy, asleep (nights fall asleep sooner)
      const night = hour() < 6;
      const away = userIdle ?? (t - lastHostActivity) * .5; // without host presence: half-speed chat inactivity
      const since = Math.min(away, t - lastHostActivity);
      const drowsyLimit = drowsyAfter ?? (night ? 120 : 300), sleepLimit = sleepAfter ?? (night ? 360 : 720);
      const canDoze = ctx.free;
      const wantDrowsy = canDoze && since > drowsyLimit, wantSleep = canDoze && since > sleepLimit;
      drowsy = ease(drowsy, wantDrowsy ? 1 : 0, dt, wantDrowsy ? 6 : .5);
      asleep = ease(asleep, wantSleep ? 1 : 0, dt, wantSleep ? 8 : .6);
      mode = asleep > .5 ? 'asleep' : drowsy > .5 ? 'drowsy' : 'awake';
      let nodOff = 0;
      if (drowsy > .7 && asleep < .3 && !lidClosed) {
        if (t >= nextNodOff && nodOffStart < 0) nodOffStart = t;
        if (nodOffStart >= 0) {
          const a = t - nodOffStart;
          nodOff = a < 1.6 ? smooth(a / 1.6) : Math.max(0, 1 - (a - 1.6) / .25); // slow droop, quick catch
          if (a >= 1.6 && a - dt < 1.6) blinkAt(t);
          if (a > 1.85) { nodOffStart = -1; nextNodOff = t + 12 + random() * 13; }
        }
      } else { nodOffStart = -1; nextNodOff = t + 12 + random() * 13; }

      // --- speaking and listening
      const level = ctx.speaking ? ctx.audioLevel : 0;
      fast = ease(fast, level, dt, .09); slow = ease(slow, level, dt, .8);
      talk = ease(talk, ctx.speaking ? 1 : 0, dt, .3);
      const accent = Math.max(0, fast - slow);
      // A nod only on a clearly stressed syllable, at most every 1.1 s, so the head does
      // not bob along with every syllable.
      if (ctx.speaking && accent > .14 && t - speechNodStart > 1.1) { speechNodStart = t; speechNodAmp = Math.min(1, accent * 3); speechNods++; }
      const speechNod = t - speechNodStart < .4 ? Math.sin(Math.PI * (t - speechNodStart) / .4) * speechNodAmp : 0;
      listen = ease(listen, ctx.listening ? 1 : 0, dt, .4);
      if (!ctx.companionManaged && ctx.listening && t >= nextListenNod) { listenNodStart = t; nextListenNod = t + 2.5 + random() * 2.5; }
      const listenNod = t - listenNodStart < .7 ? Math.sin(Math.PI * (t - listenNodStart) / .7) : 0;

      // --- micro actions only when nothing else is happening
      let pose = {};
      if (micro) {
        const u = (t - micro.start) / micro.m.duration;
        if (u >= 1 || !ctx.free || drowsy > .3) micro = null; else pose = micro.m.pose(u, micro.dir);
      } else if (t >= nextMicro) {
        if (ctx.free && drowsy < .3) { micro = pickMicro(ctx.companionManaged);previousMicro=micro.name; }
        nextMicro = t + 12 + random() * 23;
      }

      // --- blink: random interval, sometimes double; suppressed while asleep
      if (t >= nextBlink) {
        blinkAt(t);
        if (random() < .08 && !lidClosed) secondBlink = t + .32;
        nextBlink = t + (4 + random() * 5) * (1 + .6 * drowsy);
      }
      if (secondBlink > 0 && t >= secondBlink) { blinkAt(t); secondBlink = -1; }
      if (lidClosed) { blinkStart = -1; secondBlink = -1; }
      const awake = 1 - .45 * drowsy - .55 * asleep;
      // Slowly closing eyes would linger as a narrow slit and then swap to the closed line in
      // one frame. Instead, once the lid gets low it drops shut in ~0.15 s (and lifts the same
      // way on waking), so the swap happens inside a deliberate eyelid motion.
      const sustained = Math.max(0, awake * (pose.eye ?? 1) * (1 - nodOff * .9));
      if (lidClosed ? sustained > .36 : sustained < .32) lidClosed = !lidClosed;
      lid = ease(lid, lidClosed ? 0 : sustained, dt, .045); // fully shut: a solid closed line
      const eye = Math.max(0, Math.min(blinkLid(t), 1) * lid);

      // --- breathing (phase integrates the rate, so changes never jump)
      const rate = profile.rate * (1 - .25 * drowsy - .15 * asleep);
      breathPhase += dt * 1.25 * rate;
      const depth = profile.depth * (1 + .2 * asleep);
      const inhale = -Math.cos(breathPhase);
      const sob = profile.tremor * Math.sin(t * 21) * (.6 + .4 * Math.sin(t * 2.3));
      const breath = clamp01(.5 + .5 * depth * inhale + (pose.breath ?? 0) + .4 * gasp);
      const shoulder = Math.max(-1, Math.min(1, .8 * depth * inhale + profile.shoulder + (pose.shoulder ?? 0) + sob + .5 * gasp - .2 * asleep));

      const wander = talk * (1.4 * Math.sin(t * .6) + .8 * Math.sin(t * 1.1 + 1));
      return {
        mode, eye, breath, shoulder, blinking: blinkLid(t) < 1,
        headX: profile.headX + (pose.headX ?? 0) + wander,
        headY: profile.headY + (pose.headY ?? 0) - 3 * talk * speechNod + 3 * gasp + listen * 1.5 - 4 * listenNod * listen
          - 5 * drowsy - 4 * asleep - 9 * nodOff,
        headZ: profile.headZ + (pose.headZ ?? 0) + talk * 1 * Math.sin(t * .5) + 3 * listen + 3 * drowsy + 2 * asleep,
        eyeX: pose.eyeX ?? 0, eyeY: (pose.eyeY ?? 0) - .15 * drowsy,
        brow: .15 * talk * speechNod + .1 * listen,
        status: {mode, drowsy: +drowsy.toFixed(2), asleep: +asleep.toFixed(2), lidClosed, speechNods, micro: micro?.name ?? null,
          microAge: micro?t-micro.start:0, microStart:micro?.start??null,microDir:micro?.dir??0, userIdle, talk: +talk.toFixed(2), listen: +listen.toFixed(2)},
      };
    },
  };
}
