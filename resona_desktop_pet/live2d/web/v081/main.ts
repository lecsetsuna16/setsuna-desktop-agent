import {CubismFramework} from '@framework/live2dcubismframework';
import {CubismUserModel} from '@framework/model/cubismusermodel';
import {CubismMatrix44} from '@framework/math/cubismmatrix44';
import {CubismMotion} from '@framework/motion/cubismmotion';
import {CubismMotionManager} from '@framework/motion/cubismmotionmanager';
import {CubismExpressionMotion} from '@framework/motion/cubismexpressionmotion';
import {CubismExpressionMotionManager} from '@framework/motion/cubismexpressionmotionmanager';
import {createEmotionController} from './emotion-controller.js';
import {createThoughtController} from './thought-controller.js';
import {createFrameDriver} from './frame-driver.js';
import {createFrameLimiter} from './frame-limiter.js';
import {createSingingController} from './singing-controller.js';
import {createSecondaryMotion} from './secondary-motion.js';
import {createLifeController, sighPose} from './life-controller.js';
import {createCompanionController,createFabricFollow,companionMotions} from './companion-controller.js';
import {createWorryIdle,rubRelease,hugRelease} from './worry-idle.js';
import {createHugHandHold} from './hug-hand-hold.js';
import {createEyeSwap} from './eye-swap.js';
import {preserveMouthMaskLayout, mouthMaskBufferCount} from './mouth-mask-layout.js';

class PetModel extends CubismUserModel {
  physics(dt:number, reset:boolean) {
    if (!this._physics) return;
    if (reset) this._physics.stabilization(this.getModel());
    this._physics.evaluate(this.getModel(), dt);
  }
}
const w:any=window, canvas=document.querySelector<HTMLCanvasElement>('#model')!;
const query=new URLSearchParams(location.search);
const frameLimit=createFrameLimiter(Number(query.get('fps')),Number(query.get('hidden_fps')));
let renderVisible=true, renderedFrames=0;
let animationHandle:number|null=null, timerHandle:any=null;
const looks:Record<string,number[]>={center:[0,0],left:[-.55,0],right:[.55,0],up:[0,.4],down:[0,-.4]};
let user:PetModel, gl:WebGLRenderingContext, bridge:any, emotion:any, thought:any, singer:any, advance:any;
let params:any[]=[], contract:any, bounds:any, physicsOutputs:string[]=[], resetPhysics=true;
const paramById=new Map<string,any>();
let ready=false, baseEmotion='neutral', state='idle', ordinaryTime=0, revision=0, opacity=1;
let replySelected=false, singReplyBound=false, musicActive=false;
let action:any=null, lastAction:any=null, pending:any[]=[], singPose:Record<string,number>={};
let last=performance.now(), lastReport=0, audioAt=0, audioLevel=0, speaking=false, mouth=0;
let manual={active:false,x:0,y:0,at:0}, manualWeight=0, gestureWeight=0, gestureTarget=[0,0];
let bodyFollowX=0, bodyFollowZ=0, secondary:any=null;
let holdHugHands:((arm:number,dt:number,voiceLevel:number)=>void)|null=null;
let headRange:Record<string,number[]>={};
let life:any=null, lifeOut:any=null, armValue=0;
const nativeMotions=new Map<string,CubismMotion>(),worryIdle=createWorryIdle();
let nativeManager:CubismMotionManager|null=null, nativeArm=0;
let returning:((dt:number)=>number|null)|null=null;
let worryRestUntil=0;
let companion:any=null,fabric:any=null,speechEngage=0;
let chibiGestures=false, leftWave:CubismMotion|null=null;
let chibiRelease:{pose:Record<string,number>,age:number}|null=null;
let hopSquash=0;
const chibiChannels=['ParamArmAction','ParamArmRaise','ParamHandSwing','ParamChibiToe','ParamChibiJump'];
function leaveChibiPose(){
  if(!chibiGestures||!action||!nativeMotions.has(action.motion))return;
  chibiRelease={pose:Object.fromEntries(chibiChannels.map(id=>[id,get(id)])),age:0};
}
function blendChibiExit(dt:number){
  if(!chibiRelease)return;
  const old=chibiRelease.pose;
  const t=Math.min(1,(chibiRelease.age+=dt)/.30);
  const ease=(v:number)=>v*v*(3-2*v);
  const weight=1-ease(t);
  const differentHands=old.ParamArmRaise>.01&&old.ParamArmAction!==get('ParamArmAction');
  for(const id of chibiChannels){
    if(id==='ParamArmAction'){if(differentHands&&t<.5)set(id,old[id]);continue;}
    if(id==='ParamArmRaise'&&differentHands){
      set(id,t<.5?old[id]*(1-ease(2*t)):get(id)*ease(2*t-1));
    }else set(id,get(id)*(1-weight)+old[id]*weight);
  }
  if(t>=1)chibiRelease=null;
}
function beginAction(id:string,p:any,origin:'command'|'idle'){
  nativeManager=null;returning=null;
  leaveChibiPose();
  const clip=p.motion==='wave'&&p.look==='left'&&leftWave?leftWave:nativeMotions.get(p.motion);
  let seconds=Math.max(p.hold_ms/1000,MOTION_SECONDS[p.motion]);
  if(clip){
    armValue=nativeArm=0;seconds=clip.getDuration();
    nativeManager=new CubismMotionManager();
    nativeManager.startMotionPriority(clip,false,3);
    nativeManager.updateMotion(user.getModel(),0);
  }
  action={id,...p,origin,started_at:ordinaryTime,ends_at:ordinaryTime+seconds};
}
function releaseHands(){
  if(action?.motion!=='worry_rub'&&action?.motion!=='hug')return;
  returning=action.motion==='hug'?hugRelease(nativeArm):rubRelease(nativeArm);
  nativeManager=null;armValue=0;
  lastAction={...action,status:'cancelled'};action=null;revision++;
}
function captureSongStart(){
  worryRestUntil=0;
  returning=null;nativeManager=null;
  if(action&&nativeMotions.has(action.motion)){
    if(chibiGestures){for(const id of chibiChannels)set(id,0);chibiRelease=null;hopSquash=0;}
    lastAction={...action,status:'cancelled'};action=null;set('ParamArmAction',0);armValue=0;
  }
  if(companion){
    companion.clear();
    if(get('ParamArmAction')<=-15 || (action && Object.hasOwn(companionMotions,action.motion))){
      set('ParamArmAction',0);armValue=0;
      if(action){lastAction={...action,status:'cancelled'};action=null;}
    }
  }
  return capture();
}
// Speech mouth shape from the host's audio analysis: [open, front], see live2d/audio.py.
let shapeTarget:number[]|null=null, shapeNow=[0,0], shapeWeight=0;
let eyeSwap:any=null;
// Explicit motions: minimum duration (s). Arm gestures use the model's ArmAction poses:
// 1 hands folded at the waist, 2 hands together at the chest, 3 hands raised together.
const MOTION_SECONDS:Record<string,number>={none:0,nod:2,shake:2,blink:2,tilt:2,look_away:2.4,wink:.8,sigh:3.4,hands_fold:2.6,hands_clasp:2.6,hands_pray:2.6};
const ARM_POSES:Record<string,number>={hands_fold:1,hands_clasp:2,hands_pray:3};
const holdEnvelope=(a:number,d:number,rise:number,fall:number)=>{const s=(x:number)=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};return s(a/rise)*s((d-a)/fall);};
const softLimit=(v:number,lo:number,hi:number)=>{const L=v<0?-lo:hi,a=Math.abs(v),k=.8*L;if(a<=k)return v;const r=L-k;return Math.sign(v)*(k+r*Math.tanh((a-k)/r));};
let capabilities:any={expressions:[], motions:Object.keys(MOTION_SECONDS), looks:Object.keys(looks), actions:['sing'], sing_commands:['start','stop'], unsupported:['head_pat','cheek_poke','hug','shoulder_pat','wave']};
const get=(id:string)=>{const p=paramById.get(id);return p?user.getModel().getParameterValueByIndex(p.index):0};
const set=(id:string,v:number)=>{const p=paramById.get(id);if(p)user.getModel().setParameterValueByIndex(p.index,Math.max(p.min,Math.min(p.max,v)))};
const capture=()=>Object.fromEntries(params.map(p=>[p.id,get(p.id)]));
const busy=()=>singer&&singer.state!=='idle';
function startMusic(){singPose=captureSongStart();singer.start(300);}
function report(){return {
  ok:ready, ready, revision, state, speaking, opacity, profile:contract?.version, capabilities,
  rendering:{fps_limit:frameLimit.fps,hidden_fps:frameLimit.hiddenFps,visible:renderVisible&&!document.hidden,frames:renderedFrames},
  expression:emotion?.name, expression_owner:replySelected?"reply":state==='thinking'?"thinking":"base", action:action?{...action,status:'running'}:lastAction,
  singing:singer?{...singer.status,active:busy(),music_bound:musicActive,reply_bound:singReplyBound,audio_provided:false,queue_policy:'reject'}:null,
  companion:companion?.status??null,thought:thought?.state, eye_transition:emotion?.eyeTransitionState,
  mouse_gaze:{active:!busy()&&manual.active&&performance.now()-manual.at<350,weight:manualWeight,x:manual.x,y:manual.y},
  idle:{motion:'gentle',playing:!busy()&&!action}, life:lifeOut?.status??null, parameters:ready?capture():{},
  model:ready?{parameters:params.length,drawables:user.getModel().getDrawableCount()}:null
};}
function command(c:any){
  try {
    if(!ready)throw Error('Renderer not ready');
    const p=c.payload||{};
    if(c.type==='visibility'){renderVisible=p.visible!==false;scheduleFrame();return;}
    // Seconds since the user's last keyboard/mouse input; drives drowsy/asleep.
    if(c.type==='presence'){life?.setUserIdle(Number(p.idle_seconds));return;}
    if(['emotion','perform','sing','reset','state'].includes(c.type)||(c.type==='mouse_gaze'&&p.active)||(c.type==='audio'&&p.playing))life?.poke();
    if(c.type==='status'){pending.push({id:c.id,status:'observed'});return;}
    if(c.type==='reply_rest'){
      if(nativeMotions.has('worry_rub')&&p.expression==='worry'&&state==='idle'&&baseEmotion==='smile'){
        if(action?.motion==='worry_rub')worryRestUntil=action.ends_at;
        else if(worryIdle.afterReply())worryRestUntil=ordinaryTime+19;
      }
      return;
    }
    if(c.type==='emotion'||c.type==='perform'||c.type==='reset'||(c.type==='state'&&p.state!=='idle')||
       (c.type==='audio'&&p.playing)||(c.type==='mouse_gaze'&&p.active))worryRestUntil=0;
    if(c.type==='opacity'){
      if(!Number.isFinite(p.value)||p.value<0||p.value>1)throw Error('Invalid opacity');
      opacity=p.value;canvas.style.opacity=String(opacity);return;
    }
    if(c.type==='music_state'){
      const wasPlaying=musicActive;
      musicActive=!!p.playing;singReplyBound=false;
      if(musicActive){if(!busy())startMusic();}
      else if(p.finished===true){if(wasPlaying)singer.finishSong();}
      else singer.stop(p.finished===false);
      return;
    }
    if(c.type==='audio'){audioLevel=Math.max(0,Math.min(1,Number(p.level)||0));speaking=!!p.playing;audioAt=performance.now();
      if(Array.isArray(p.shape)&&p.shape.length===2&&p.shape.every((v:any)=>Number.isFinite(v)))shapeTarget=[Math.max(-1,Math.min(1,p.shape[0])),Math.max(-1,Math.min(1,p.shape[1]))];
      else shapeTarget=null; // no shape in this update: ease back to neutral, never hold a stale vowel
      return;}
    if(c.type==='state'){
      state=p.state;companion?.onState(state);
      if((state==='listening'||state==='thinking')&&chibiGestures&&action&&nativeMotions.has(action.motion)){
        leaveChibiPose();lastAction={...action,status:'cancelled'};action=null;nativeManager=null;
      }
      if(state==='listening'||state==='thinking'||(state!=='idle'&&action?.origin==='idle'))releaseHands();
      if(state==='listening' && companion && action && Object.hasOwn(companionMotions,action.motion)){
        lastAction={...action,status:'cancelled'};action=null;
      }
      if(state==='thinking'){
        replySelected=false;
        if(action){lastAction={...action,status:'cancelled'};action=null;}
      }
      if(state==='idle'&&singReplyBound){singer.stop();singReplyBound=false;}
      return;
    }
    if(c.type==='emotion'){
      if(!capabilities.expressions.includes(p.emotion))throw Error('Unknown expression');
      baseEmotion=p.emotion;return;
    }
    if(c.type==='mouse_gaze'){
      if(typeof p.active!=='boolean'||p.active&&(!Number.isFinite(p.x)||!Number.isFinite(p.y)))throw Error('Invalid mouse gaze');
      manual={active:p.active,x:p.active?Math.max(-1,Math.min(1,p.x)):manual.x,y:p.active?Math.max(-1,Math.min(1,p.y)):manual.y,at:performance.now()};return;
    }
    if(c.type==='sing'){
      if(!capabilities.sing_commands.includes(p.command))throw Error('The active model does not support this singing command');
      if(p.command!=='stop'){
        if(busy())throw Error('Singing is already active; request rejected, not queued');
        if(p.command==='start'){
          const duration=p.duration_seconds??16;
          if(!Number.isFinite(duration)||duration<1||duration>300)throw Error('Singing duration must be 1..300 seconds');
          singReplyBound=p.reply_bound===true;
          singPose=captureSongStart();singer.start(singReplyBound?300:duration);
        }else{
          singReplyBound=false;
          singPose=captureSongStart();singer.play(p.command);
        }
      }else {singer.stop();singReplyBound=false;}
      revision++;pending.push({id:c.id,status:p.command==='stop'?'stopping':'started'});return;
    }
    if(c.type==='reset'){
      leaveChibiPose();
      if(action)lastAction={...action,status:'cancelled'};
      action=null;returning=null;nativeManager=null;worryIdle.reset();companion?.clear();baseEmotion='neutral';state='idle';replySelected=false;singReplyBound=false;singer.stop();
      revision++;pending.push({id:c.id,status:busy()?'stopping':'started'});return;
    }
    if(c.type!=='perform')throw Error('Unknown command');
    if(busy())throw Error('Singing owns the model; stop singing before another action');
    if(!capabilities.expressions.includes(p.expression)||!capabilities.motions.includes(p.motion)||!(p.look in looks)||
        !Number.isFinite(p.intensity)||p.intensity<0||p.intensity>1||!Number.isInteger(p.hold_ms)||p.hold_ms<300||p.hold_ms>8000)throw Error('Invalid semantic command');
    if(action)lastAction={...action,status:'cancelled'};
    beginAction(c.id,p,'command');
    if(p.expression==='worry')worryIdle.select(p.motion,p.intensity);
    baseEmotion=p.expression;replySelected=true;
    revision++;pending.push({id:c.id,status:'started'});
  }catch(e){bridge?.ack(JSON.stringify({id:c.id,ok:false,error:String(e),ready}));}
}
function updateMotion(dt:number){
  if(busy()){
    speechEngage=0;
    // Keep the ordinary expression/gesture clocks paused. The singing controller
    // exclusively owns its authored parameters, including mouth and gaze.
    for(const [id,v] of Object.entries(singPose))set(id,v);
    const remaining=singer.update(dt,musicActive);
    if(musicActive&&!busy()){startMusic();singer.update(remaining,true);}
    set('ParamCollarFollow',(get('ParamAngleX')-get('ParamBodyAngleX'))/20);
    return;
  }
  ordinaryTime+=dt;
  if(action&&ordinaryTime>=action.ends_at){
    if(action.motion==='worry_rub')worryRestUntil=0;
    lastAction={...action,status:'completed'};action=null;revision++;
  }
  const t=ordinaryTime, smoothing=1-Math.exp(-dt/.16);
  // Breath uses most of its range; shoulders rise with each inhale (same phase).
  // Seams checked at Breath 1 with ShoulderY +/-1, and with both keyforms scaled x2.
  // Life layer: breathing/shoulders (per-emotion), random blinks, idle micro actions,
  // speech/listening head motion and drowsiness. See life-controller.js.
  const manualActive=manual.active&&performance.now()-manual.at<350;
  const name=state==='thinking'&&!replySelected?'thinking':ordinaryTime<worryRestUntil?'worry':baseEmotion;
  const talking=speaking&&performance.now()-audioAt<250;
  lifeOut=life.update(dt,{companionManaged:!!companion,emotion:name,speaking:talking,audioLevel,listening:state==='listening',
    free:state==='idle'&&!talking&&!action&&!manualActive});
  const awake=lifeOut.status.mode==='awake'&&lifeOut.status.drowsy<.25;
  const quiet=state==='idle'&&!talking&&!manualActive&&awake;
  if(action?.origin==='idle'&&(!quiet||name!=='worry'))releaseHands();
  if(nativeMotions.has('worry_rub')&&worryIdle.tick(dt,name==='worry',quiet&&!action&&!returning)){
    beginAction('idle-worry-'+(++revision),{motion:'worry_rub',expression:'worry',look:'center',intensity:.82,hold_ms:300},'idle');
  }
  const authored=!!action&&nativeMotions.has(action.motion);
  set('ParamBreath',lifeOut.breath);set('ParamShoulderY',lifeOut.shoulder);
  const drift=companion && !authored ? .55 : 1;
  set('ParamAngleX',3*drift*Math.sin(t*.55)+lifeOut.headX);set('ParamAngleY',1.8*drift*Math.sin(t*.41)+lifeOut.headY);set('ParamAngleZ',.65*drift*Math.sin(t*.65)+lifeOut.headZ);
  set('ParamBodyAngleX',1.3*Math.sin(t*.6));
  set('ParamEyeLOpen',lifeOut.eye);set('ParamEyeROpen',lifeOut.eye);
  set('ParamBrowLY',lifeOut.brow);set('ParamBrowRY',lifeOut.brow);
  gestureWeight+=((action?.intensity??0)-gestureWeight)*smoothing;
  const target=looks[action?.look||'center'];
  for(let i=0;i<2;i++)gestureTarget[i]+=(target[i]-gestureTarget[i])*smoothing;
  set('ParamEyeBallX',gestureTarget[0]*gestureWeight+lifeOut.eyeX);set('ParamEyeBallY',gestureTarget[1]*gestureWeight+lifeOut.eyeY);
  set('ParamAngleX',get('ParamAngleX')+gestureTarget[0]*9*gestureWeight);
  set('ParamAngleY',get('ParamAngleY')+gestureTarget[1]*7*gestureWeight);
  if(action){
    const a=Math.min(2, t-action.started_at), envelope=Math.sin(Math.PI*a/2)**2;
    if(action.motion==='nod')set('ParamAngleY',get('ParamAngleY')+10*Math.sin(a*Math.PI*2)*envelope*action.intensity);
    if(action.motion==='shake')set('ParamAngleX',get('ParamAngleX')+16*Math.sin(a*Math.PI*2)*envelope*action.intensity);
    if(action.motion==='blink'&&a<.3){const lid=Math.min(1,Math.abs(a-.15)/.1);set('ParamEyeLOpen',lid);set('ParamEyeROpen',lid);}
    const held=t-action.started_at, span=action.ends_at-action.started_at, k=action.intensity;
    const dir=action.look==='left'?-1:1, env=holdEnvelope(held,span,.4,.5);
    if(action.motion==='tilt'){set('ParamAngleZ',get('ParamAngleZ')+8*dir*env*k);set('ParamAngleX',get('ParamAngleX')+3*dir*env*k);}
    if(action.motion==='look_away'){
      set('ParamAngleX',get('ParamAngleX')-11*dir*env*k);set('ParamAngleZ',get('ParamAngleZ')+4*dir*env*k);set('ParamAngleY',get('ParamAngleY')-2*env*k);
      set('ParamEyeBallX',get('ParamEyeBallX')-.3*dir*env);set('ParamEyeBallY',get('ParamEyeBallY')-.15*env);}
    if(action.motion==='wink'&&held<.5){
      const lid=1-holdEnvelope(held,.5,.12,.2), eye=dir<0?'ParamEyeLOpen':'ParamEyeROpen';
      set(eye,get(eye)*lid);set('ParamAngleZ',get('ParamAngleZ')+3*dir*(1-lid)*k);}
    if(action.motion==='sigh'&&held<3.4){
      const s=sighPose(held/3.4);
      set('ParamBreath',get('ParamBreath')+(s.breath??0)*k);set('ParamShoulderY',get('ParamShoulderY')+(s.shoulder??0)*k);
      set('ParamAngleY',get('ParamAngleY')+(s.headY??0)*k);
      for(const id of ['ParamEyeLOpen','ParamEyeROpen'])set(id,get(id)*(1-(1-(s.eye??1))*k));}
  }
  // Arm gestures ease in and out through ArmAction (never snap, even when cancelled).
  const armTarget=action&&!authored&&ARM_POSES[action.motion]?ARM_POSES[action.motion]*holdEnvelope(t-action.started_at,action.ends_at-action.started_at,.8,.8):0;
  armValue+=(armTarget-armValue)*(1-Math.exp(-dt/.18));
  if(armValue>1e-3)set('ParamArmAction',armValue);
  if(authored){
    nativeManager?.updateMotion(user.getModel(),dt);nativeArm=get('ParamArmAction');
    if(action.motion==='hug'){
      const relaxed=1-.22*holdEnvelope(t-action.started_at-2.5,3.1,.9,1);
      for(const id of ['ParamEyeLOpen','ParamEyeROpen'])set(id,get(id)*relaxed);
    }
  }else{
    nativeManager=null;
    if(returning){
      const v=returning(dt);
      if(v===null)returning=null;else set('ParamArmAction',v);
    }
  }
  if(chibiGestures){
    blendChibiExit(dt);
    const age=action?.motion==='happy_hop'?t-action.started_at:-1;
    const bump=(x:number,width:number)=>x>0&&x<width?Math.sin(Math.PI*x/width)**2:0;
    const target=.030*bump(age,.38)+.025*bump(age-.65,.29);
    hopSquash+=(target-hopSquash)*(1-Math.exp(-dt/.025));
  }
  manualWeight+=((manualActive?1:0)-manualWeight)*(1-Math.exp(-dt/(manualActive ? .12 : .25)));
  for(const [id,v]of Object.entries({ParamEyeBallX:manual.x*.65,ParamEyeBallY:manual.y*.4,ParamAngleX:manual.x*16,ParamAngleY:manual.y*10,ParamAngleZ:0}))set(id,get(id)*(1-manualWeight)+v*manualWeight);
  // Gesture expiry must never expire the reply's expression.
  emotion.setEmotion(name);
  // The model's native gaze motion returns to center after 4.8 seconds.
  // Repeat only while the host is waiting for LLM/TTS; an ordinary thinking
  // expression still plays once, and response playback fades it out normally.
  if(state==='thinking'&&!replySelected&&thought&&!thought.state.running)thought.start();
  thought?.update(dt);
  if(companion && !authored&&!returning){
    companion.step(dt,{state,action,ordinaryTime,manual:manualActive,speaking:talking,life:lifeOut.status},get,set);
    // Hand a partially lifted clasp back to the normal interruption/release filter.
    if(action?.motion==='share_joy')armValue=get('ParamArmAction');
  }else if(companion){companion.clear();}
  // Keep the supplied expression controller AFTER all head/gaze/blink writers.
  // Angry/crying Multiply=0 head locks and closed-eye material handover depend on it.
  emotion.update(dt);
  if(!authored)companion?.face(name,get,set);
  // Expression pose offsets stack on idle, gaze and gestures; keep the final head inside the
  // contract's recommended range. Linear up to 80% of the limit, then eased into it.
  for(const [id,[lo,hi]] of Object.entries(headRange))set(id,softLimit(get(id),lo,hi));
  // Body follows the final head pose with a short lag. Read after the expression
  // update so angry/crying head locks also settle the body.
  const follow=1-Math.exp(-dt/.30);
  // Seams were checked to +/-7 (body) with head at -16; stay inside +/-6.
  const limit=(v:number)=>Math.max(-6,Math.min(6,v));
  bodyFollowX+=(get('ParamAngleX')*.4-bodyFollowX)*follow;
  bodyFollowZ+=(get('ParamAngleZ')*.6+get('ParamAngleX')*.2-bodyFollowZ)*follow;
  set('ParamBodyAngleX',limit(get('ParamBodyAngleX')+bodyFollowX));
  set('ParamBodyAngleZ',limit(get('ParamBodyAngleZ')+bodyFollowZ+.6*Math.sin(t*.37)));
  // Collar tips follow the neck: head turn relative to the body.
  set('ParamCollarFollow',(get('ParamAngleX')-get('ParamBodyAngleX'))/20);
  const fresh=speaking&&performance.now()-audioAt<250;
  const targetMouth=speaking?(fresh?audioLevel:0):emotion.restMouthOpen;
  // Open fast, close a little slower, so syllables read without lagging the voice.
  mouth+=(targetMouth-mouth)*(1-Math.exp(-dt/(speaking ? (targetMouth>mouth?.018:.055) : .10)));
  // Vowel shape while speaking. a: wide and open; i/e: wide and flat; o: round and smaller
  // than a; u: small and slightly round. Skipped for expressions with their own mouth
  // drawings (angry/crying focus, O / flat / crying profiles, dislike mouth), which keep
  // their authored shapes; softened for down-turned mouths (sad, serious) and never adds
  // height on top of an already tall expression mouth, which would pull the lower lip into
  // a point (evidence/mouth_grid_all.png vs mouth_grid_tuned.png).
  const useShape=fresh&&!!shapeTarget;
  shapeWeight+=((useShape?1:0)-shapeWeight)*(1-Math.exp(-dt/(useShape?.08:.15)));
  for(let i=0;i<2;i++)shapeNow[i]+=(((useShape&&shapeTarget)?shapeTarget[i]:0)-shapeNow[i])*(1-Math.exp(-dt/.06));
  const ownMouth=Math.abs(get('ParamAngryFocus'))>1e-3||Math.abs(get('ParamMouthProfile'))>.01||get('ParamDislikeShape')>.01;
  const frown=get('ParamMouthForm')<-.4;
  const k=ownMouth?0:shapeWeight*(frown?.6:1), [open,front]=shapeNow;
  if(k>1e-3){
    const opened=Math.max(open,0), round=Math.max(0,-front-.5*opened);
    const baseHeight=get('ParamMouthHeight'), heightRoom=baseHeight>.3?.3:1;
    set('ParamMouthWidth',get('ParamMouthWidth')+(.5*Math.max(front,0)+.2*opened*(1-round)-.45*round)*k);
    set('ParamMouthHeight',baseHeight+((.25*opened-.1*round)*heightRoom-.3*Math.max(front,0))*k);
    set('ParamMouthProfile',get('ParamMouthProfile')-.8*round*k);
  }
  set('ParamMouthOpenY',mouth*(1+(.2*open-.1)*k));
  if(paramById.has('ParamSpeechEngage')){
    const voice=talking&&(name==='surprised'||name==='cry');
    speechEngage+=((voice?1:0)-speechEngage)*(1-Math.exp(-dt/(voice ? .075 : .15)));
    set('ParamSpeechEngage',speechEngage);
  }
  // Debug-only: drive both eyes directly for preview recordings.
  if(query.get('debug')==='1'&&Number.isFinite(w.__eyeOverride)){set('ParamEyeLOpen',w.__eyeOverride);set('ParamEyeROpen',w.__eyeOverride);}
}
async function buffer(url:string){const r=await fetch(url);if(!r.ok)throw Error(`${r.status} ${url}`);return r.arrayBuffer();}
function fail(e:any){ready=false;document.querySelector('#error')!.textContent='Live2D: '+String(e);bridge?.report(JSON.stringify({ok:false,ready:false,error:String(e)}));}
function scheduleFrame(){
  if(!ready)return;
  if(animationHandle!==null){cancelAnimationFrame(animationHandle);animationHandle=null;}
  if(timerHandle!==null){clearTimeout(timerHandle);timerHandle=null;}
  if(renderVisible&&!document.hidden)animationHandle=requestAnimationFrame(frame);
  else timerHandle=setTimeout(()=>frame(performance.now()),1000/frameLimit.hiddenFps);
}
function frame(now:number){
  try{
    if(!frameLimit.due(now,renderVisible&&!document.hidden)){scheduleFrame();return;}
    const frameDt=Math.max(0,(now-last)/1000);emotion.restoreMouthLayers();advance(frameDt);last=now;
    const m=user.getModel();m.update();secondary.apply(query.get('debug')==='1'?w.__secondaryOverride:undefined);
    const hugVoice=action?.motion==='hug'&&speaking&&performance.now()-audioAt<250?audioLevel:0;
    holdHugHands?.(get('ParamArmAction'),frameDt,hugVoice);
    // Ordinary eyes only: the angry (-1) and crying (+1) eye families have their own handover.
    if(Math.abs(get('ParamAngryFocus'))<1e-3&&!(query.get('debug')==='1'&&query.get('noeyeswap')==='1'))eyeSwap.apply();emotion.finishMouthLayers(frameDt,(singer?.state??'idle')!=='idle');
    if(query.get('debug')==='1')w.__debugPostUpdate?.(m);
    const ratio=Math.min(devicePixelRatio,2),width=Math.max(1,Math.round(canvas.clientWidth*ratio)),height=Math.max(1,Math.round(canvas.clientHeight*ratio));
    if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
    let fw=bounds.width*1.12,fh=bounds.height*1.06;
    if(fw/fh>width/height)fh=fw*height/width;else fw=fh*width/height;
    const sx=2/fw,sy=2/fh,mat=new CubismMatrix44();
    mat.setMatrix(new Float32Array([sx,0,0,0,0,sy,0,0,0,0,1,0,-bounds.x*sx,-bounds.y*sy,0,1]));
    if(hopSquash>.00001){
      const a=mat.getArray();
      a[0]*=1+hopSquash*.28;a[5]*=1-hopSquash;
      a[12]=-bounds.x*a[0];a[13]+=(bounds.y-bounds.height/2)*sy*hopSquash;
    }
    const renderer=user.getRenderer();renderer.setMvpMatrix(mat);
    gl.viewport(0,0,width,height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    renderer.setRenderState(null,[0,0,width,height]);renderer.drawModel();
    renderedFrames++;
    if(gl.getError()!==gl.NO_ERROR)throw Error('WebGL draw error');
    w.live2dSnapshot=report();
    for(const ack of pending.splice(0))bridge?.ack(JSON.stringify({...ack,...w.live2dSnapshot,ok:true}));
    if(now-lastReport>250){lastReport=now;bridge?.report(JSON.stringify(w.live2dSnapshot));}
    scheduleFrame();
  }catch(e){fail(e);}
}
async function main(){
  if(w.qt)await new Promise<void>(resolve=>new w.QWebChannel(w.qt.webChannelTransport,(channel:any)=>{bridge=channel.objects.petBridge;bridge.command.connect((s:string)=>command(JSON.parse(s)));resolve();}));
  gl=canvas.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:true,preserveDrawingBuffer:true})!;
  if(!gl)throw Error('WebGL unavailable');
  CubismFramework.startUp();CubismFramework.initialize();
  const url=new URL('../model/'+new URLSearchParams(location.search).get('model'),location.href);
  const settings=JSON.parse(new TextDecoder().decode(await buffer(url.href))),resource=(file:string)=>new URL(file,url).href;
  user=new PetModel();user.loadModel(await buffer(resource(settings.FileReferences.Moc)),true);
  const m=user.getModel();
  for(let i=0;i<m.getParameterCount();i++)params.push({index:i,id:m.getParameterId(i).getString(),default:m.getParameterDefaultValue(i),min:m.getParameterMinimumValue(i),max:m.getParameterMaximumValue(i)});
  for(const p of params)paramById.set(p.id,p);
  // Bow and collar keyforms are authored very small (under 4 canvas px): the bow swings as one
  // piece from physics (PhysicsBowSway), the collar's own keyform is scaled up.
  // Order matters: breath/shoulder scaling first, then the bow swings about its moved knot.
  secondary=createSecondaryMotion({model:m,params,specs:[
    // Breath/shoulder keyforms scaled x1.8 (seams checked at x2, arms down and holding the mic;
    // other arm poses deviate at most ~2 canvas px at the fingers, hair under 0.2 px).
    {id:'ParamBreath',gain:1.8},{id:'ParamShoulderY',gain:1.8},
    {id:'ParamCollarFollow',gain:5},
    {id:'ParamBowSway',type:'swing',maxDegrees:14,rigid:.3,drawables:['ArtMeshTopwearL5','ArtMeshTopwearL6','ArtMeshTopwearL7','ArtMeshTopwearR3','ArtMeshTopwearR4']}]});
  m.update();let xmin=Infinity,xmax=-Infinity,ymin=Infinity,ymax=-Infinity;
  for(let i=0;i<m.getDrawableCount();i++){if(m.getDrawableOpacity(i)<.01)continue;const v=m.getDrawableVertices(i);for(let j=0;j<v.length;j+=2){xmin=Math.min(xmin,v[j]);xmax=Math.max(xmax,v[j]);ymin=Math.min(ymin,v[j+1]);ymax=Math.max(ymax,v[j+1]);}}
  bounds={x:(xmin+xmax)/2,y:(ymin+ymax)/2,width:xmax-xmin,height:ymax-ymin};
  user.createRenderer(undefined,undefined,mouthMaskBufferCount(m));const renderer=user.getRenderer();renderer.startUp(gl);renderer.setIsPremultipliedAlpha(true);
  preserveMouthMaskLayout(renderer,m);
  for(let i=0;i<settings.FileReferences.Textures.length;i++){
    const im=new Image();im.src=resource(settings.FileReferences.Textures[i]);await im.decode();const tex=gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);renderer.bindTexture(i,tex);
  }
  renderer.loadShaders(new URL('vendor/Framework/Shaders/WebGL/',location.href).href);
  const pd=await buffer(resource(settings.FileReferences.Physics));user.loadPhysics(pd,pd.byteLength);
  const physics=JSON.parse(new TextDecoder().decode(pd));physicsOutputs=[...new Set(physics.PhysicsSettings.flatMap((s:any)=>s.Output.map((o:any)=>o.Destination.Id)))] as string[];
  contract=JSON.parse(new TextDecoder().decode(await buffer(resource('emotion-contract.json'))));
  holdHugHands=createHugHandHold(m,contract.hugHandHold,()=>get('ParamArmAction'),(arm:number)=>set('ParamArmAction',arm));
  capabilities.expressions=contract.expressions.map((e:any)=>e.name);
  chibiGestures=!!settings.FileReferences.Motions?.TiptoeWave&&paramById.has('ParamArmRaise');
  const nativeGroups:Record<string,string>={WaveHello:'wave',WorryRub:'worry_rub',Hug:'hug'};
  if(chibiGestures)Object.assign(nativeGroups,{TiptoeWave:'tiptoe_wave',ShyPeek:'shy_peek',HappyHop:'happy_hop',
    WaveRight:'wave',WaveLeft:'leftWave',Cheeks:'cheek_cup',HandsClasp:'hands_clasp'});
  for(const [group,name] of Object.entries(nativeGroups)){
    const file=settings.FileReferences.Motions?.[group]?.[0]?.File;
    if(!file)continue;
    const data=await buffer(resource(file));
    const clip=CubismMotion.create(data,data.byteLength,undefined,undefined,true);
    clip.setLoop(false);clip.setFadeInTime(0);clip.setFadeOutTime(0);clip.setEffectIds([],[]);
    if(name==='leftWave'){leftWave=clip;continue;}
    if(chibiGestures&&name==='hands_clasp'){
      for(const alias of ['hands_fold','hands_pray']){nativeMotions.set(alias,clip);MOTION_SECONDS[alias]=clip.getDuration();}
    }
    nativeMotions.set(name,clip);MOTION_SECONDS[name]=clip.getDuration();
    capabilities.motions=Object.keys(MOTION_SECONDS);
    capabilities.unsupported=capabilities.unsupported.filter((other:string)=>other!==name);
  }
  if(paramById.get('ParamArmAction')?.min<=-16 && settings.FileReferences.Motions?.WaveHello){
    companion=createCompanionController();fabric=createFabricFollow();
    Object.assign(MOTION_SECONDS,companionMotions);
    capabilities.motions=Object.keys(MOTION_SECONDS);
  }
  headRange=contract.recommendedHeadRange??{};
  // Debug-only: shorten the drowsy/asleep thresholds for preview recordings.
  const debugLife=query.get('debug')==='1'?{drowsyAfter:Number(query.get('drowsy_after'))||null,sleepAfter:Number(query.get('sleep_after'))||null}:{};
  life=createLifeController(debugLife);
  // Swap, rather than cross-fade, the open/closed eye drawings (no grey ghost iris).
  eyeSwap=createEyeSwap({model:m,params});if(query.get('debug')==='1')w.__eyeSwapDrawables=eyeSwap.drawables;
  const expressions=new Map();
  for(const entry of contract.expressions){const data=await buffer(resource(entry.file));expressions.set(entry.name,CubismExpressionMotion.create(data,data.byteLength));}
  if(contract.thinkingAction){const data=await buffer(resource(contract.thinkingAction.file));const motion=CubismMotion.create(data,data.byteLength,undefined,undefined,true);motion.setLoop(false);motion.setEffectIds([],[]);thought=createThoughtController({model:m,manager:new CubismMotionManager(),motion,exitFade:contract.thinkingAction.exitFadeSeconds});}
  emotion=createEmotionController({model:m,contract,manager:new CubismExpressionMotionManager(),motions:expressions,onChange:({name}:any)=>{if(name==='thinking')thought?.start();else thought?.cancel();}});
  const singContract=JSON.parse(new TextDecoder().decode(await buffer(resource('sing.action.json')))),motionData:any={};
  for(const [key,file]of Object.entries(singContract.resources))motionData[key]=JSON.parse(new TextDecoder().decode(await buffer(resource(String(file)))));
  const singingGroups={solo_line:'SoloLine',thanks:'StageThanks'};
  if(Object.values(singingGroups).every(group=>settings.FileReferences.Motions?.[group]?.[0]?.File)){
    for(const [name,group] of Object.entries(singingGroups)){
      const file=settings.FileReferences.Motions[group][0].File;
      motionData[name]=JSON.parse(new TextDecoder().decode(await buffer(resource(file))));
      capabilities.sing_commands.push(name);
    }
  }
  singer=createSingingController({model:m,manager:new CubismMotionManager(),contract:singContract,motionData,getId:(id:string)=>CubismFramework.getIdManager().getId(id),createMotion:(doc:any)=>{const data=new TextEncoder().encode(JSON.stringify(doc));return CubismMotion.create(data.buffer,data.byteLength,undefined,undefined,true);}});
  advance=createFrameDriver({resetBase:()=>{for(const p of params)m.setParameterValueByIndex(p.index,p.default);},updateMotion,
    stabilizePhysics:()=>{resetPhysics=true;},updatePhysics:(dt:number)=>{const initializing=resetPhysics;
      const tails=action?.motion==='happy_hop'||action?.motion==='tiptoe_wave'
        ?[get('ParamRibbonSway'),get('ParamSkirtSway')]:null;
      user.physics(dt,resetPhysics);resetPhysics=false;for(const id of physicsOutputs){const limit=id==='ParamEyeBallForm'||id==='ParamTearSway'?1:.6;set(id,Math.max(-limit,Math.min(limit,get(id))));}if(tails){set('ParamRibbonSway',get('ParamRibbonSway')+tails[0]);set('ParamSkirtSway',get('ParamSkirtSway')+tails[1]);}
      if(fabric)fabric(dt,get,set,initializing||busy()||action?.motion==='wave');}});
  ready=true;w.live2d={command,snapshot:report};w.live2dSnapshot=report();bridge?.report(JSON.stringify(report()));last=performance.now();scheduleFrame();
}
document.addEventListener('visibilitychange',scheduleFrame);
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('WebGL context lost; reload required');});
main().catch(fail);
