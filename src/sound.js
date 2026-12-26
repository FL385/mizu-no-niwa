import clack from './audio/clack.mp3';
import {smooth} from './core.js';

import umi from './audio/umi.mp3';
import stream from './audio/stream.mp3';
import night from './audio/night.mp3';
import temple from './audio/temple.mp3';
import niwa from './audio/niwa.mp3';
import glass from './audio/glass.mp3';
import step from './audio/step.mp3';
import neko from './audio/neko.mp3';
import duck from './audio/duck.mp3';
import vend from './audio/vend.mp3';
import letter from './audio/letter.mp3';

const assets={clack,umi,stream,night,temple,niwa,glass,step,neko,duck,vend,letter};
const jitter=(a=1,b=1)=>a+Math.random()*(b-a);
const choose=a=>a[Math.floor(Math.random()*a.length)];
const clip=x=>Math.min(1,Math.max(-1,x));
function bytes(data){
  const s=atob(data.slice(data.indexOf(',')+1)),array=new Uint8Array(s.length);
  for(let i=0;i<s.length;i++)array[i]=s.charCodeAt(i);
  return array.buffer;
}
export function audioEngine() {
  let ctx,main,well,music,nature,muted=false,score=true,active=false;
  let clips={},ready=false,chosen=false;
  const levels={},last={};let pending=[];
  const wades=[[.051,.85],[1.034,1.09],[2.658,1.186],[4.199,.839]];
  function fade(){
    if(!ctx)return;
    main.gain.setTargetAtTime(muted?0:.88,ctx.currentTime,.055);
    music.gain.setTargetAtTime(score?.398:0,ctx.currentTime,.242);
    nature.gain.setTargetAtTime(score?.481:.93,ctx.currentTime,.327);
  }
  function init(){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    ctx=new Audio({latencyHint:'interactive'});
    main=ctx.createGain();music=ctx.createGain();nature=ctx.createGain();
    main.gain.value=0;
    music.gain.value=score?.398:0;
    nature.gain.value=score?.481:.93;
    const compressor=ctx.createDynamicsCompressor();
    compressor.threshold.value=-9;compressor.ratio.value=3;compressor.knee.value=6;
    compressor.attack.value=.006;compressor.release.value=.17;
    main.connect(compressor).connect(ctx.destination);
    music.connect(main);nature.connect(main);
    // Short, quiet early reflections corresponding to facing stone walls.
    well=ctx.createGain();well.gain.value=.15;
    for(let i=0;i<3;i++){
      const delay=ctx.createDelay(.21);delay.delayTime.value=[.023,.058,.093][i];
      const damp=ctx.createBiquadFilter();damp.type='lowpass';damp.frequency.value=3800-i*670;
      const tap=ctx.createGain();tap.gain.value=.67-i*.19;
      const pan=ctx.createStereoPanner();pan.pan.value=[-.66,.54,.18][i];
      well.connect(delay).connect(damp).connect(tap).connect(pan).connect(main);
    }
    fade();
    Promise.all(Object.entries(assets).map(async([key,v])=>{
      try{clips[key]=await ctx.decodeAudioData(bytes(v));}
      catch(e){console.warn('Audio unavailable:',key,e.message);}
    })).then(()=>{
      ready=true;
      for(let k of ['umi','niwa','night','stream']){
        const v=ctx.createGain();
        v.gain.value=k==='umi'||k==='niwa'?1:0;
        v.connect(k==='umi'?music:nature);
        levels[k]=v;
        if(!clips[k])continue;
        const o=ctx.createBufferSource();o.buffer=clips[k];o.loop=true;o.connect(v);o.start(0);
      }
      for(let run of pending)run();
      pending=[];
    });
  }
  function unlock(){
    if(!ctx)init();
    if(!ctx)return;
    active=true;
    if(ctx.state!=='running'&&!muted)ctx.resume().catch(()=>{});
  }
  function sample(key,gain,pan=0,start=0,duration=30,rate=1,delay=0){
    if(!ctx||muted||!active||document.hidden)return;
    if(!ready){if(pending.length<5)pending.push(()=>sample(key,gain,pan,start,duration,rate,delay));return;}
    if(!clips[key])return;
    let time=ctx.currentTime+delay;
    const o=ctx.createBufferSource(),gainNode=ctx.createGain(),p=ctx.createStereoPanner();
    o.buffer=clips[key];o.playbackRate.value=rate;
    let length=Math.min(duration,Math.max(0,o.buffer.duration-start)) / rate;
    if(length<.02)return;
    p.pan.value=clip(pan);
    gainNode.gain.setValueAtTime(.0001,time);
    gainNode.gain.linearRampToValueAtTime(gain,time+.009);
    gainNode.gain.setValueAtTime(gain,time+Math.max(.01,length-.067));
    gainNode.gain.linearRampToValueAtTime(0,time+length);
    o.connect(gainNode).connect(p);p.connect(main);p.connect(well);
    o.start(time,start);o.stop(time+length);
    o.onended=()=>{o.disconnect();gainNode.disconnect();p.disconnect()};
  }
  function allowed(name,interval){
    if(!ctx||!active||muted)return false;
    if(ctx.currentTime-(last[name]??-100)<interval)return false;
    last[name]=ctx.currentTime;return true;
  }
  function splash(strength,pan=0){
    if(!allowed('splash',.131))return;
    let [start,len]=choose(wades);
    sample('step',.77*Math.pow(strength,.77),pan,start,len,jitter(.84,1.13));
  }
  function drop(strength,pan){
    if(!allowed('drops',.134))return;
    sample('step',.7*strength,pan,.247,.326,jitter(1.25,1.64));
  }
  return {
    unlock,drop,splash,
    ambience({x,z},tint,flow=1){
      if(!ready||!ctx||!allowed('mix',.086))return;
      const river=smooth((20-Math.hypot(x+30.5,z+34))/16)*flow;
      const brook=smooth((10-Math.hypot(x+39,z+11))/8)*.34;
      const night=tint.y+.36*tint.x,water=Math.max(river,brook);
      const blend={
        niwa:(1-.41*water)*(1-.93*night)*.839,
        night:night*.35,stream:.817*water
      };
      for(let [key,vol] of Object.entries(blend))levels[key]?.gain.setTargetAtTime(vol,ctx.currentTime,.41);
    },
    shrine(p){if(allowed('bronze',1.24))sample('temple',.8,p,0,6.69,.754,.122);},
    clack(p,s){if(allowed('bamboo',.816))sample('clack',s*.81,p,0,.292,1.01);},
    walk(s,p){if(allowed('step',.227)){let [a,d]=choose(wades);sample('step',.346*s,p,a,d,jitter(.83,1.071))}},
    cat(p){if(allowed('cat',.864)){chosen=!chosen;sample('neko',.594,p,chosen?.009:1.238,.863,jitter(.943,1.04));}},
    ice(p){if(allowed('ice',.4)){sample('glass',.52,p,.035,.572,1.45);sample('step',.219,p,.174,.347,1.142,.168);}},
    crank(p){if(allowed('crank',1.14))sample('vend',.862,p,.08,.904,1.277);},
    coin(p){if(allowed('coin',1.49))sample('vend',1.16,p,.02,1.982,jitter(.951,1.03));},
    open(p){if(allowed('open',.88))sample('vend',.783,p,1.271,.626,1.073);},
    letter(p){if(allowed('letter',.924))sample('letter',.772,p,.016,2.046,1.083);},
    bell(p,level){if(allowed('bell',.55))sample('glass',1.163*level,p,0,level===1?4.954:2.275,jitter(.89,1.078));},
    duck(p){if(allowed('duck',.51))sample('duck',.327,p,Math.random()>.4?0:1.01,.73,jitter(.89,1.1));},
    setMusic(v){score=v;fade();},
    get music(){return score;},
    mute(v=true){muted=v;if(!muted)unlock();fade();},
    get muted(){return muted;},
    get started(){return active;},
    pause(v){
      if(!ctx)return;
      if(v)ctx.suspend().catch(()=>{});
      else if(active&&!muted)ctx.resume().catch(()=>{});
    },
    status(){return {active,ready,score,muted,decoded:Object.keys(clips),state:ctx?.state};}
  };
}
