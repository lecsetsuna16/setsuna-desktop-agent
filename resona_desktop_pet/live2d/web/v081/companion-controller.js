// Portrait idle, listening focus and reply gestures. Speech belongs to the host.
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
const ramp=(a,b,t)=>{const x=clamp((t-a)/(b-a),0,1);return x*x*(3-2*x);};
const span=(t,a,b,c,d)=>ramp(a,b,t)*(1-ramp(c,d,t));
const follow=(from,to,dt,tau)=>from+(to-from)*(1-Math.exp(-dt/tau));
const restActions={rest_gaze:'glance',weight_shift:'weight_shift',finger_rub:'finger_rub'};
export const companionMotions={comfort:4.4,share_joy:5.2,rest_gaze:4.4,weight_shift:9,finger_rub:2.9};

export function createCompanionController(){
  let time=0,state='idle';
  let eyeFocus=0,headFocus=0,eyeOffset=0,headOffset=0,eyelid=0,lean=0,leanGoal=0;
  let lastShift=null,lastShiftDir=0,waitDue=null,waitStart=-10,thumb=0;
  let status={};let facial={brow:0,angle:0,wide:0,lid:0};
  function onState(next){
    if(next===state)return;
    if(state==='responding'&&next==='idle')waitDue=Math.random()<.42?time+5+Math.random()*4:null;
    if(next!=='idle'){waitDue=null;waitStart=-10;}
    state=next;
  }
  function clear(){
    state='idle';waitDue=null;waitStart=-10;
    eyeFocus=headFocus=eyeOffset=headOffset=eyelid=lean=leanGoal=thumb=0;
    lastShift=null;facial={brow:0,angle:0,wide:0,lid:0};status={};
  }
  return {
    onState,clear,get status(){return status;},
    step(dt,ctx,get,set){
      onState(ctx.state);time+=dt;
      const motion=ctx.action?.motion||'',age=ctx.action?ctx.ordinaryTime-ctx.action.started_at:0;
      const explicit=restActions[motion], quiet=state==='idle'&&!ctx.speaking&&!ctx.action&&!ctx.manual;
      const awake=ctx.life.mode==='awake'&&ctx.life.drowsy<.25;
      let kind=explicit||(quiet&&awake?ctx.life.micro:null);
      let u=explicit?age:(ctx.life.microAge||0),dir=explicit?(ctx.action.look==='left'?-1:1):(ctx.life.microDir||1);
      if(waitDue!==null&&time>=waitDue){
        if(quiet&&awake&&!kind)waitStart=time;
        waitDue=null;
      }
      if(!quiet||!awake)waitStart=-10;
      if(!kind&&time-waitStart<2.9){kind='finger_rub';u=time-waitStart;}
      const listening=state==='listening', attentiveness=awake&&listening;
      eyeFocus=follow(eyeFocus,attentiveness&&!ctx.manual?1:0,dt,.10);
      headFocus=follow(headFocus,attentiveness&&!ctx.manual?1:0,dt,.30);
      const gaze=kind==='glance';
      eyeOffset=follow(eyeOffset,gaze ? .46*dir*span(u,0,.20,2.65,3.08):0,dt,gaze ? .055 : .10);
      headOffset=follow(headOffset,gaze?5.8*dir*span(u,.24,.78,2.91,3.80):0,dt,.19);
      eyelid=follow(eyelid,gaze ? .11*span(u,.28,.7,2.64,3.22):0,dt,.12);
      if(kind==='weight_shift'){
        const token=explicit?ctx.action.id:ctx.life.microStart;
        if(lastShift!==token){
          lastShift=token;
          if(!explicit&&dir===lastShiftDir)dir=-dir;
          leanGoal=dir;lastShiftDir=dir;
        }
      }else if(!quiet||!awake){leanGoal=0;lastShift=null;}
      // A spontaneous shift rests on the new side until the next interaction.
      lean=follow(lean,leanGoal,dt,leanGoal===0 ? .77 : 1.38);
      const strength=ctx.action?.intensity??.75;
      const care=motion==='comfort'?strength:0,joy=motion==='share_joy'?strength:0;
      const soften=care*span(age,.20,1.10,3.02,4.25);
      const release=care*span(age,.78,1.95,2.96,4.25);
      const lift=joy*span(age,.22,.65,1.38,2.64);
      const delight=joy*span(age,0,.36,.70,1.72);
      const warm=joy*span(age,.53,1.20,3.10,4.95);
      const eyeLock=Math.max(eyeFocus*.90,soften*.80);
      set('ParamEyeBallX',get('ParamEyeBallX')*(1-eyeLock)+eyeOffset);
      set('ParamEyeBallY',get('ParamEyeBallY')*(1-eyeLock)+.045*eyeFocus-.055*soften);
      set('ParamAngleX',get('ParamAngleX')*(1-.56*headFocus)+headOffset);
      set('ParamAngleY',get('ParamAngleY')*(1-.5*headFocus)+1.5*headFocus-2.8*soften+3.8*delight);
      set('ParamAngleZ',get('ParamAngleZ')-.85*lean+2.6*soften-2.15*warm);
      set('ParamBodyAngleX',get('ParamBodyAngleX')+2.05*lean);
      set('ParamBodyAngleZ',get('ParamBodyAngleZ')+2.75*lean-.55*soften);
      set('ParamShoulderY',get('ParamShoulderY')-.115*Math.abs(lean)-.36*release+.32*lift);
      set('ParamBreath',get('ParamBreath')+.13*care*span(age,.03,.36,.55,1.24)-.18*release+.09*lift);
      facial={brow:.24*soften+.26*delight,angle:.15*soften,wide:.28*delight,lid:eyelid+.085*soften};
      if(motion==='share_joy')set('ParamArmAction',2*span(age,.52,1.82,3.06,4.95));
      const desired=kind==='finger_rub'&&awake ? span(u,.12,.85,1.0,1.64)+.48*span(u,1.48,1.92,2.02,2.67):0;
      // Reserved lane is selected only from the exact resting arms. Cancellation
      // never blends the negative thumb range across the waving/singing ranges.
      thumb=follow(thumb,desired,dt,desired>thumb ? .06 : .08);
      const allowThumb=(!ctx.action||motion==='finger_rub')&&state==='idle'&&!ctx.speaking&&!ctx.manual&&awake&&Math.abs(get('ParamArmAction'))<.001;
      if(allowThumb&&thumb>.001)set('ParamArmAction',-15-thumb);
      else if(!allowThumb)thumb=0;
      status={listening,releaseNodEnabled:false,
        micro:kind||null,eyeOffset:+eyeOffset.toFixed(4),headOffset:+headOffset.toFixed(4),
        lean:+lean.toFixed(4),thumb:+thumb.toFixed(4),comfort:+soften.toFixed(4),joy:+warm.toFixed(4)};
    },
    face(name,get,set){
      if(name==='cry'||name==='angry')return;
      for(const id of ['ParamBrowLY','ParamBrowRY'])set(id,get(id)+facial.brow);
      for(const id of ['ParamBrowAngleL','ParamBrowAngleR'])set(id,get(id)+facial.angle);
      set('ParamEyeWide',get('ParamEyeWide')+facial.wide);
      for(const id of ['ParamEyeLOpen','ParamEyeROpen'])set(id,get(id)*(1-facial.lid));
    }
  };
}

// Independent time constants for the roots, lengths, bow knot and collar.
// Input is the solved head/chest/shoulder pose, never eyeball rotation.
export function createFabricFollow(){
  let last=null,root=0,left=0,right=0,bow=0,collar=0;
  return function apply(dt,get,set,reset){
    const yaw=get('ParamAngleX'),pitch=get('ParamAngleY'),roll=get('ParamAngleZ');
    const chest=get('ParamBodyAngleZ'),shoulder=get('ParamShoulderY');
    const head=.80*yaw+.42*roll;
    const goals=[head,head+.32*pitch,head-.27*pitch,.7*chest+.20*roll+1.5*shoulder,shoulder];
    if(reset||last===null){[root,left,right,bow,collar]=goals;last=true;return;}
    root=follow(root,goals[0],dt,.115);left=follow(left,goals[1],dt,.39);
    right=follow(right,goals[2],dt,.47);bow=follow(bow,goals[3],dt,.22);collar=follow(collar,goals[4],dt,.16);
    for(const [id,delta] of [['ParamHairFront',(root-head)*.035],['ParamHairBangL',(root-head)*.024],
      ['ParamHairBangR',(root-head)*.021],['ParamHairSideL',(left-goals[1])*.087],
      ['ParamHairSideR',(right-goals[2])*.081],['ParamHairBack',((left+right)*.5-head)*.039],
      ['ParamBowSway',(bow-goals[3])*.105]]){
      set(id,clamp(get(id)+delta,-.60,.60));
    }
    set('ParamCollarFollow',get('ParamCollarFollow')+.085*collar+.009*pitch);
  };
}
