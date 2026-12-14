// @ts-check
import * as T from 'three';
import {batch,gantry,tractor,forklift,vessel,yard,sorter,lastMile} from './terminal.js';
const mix=T.MathUtils.lerp;
const QUAY=.033,DECK=1.55,BED=1.368,HEIGHT=2.594,FLOOR=.132,BERTH=-9.3;
const CAR=2.49,OFFSET=1.69,RAIL=1.083;
const pick=7+OFFSET,inside=CAR+OFFSET;

/** @param {number} x */
const clamp=x=>Math.max(0,Math.min(1,x));
/** @param {number} x */
function ramp(x){const q=clamp(x);return q*q*(3-2*q);}

/** Position is evaluated from absolute film time. No stateful attachment changes.
 * @param {number} t */
export function motionAt(t){
  /** @param {number} a @param {number} b */
  const e=(a,b)=>ramp((t-a)/(b-a));
  const pickup=e(8,9.14), store=e(12.08,12.87), unpack=e(61.04,62.13);
  const inbound=11.37-(11.37-pick)*e(5.77,7.93)-(pick-inside)*e(9.11,12.09)+9*e(13,16.2);
  const outbound=pick-(pick-inside)*e(58.41,61)+(pick-inside)*e(62.14,64.86);
  const u=clamp((t-20.53)/4.09),v=clamp((t-41.94)/3.94);
  const trolley=BERTH*(ramp(u)-ramp(v));
  // The load trails the accelerating trolley and settles before the locks release.
  const lag=.19*(Math.sin(2*Math.PI*u)*Math.sin(Math.PI*u)-Math.sin(2*Math.PI*v)*Math.sin(Math.PI*v));
  const ship=t<33?-21*clamp((t-28.5)/4.5)**2:21*clamp((38.16-t)/5.16)**2;
  const truck=14*(1-e(35,41.2))-68*e(49,56.14);
  const lift=e(18.11,20.68),land=e(24.58,26.83),lift2=e(39.97,42.08),drop=e(45.82,47.72);
  const carry=QUAY+4.7*(1-e(.69,4.49))+(7.6-QUAY)*lift+(DECK-7.6)*land+(7.6-DECK)*lift2+(BED-7.6)*drop;
  const atSea=t>=26.83&&t<=39.97;
  const x=atSea?ship:t>=47.72?truck:0;
  const z=trolley+lag;
  const rise=5.9*(e(4.88,7.23)-e(15.21,17.84))+4.69*(e(27.16,29.32)-e(37.52,39.64))+6.24*e(48.06,50.29);
  const lock=1-e(4.51,4.87)+e(17.84,18.11)-e(26.83,27.16)+e(39.64,39.97)-e(47.72,48.06);
  const door=e(4.95,6.97)-e(14.78,16.62)+e(56.16,58.31);
  const pX=t<8?7:t<=12.87?inbound-OFFSET:t<=61?x+CAR:outbound-OFFSET-68;
  const pY=t<13?QUAY+.516*pickup-(.516-FLOOR)*store:carry+FLOOR+.32*unpack-(BED+FLOOR+.32-QUAY)*e(64.92,66.21);
  const liftBox=e(66,67.07),bridge=e(67.13,68.51),lower=e(68.51,69.12);
  const packageX=pX+3.61*bridge;
  const packageY=pY+1.012+1.046*liftBox-(QUAY+1.012+1.046-RAIL)*lower;
  const van=14.49+30*e(75.54,80.52);
  const packageZ=z+3.3*bridge+12.31*e(69.22,74.14)+van-14.49;
  const gripY=4.41-3.025*e(65.03,66)+1.046*liftBox-(QUAY+1.012+1.046-RAIL)*lower+1.8*e(69.12,69.89);
  return {van,shutter:e(74.18,75.5)-e(80.65,82),inbound,outbound,forkY:QUAY+.516*pickup-(.516-FLOOR)*store-.02*e(12.87,13.02),
    fork2Y:QUAY+(BED+FLOOR-QUAY)*e(56.28,58.19)+.32*unpack-(BED+FLOOR+.32-QUAY)*e(64.92,66.21),
    pX,pY,packageX,packageY,packageZ,gripY,bridge,lock,ship,truck,trolley,lag,door,x,z,carry,rise};
}

// time, target xyz, camera offset xyz. Local offsets switch only under the opaque map.
/** @type {number[][]} */
const keys=[
 [0,0,6.03,0, 6.2,-2.3,12],
 [3,0,3.72,0, 6.76,2.19,14.7],
 [4.9,1.38,1.51,0, 7.24,3.34,13],
 [7,7.92,1.07,0, 2.47,2.28,9.14],
 [8.6,7.46,.916,0, -2.41,1.37,6.65],
 [10.5,5.39,1.34,0, 1.7,2.02,7.92],
 [12.4,3.35,1.21,0, 5.95,2.138,5.83],
 [14,3.36,1.32,0, 7.28,1.58,4.91],
 [16,1.32,2.11,0, 7.87,3.202,10.33],
 [17.9,0,2.51,0, 4.71,2.741,9.42],
 [19,0,4.54,0, 3.54,3.9,14.42],
 [20.8,0,8.7,-1.46, -3.86,1.19,25.89],
 [22.33,0,9.72,-4.86, -25.4,6.98,43.12],
 [24,0,8.03,-8.87, -8.71,1.84,22.87],
 [26.82,0,3.27,-9.3, -2.4,4.47,12.25],
 [28.2,0,3.44,-9.3, -4.31,5.14,15.63],
 [30.3,1.8,3.11,-11, -6.02,8,31],
 [32.4,4,2,-11.93, -6.99,26,41.04],
 [33.8,4,2,-11.93, 6.99,39,24.04],
 [36.4,4,2,-11.93, 9,8.13,35],
 [38.5,0,4.6,-9.3, 5.57,5.61,12.14],
 [39.85,0,3.93,-9.3, 3.92,3.55,9.14],
 [42,0,8.28,-8.57, 7.53,1.6,19.29],
 [43.8,0,8.62,-5.1, 20.64,4.424,34.79],
 [45.62,0,6.74,-.17, 9.36,5.15,22.81],
 [47.67,-1.48,2.94,0, 5.12,3.86,14.5],
 [49,-1.81,2.46,0, 1.842,1.492,15.46],
 [51.3,-1.78,2.24,0, -6.26,1.182,16.56],
 [53.37,-1.77,2.1,0, -.35,1.105,15.35],
 [55.71,-.35,2.14,0, 10.26,2.9,11.46],
 [57.34,2.13,2.6,0, 7.49,.62,3.38],
 [58.3,2.84,2.54,0, 5.41,.51,.63],
 [59.6,4.63,2.39,0, 3.11,2.62,8.655],
 [61.3,3.23,2.39,0, 4.268,2.56,6.72],
 [63,3.91,2.51,0, 1.5,2.23,8.91],
 [64.72,6.82,1.97,0, -3.41,2.16,8.62],
 [66,7.24,1.634,0, -1.43,1.32,6.754],
 [67.23,7.65,2.02,0, 1.04,1.645,7.31],
 [68.77,10.43,1.49,0, 4.91,2.1,2.93],
 [69.6,10.61,1.29,0, 4.08,1.96,1.74],
 [71,10.61,1.49,0, 5.26,1.46,.64],
 [72.4,10.61,1.27,0, 4.15,1.632,-3.46],
 [74.12,10.61,1.58,0, .41,1.035,-6.44],
 [75.53,10.61,1.79,.61, 4.88,2.04,-7.92],
 [77.92,10.61,1.84,1.94, 11.56,1.74,-.74],
 [80.15,10.61,2.44,1.9, 10.42,2.01,-7.85],
 [81.35,10.61,2.04,.14, 2.82,1.64,-6.817],
 [82.71,10.61,1.265,0, 0,.413,-2.48],
];
/** Monotone Hermite spline through camera keyframes.
 * @param {number} t */
function view(t){
  let i=0;
  while(i<keys.length-2&&t>keys[i+1][0])i++;
  const a=keys[i],b=keys[i+1],dt=b[0]-a[0],u=clamp((t-a[0])/dt);
  return a.map((v,k)=>{
    /** @param {number} j */
    function slope(j){
      if(j<1||j>=keys.length-1)return 0;
      const l=keys[j-1],mid=keys[j],r=keys[j+1];
      const p=(mid[k]-l[k])/(mid[0]-l[0]),q=(r[k]-mid[k])/(r[0]-mid[0]);
      return p*q>0?2*p*q/(p+q):0;
    }
    return mix(v,b[k],ramp(u))+u*(1-u)*dt*((1-u)*slope(i)-u*slope(i+1));
  });
}

/** @param {T.Scene} scene @param {T.DirectionalLight} sun @param {T.Group} model
 * @param {T.Group[]} doors @param {T.Group} pallet @param {T.Group} carton */
export function terminal(scene,sun,model,doors,pallet,carton){
  const world=new T.Group();scene.add(world,pallet,carton,sun.target);
  const fog=new T.Fog(0xe8edf0,20,76);scene.fog=fog;
  const crane=gantry(world),ship=vessel(world),truck=tractor(world);
  const loader=forklift(world),receiver=forklift(world),line=sorter(world),van=lastMile(world);
  yard(world);
  const copies=new Map();
  for(const unit of [model,carton,pallet,crane.spread]){
    unit.traverse(obj=>{
      if(obj instanceof T.Mesh){
        obj.castShadow=obj.receiveShadow=true;
        if(unit===model||unit===crane.spread){
          if(!copies.has(obj.material))copies.set(obj.material,obj.material.clone());
          obj.material=copies.get(obj.material);obj.material.fog=false;
        }
      }
    });
  }
  batch(world);batch(model);batch(pallet);batch(carton);
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:.5,far:81});
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.mapSize.set(1536,1536);sun.shadow.bias=-.00015;sun.shadow.normalBias=.019;
  const aim=new T.Vector3(),offset=new T.Vector3();
  /** @param {number} t @param {number} seconds @param {T.PerspectiveCamera} camera @param {number} w @param {number} h */
  return (t,seconds,camera,w,h)=>{
    const m=motionAt(t),intro=1-ramp((t-.3)/3.6),mobile=w/h<=.94;
    const fade=ramp((t-1.1)/2.42);
    sun.shadow.intensity=fade;
    const sway=.018*Math.sin(seconds*.94)*intro;
    fog.color.set(0xf6f7f9).lerp(new T.Color(0xe5ebee),fade);
    model.position.set(m.x,m.carry+HEIGHT/2,m.z+sway);
    doors[0].rotation.y=m.door*4.69;doors[1].rotation.y=-m.door*4.69;
    crane.set(m.trolley,m.carry+HEIGHT+m.rise,m.lock,m.lag+sway);
    ship.position.set(5.09+m.ship,-.65,BERTH-2.63);
    truck.g.position.set(m.truck,0,0);
    truck.g.visible=t>=33;
    loader.g.position.set(m.inbound,0,0);loader.fork.position.y=m.forkY;
    loader.g.visible=t<32;
    const turn=1-ramp((t-54.65)/3.65);
    receiver.g.position.set(m.outbound-68+turn*8+3*ramp((t-66.2)/1.86),0,turn*turn*7);
    receiver.g.rotation.y=-Math.atan(1.75*turn);
    receiver.fork.position.y=m.fork2Y;
    for(const unit of [loader,receiver,truck])for(const wheel of unit.wheels)wheel.rotation.z=-unit.g.position.x/wheel.position.y;
    pallet.position.set(m.pX,m.pY,m.z);carton.position.set(m.packageX,m.packageY,m.packageZ);
    line.slider.position.x=3.61*m.bridge;
    line.bridge.position.z=3.3*m.bridge;
    line.head.position.y=m.gripY-line.slider.position.y-line.bridge.position.y;
    line.rod.scale.y=Math.max(.01,-line.head.position.y-.22);
    line.rod.position.y=-line.rod.scale.y*.5;
    line.laser.visible=Math.abs(m.packageZ-6.81)<.55;
    line.ray.visible=t>69.2&&m.packageZ<7.37;
    line.lamp.visible=m.packageZ>6.81;
    van.g.position.z=m.van;
    van.shutter.scale.y=.04+.96*m.shutter;
    for(const w of van.wheels)w.rotation.z=-m.van/w.position.y;
    const [,x,y,z,ox,oy,oz]=view(t);
    const follow=t>48?m.truck:t>27&&t<39?m.ship:0;
    aim.set(x+follow,y,z+m.packageZ*ramp((t-66.9)/1.4));
    offset.set(ox,oy,oz);
    const aspect=w/h;
    const wide=ramp((t-19)/2)*(1-ramp((t-22.5)/2.8))+ramp((t-40)/2)*(1-ramp((t-44)/2.8));
    const expand=Math.max(1.26,Math.min(3.5-wide*1.8,1.51/aspect));
    offset.multiplyScalar(expand);
    fog.near=fade*(offset.length()+4);
    fog.far=fog.near+1+fade*51;
    if(intro>0){
      const distance=Math.max(7.34/(aspect*(mobile?.87:.556)),mobile?11.4:7.65)/.5735;
      const yaw=.53+.014*Math.sin(seconds*.87),tilt=-.17;
      offset.lerp(new T.Vector3(Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt),Math.cos(yaw)*Math.cos(tilt)).multiplyScalar(distance),intro);
      aim.y=mix(aim.y,m.carry+1.30,intro);
    }
    camera.position.copy(aim).add(offset);
    camera.lookAt(aim);
    camera.setViewOffset(w,h,mobile?0:-.172*w*intro,((mobile?-.174:.012)*intro+.092*(1-intro))*h,w,h);
    sun.target.position.copy(aim);
    sun.position.set(aim.x-13,aim.y+26,aim.z+15);
  };
}
