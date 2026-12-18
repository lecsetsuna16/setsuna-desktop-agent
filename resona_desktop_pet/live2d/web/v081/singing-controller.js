// SDK host adapter. The host supplies its dedicated exclusive CubismMotionManager and motion parser.
// This module does not draw a prop overlay or implement a second animation engine.
export function createSingingController({model, manager, createMotion, contract, motionData, getId}) {
  const ids=contract.drivenParameters;
  const arm='ParamArmAction', mic='ParamMicrophone', grip='ParamSingingGrip';
  // Both 2.4 and 6.4 match loopAnchor. Enter at the first one to keep the bow.
  const curtainOffset=2.4, soloRelease=5.4, soloRest=-7;
  const smooth=(value)=>{const u=Math.max(0,Math.min(1,value));return u*u*(3-2*u);};
  const get=(id)=>model.getParameterValueById(getId(id));
  const set=(id,v)=>model.setParameterValueById(getId(id),v);
  const snapshot=()=>Object.fromEntries(ids.map(id=>[id,get(id)]));
  let state='idle',elapsed=0,loopElapsed=0,duration=16,restore={...contract.restPose},active=null,lastDrivenPose=null;
  let piece=null,finishAfterEnter=false,clipSeconds=0,lead=0;
  const log=[];
  function setState(next){state=next;elapsed=0;log.push({state:next});}
  function begin(doc,loop=false,offset=0){
    clipSeconds=doc.Meta.Duration-offset;
    manager.stopAllMotions();active=createMotion(doc);active.setLoop(loop);active.setOffsetTime(offset);
    active.setFadeInTime(0);active.setFadeOutTime(0);active.setEffectIds([],[]);
    manager.startMotionPriority(active,false,3);manager.updateMotion(model,0);
  }
  function transition(template,from,to,entering,kind=null,offset=0) {
    const doc=JSON.parse(JSON.stringify(template)),D=doc.Meta.Duration;
    if(contract.stagePerformance===82||kind){
      const solo=kind==='solo_line'||kind==='solo_release';
      const tail=solo&&Math.abs(to[arm])>.001?.22:0;
      const head=kind==='solo_line'?tail:0;
      // Preserve authored accents while joining the actual pose at either end.
      for(const curve of doc.Curves){
        const a=curve.Segments,id=curve.Id,first=a[1+3*Math.round(offset*doc.Meta.Fps)],last=a[a.length-1];
        const start=from[id]??first,end=to[id]??last;
        function joined(time,value){
          if(solo&&id===arm){
            if(kind==='solo_release'&&value<=soloRest)
              return soloRest+(start-soloRest)*(value-soloRest)/(first-soloRest);
            return value;
          }
          if(!entering && (id===arm||id===mic||id===grip) && first!==last)
            return end+(start-end)*(value-last)/(first-last);
          if(kind){
            const joinIn=kind==='curtain'?(id==='ParamAngleY'?1.1:3.6):.8;
            const joinOut=kind==='curtain'?2:.8;
            return value+(start-first)*(1-smooth((time-offset)/joinIn))
              +(end-last)*smooth((time-D+joinOut)/joinOut);
          }
          const u=time/D,weight=u*u*(3-2*u);
          return value+(start-first)*(1-weight)+(end-last)*weight;
        }
        if(!offset)a[1]=joined(0,a[1]);
        for(let j=2;j<a.length;j+=3){
          if(a[j]!==0&&!(solo&&a[j]===2))throw Error('Stage transition expects linear or stepped keys');
          if(a[j+1]>=offset)a[j+2]=joined(a[j+1],a[j+2]);
          a[j+1]+=head;
        }
        if(head){a[0]=head;a.unshift(0,start,0);}
        if(tail)a.push(0,D+head+tail,end);
      }
      doc.Meta.Duration+=head+tail;
      doc.Meta.TotalSegmentCount+=(Number(!!head)+Number(!!tail))*doc.Curves.length;
      doc.Meta.TotalPointCount+=(Number(!!head)+Number(!!tail))*doc.Curves.length;
      return doc;
    }
    for(const c of doc.Curves){const k=c.Id,steps=Math.round(D*30),v0=from[k]??0,v1=to[k]??0;
      c.Segments=[0,k==='ParamMicrophone'?0:v0];
      for(let i=1;i<=steps;i++){const t=i/steps;let u=t*t*(3-2*t);if(k==='ParamArmAction'||k==='ParamSingingGrip'){const time=t*D;let s=entering?(k==='ParamArmAction'?time/2.6:(time-2.4)/1.8):(k==='ParamSingingGrip'?time/1.8:(time-1.8)/2.4);s=Math.max(0,Math.min(1,s));u=s*s*(3-2*s);}if(entering&&(k==='ParamMouthForm'||k==='ParamMouthOpenY')){let s=Math.max(0,Math.min(1,(t*D-2.6)/(D-2.6)));u=s*s*(3-2*s);}c.Segments.push(k==='ParamMicrophone'?2:0,D*t,k==='ParamMicrophone'?0:v0+(v1-v0)*u);}
    }
    return doc;
  }
  function prepare(){
    restore=snapshot();restore[mic]=0;lastDrivenPose={...restore};loopElapsed=0;
  }
  function start(seconds=16){
    if(typeof seconds!=='number'||!Number.isFinite(seconds)||seconds<1||seconds>300)throw Error('durationSeconds must be 1..300');
    if(state!=='idle')return {action:'sing',state,accepted:false,reason:'busy',queued:false,alreadyRunning:true};
    prepare();duration=seconds;
    begin(transition(motionData.enter,restore,contract.loopAnchor,true));setState('enter');return {action:'sing',state,durationSeconds:duration};
  }
  function play(name){
    prepare();
    const doc=transition(motionData[name],restore,restore,true,name);
    lead=(doc.Meta.Duration-motionData[name].Meta.Duration)/2;
    piece=name;begin(doc);setState('piece');duration=clipSeconds;
  }
  function curtain(){
    finishAfterEnter=false;piece='curtain';
    begin(transition(motionData.thanks,lastDrivenPose,restore,true,piece,curtainOffset),false,curtainOffset);
    setState('piece');duration=clipSeconds;
  }
  function finishSong(){
    if(!motionData.thanks){stop();return;}
    if(state==='enter')finishAfterEnter=true;
    else if(state==='loop')curtain();
  }
  // The host resets base parameters before update(). Natural completion must use the
  // last driven pose, rather than that transient base pose. Manual stops use the same cache.
  function stop(handoff=false){
    if(state==='idle'||state==='exit'||(handoff&&(piece||finishAfterEnter)))return {action:'sing',state};
    const from=lastDrivenPose||snapshot(),solo=piece==='solo_line';
    piece=null;finishAfterEnter=false;
    if(solo&&elapsed>=soloRelease+lead){
      const time=elapsed;setState('exit');elapsed=time;
      return {action:'sing',state};
    }
    if(solo&&from[arm]<=soloRest){
      begin(transition(motionData.solo_line,from,restore,false,'solo_release',soloRelease),false,soloRelease);
    }else begin(transition(motionData.exit,from,restore,false));
    setState('exit');return {action:'sing',state};
  }
  function reset(){manager.stopAllMotions();active=null;lastDrivenPose=null;piece=null;finishAfterEnter=false;setState('idle');for(const id of ids)set(id,restore[id]);set('ParamMicrophone',0);return {action:'sing',state};}
  function update(dt,sustain=false){
    if(!Number.isFinite(dt)||dt<0)throw Error('dt must be finite and nonnegative');
    let remaining=dt;
    // Consume each boundary at its exact time, including several phases in one tick.
    // Any time after exit belongs to the ordinary motion, not to the finished action.
    while(state!=='idle'){
      const limit=state==='loop'?(sustain?Infinity:duration):clipSeconds;
      const step=Math.min(remaining,Math.max(0,limit-elapsed));
      manager.updateMotion(model,step);elapsed+=step;remaining=Math.max(0,remaining-step);
      if(state==='loop')loopElapsed=elapsed;
      if(contract.stagePerformance!==82)set('ParamMicrophone',state==='loop'?1:0);lastDrivenPose=snapshot();
      if(elapsed>=limit-1e-9){
        if(state==='enter'){
          if(finishAfterEnter)curtain();
          else {setState('loop');begin(motionData.loop,true);set('ParamMicrophone',1);lastDrivenPose=snapshot();}
        }
        else if(state==='loop')stop();
        else reset();
      }else break;
      if(remaining<=1e-12)break;
    }
    return remaining;
  }
  function dispatch(request){if(!request||request.action!=='sing')throw Error('Unsupported action');if(request.command==='start')return start(request.durationSeconds??16);if(request.command==='stop')return stop();throw Error('command must be start or stop');}
  return {start,play,stop,finishSong,reset,update,dispatch,get state(){return state},get status(){return {state,piece,elapsed,loopElapsed,durationSeconds:duration}},log};
}
