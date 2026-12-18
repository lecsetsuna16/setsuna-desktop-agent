// One hand rub per worry episode. Emotion-only replies have no intensity signal.
export function createWorryIdle(){
  let strength=null, consumed=false, away=3, quiet=0, worriedFor=0;
  function reset(){strength=null;consumed=false;away=3;quiet=worriedFor=0;}
  return {
    reset,
    select(motion, intensity){
      strength=intensity;
      if(['worry_rub','comfort','hug'].includes(motion))consumed=true;
    },
    afterReply(){
      if(consumed||(strength===null?worriedFor<11:strength<.78))return false;
      strength=strength??.78;quiet=0;
      return true;
    },
    tick(dt, worried, free){
      if(!worried){
        quiet=0;away+=dt;
        if(away>=2.5)reset();
        return false;
      }
      away=0;worriedFor+=dt;
      quiet=free?quiet+dt:0;
      if(consumed||!free||(strength!==null&&strength<.78)||quiet<(strength===null?11:2.6))return false;
      consumed=true;
      return true;
    }
  };
}

// -19 is exactly the arms-down drawing. An interrupted rubbing stroke comes to rest
// along its contact line without running the arm through any unrelated gesture.
export function rubRelease(arm){
  return releaseSteps(arm<=-18.4&&arm>=-19.6?[[arm,-19,.28]]:[]);
}

export function hugRelease(arm){
  if(arm>-21)return releaseSteps([]);
  const travel=Math.max(0,-arm-21);
  // Travel continuously back through the same opacity keys when a turn interrupts a hug.
  const legs=[];
  if(travel>1)legs.push([arm,-22,.22+.23*(travel-1)]);
  const remaining=Math.min(travel,1);
  if(remaining>0)legs.push([-21-remaining,-21,.75*remaining]);
  return releaseSteps(legs);

}

function releaseSteps(legs){
  let time=0;
  return function step(dt){
    time+=dt;
    while(legs.length){
      const [from,to,span]=legs[0];
      if(time<span){
        const t=time/span;
        return from+(to-from)*t*t*(3-2*t);
      }
      time-=span;legs.shift();
    }
    return null;
  };
}
