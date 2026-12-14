// @ts-check
import * as T from 'three';
import {terminal} from './route.js';

/** @param {number} t @param {number} a @param {number} b */
export function ease(t,a,b) {
  const x = Math.min(1,Math.max(0,(t-a)/(b-a)));
  return x*x*(3-2*x);
}

/** @param {number} width @param {number} height @param {(ctx:CanvasRenderingContext2D)=>void} paint */
function texture(width,height,paint) {
  const surface = document.createElement('canvas');
  surface.width=width; surface.height=height;
  const ctx=surface.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');
  paint(ctx);
  const map = new T.CanvasTexture(surface);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  return new T.MeshStandardMaterial({map,roughness:.56,metalness:.04});
}

/** Printed enamel, edge shadows and a repeatable worn finish. */
function enamel() {
  return texture(2048,768,ctx=>{
    const color=ctx.createLinearGradient(0,0,0,768);
    for(const [offset,tint] of /** @type {[number,string][]} */ ([
      [0,'#a86300'],[.022,'#ffb900'],[.09,'#ffce0d'],[.55,'#ffc509'],[.96,'#fbb203'],[1,'#c97a00']
    ])) color.addColorStop(offset,tint);
    ctx.fillStyle=color; ctx.fillRect(0,0,2048,768);
    ctx.fillStyle='#121315';
    ctx.save();
    ctx.translate(1010,524);ctx.transform(1.15,0,-.23,1,0,0);
    ctx.textAlign='center';ctx.lineWidth=9;ctx.strokeStyle='#121315';
    ctx.font='900 388px "Onest",Arial,sans-serif';
    ctx.letterSpacing='-23px';
    ctx.strokeText('EMEX',-28,0);ctx.fillText('EMEX',-28,0);
    ctx.restore();
    ctx.font='bold 26px monospace';ctx.fillText('EMXU  204 621  3',1600,59);
    ctx.font='bold 18px monospace';ctx.fillText('22G1',1600,87);
    ctx.fillRect(46,600,115,91);
    ctx.fillStyle='#ffd120';ctx.fillText('IC  87',59,625);
    ctx.fillText('2.6 M',59,651);ctx.fillText("8' 6\"",59,677);
    for(let i=0;i<7;i++){ctx.fillStyle='#221d16';ctx.fillRect(1800+i*23,698,12,31);}
    let seed=1221;
    const random=()=> (seed=seed*16807%2147483647)/2147483647;
    for(let i=0;i<32000;i++){
      const x=random()*2048, y=random()*768;
      ctx.fillStyle=random()>.5?'#4b23001c':'#fff3d023';
      ctx.fillRect(x,y,random()*2,random()*(y>730||y<30?12:3));
    }
  });
}

/** A single continuous sheet. UVs follow the folded steel, including the lettering. */
function wall() {
  const geo=new T.BufferGeometry();
  const vertices=[],uv=[],index=[];
  const count=22;
  for(let i=0;i<count;i++) {
    for(const [a,b,z,w] of [[0,.21,0,0],[.21,.34,0,.05],[.34,.76,.05,.05],[.76,.89,.05,0],[.89,1,0,0]]){
      const u=(i+a)/count,v=(i+b)/count, left=6.5*(u-.5),right=6.5*(v-.5),k=vertices.length/3;
      vertices.push(left,-1.2,z,left,1.2,z,right,-1.2,w,right,1.2,w);
      uv.push(u,0,u,1,v,0,v,1);
      index.push(k,k+2,k+1,k+1,k+2,k+3);
    }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(index);geo.computeVertexNormals();
  const panel=new T.Mesh(geo,enamel());
  panel.position.z=1.15;
  return panel;
}

/** @param {HTMLCanvasElement} canvas */
export function freight(canvas) {
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});
  if(!gl) throw new Error('WebGL2 unavailable');
  const renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true});
  const scene=new T.Scene(), camera=new T.PerspectiveCamera(32,1,.035,120);
  const model=new T.Group();
  scene.add(model);model.add(wall());
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  camera.far=220;camera.near=.14;
  const key=new T.DirectionalLight(0xfffcf6,2.48);
  key.position.set(-3,5,6);
  const edge=new T.DirectionalLight(0xfff6df,1.6);
  edge.position.set(4,4,-2);
  scene.add(new T.HemisphereLight(0xfffaff,0x998878,1.88),key,edge);
  const lamp=new T.PointLight(0xffcf87,0,6,1.5);
  lamp.position.set(2,.8,0);model.add(lamp);

  /** @param {number} color @param {number} [metalness] */
  const paint=(color,metalness=.08)=>new T.MeshStandardMaterial({color,metalness,roughness:.47});
  const gold=paint(0xffbc00), amber=paint(0xca7c03), iron=paint(0x34373a,.38),
        rubber=paint(0x181817),steel=paint(0xa6a8a7,.48),silver=paint(0xeeeeea,.23),ink=paint(0x0a0907);
  const unit=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,14);
  /** @param {T.Group} parent @param {T.Material} mat @param {number} x @param {number} y @param {number} z
   * @param {number} w @param {number} h @param {number} d @param {T.BufferGeometry} [geo] */
  function solid(parent,mat,x,y,z,w,h,d,geo=unit){
    const mesh=new T.Mesh(geo,mat);
    mesh.scale.set(w,h,d);mesh.position.set(x,y,z);parent.add(mesh);
    return mesh;
  }
  const label=texture(512,320,c=>{
    c.fillStyle='#ffc20c';c.fillRect(0,0,512,320);c.fillStyle='#17130c';
    c.font='bold 43px monospace';c.fillText('EMXU 204621 3',20,55);c.fillText('22G1',20,108);
    c.font='bold 27px monospace';
    ['MAX. GR.   30 480 KG','TARE        2 180 KG','NET        28 300 KG','CU. CAP.     33.2 M3'].forEach((s,i)=>c.fillText(s,20,170+40*i));
  });
  const brand=texture(512,160,c=>{
    c.fillStyle='#ffc600';c.fillRect(0,0,512,160);
    c.font='900 134px Onest,Arial,sans-serif';c.fillStyle='#101010';c.transform(1,0,-.2,1,0,0);
    c.fillText('EMEX',72,127,402);
  });
  /** @type {T.Group[]} */
  const doors=[];
  for(const s of [-1,1]){
    solid(model,iron,0,s*1.214,0,6.52,.09,2.32);
    solid(model,rubber,0,0,s*1.105,6.5,2.36,.05);
    for(const v of [-1,1]){
      solid(model,gold,0,v*1.215,s*1.19,6.56,.135,.105);
      solid(model,amber,0,v*1.151,s*1.19,6.52,.018,.108);
      solid(model,gold,s*3.284,v*1.216,0,.136,.135,2.35);
      solid(model,gold,v*3.25,0,s*1.177,.165,2.53,.162);
      for(const k of [-1,1]){
        solid(model,gold,v*3.25,k*1.214,s*1.177,.193,.163,.193);
        solid(model,rubber,v*3.25,k*1.214,s*1.275,.055,.01,.042,round).rotation.x=Math.PI/2;
        solid(model,ink,v*3.347,k*1.214,s*1.177,.045,.01,.053,round).rotation.z=Math.PI/2;
      }

    }
    const hinge=new T.Group(), door=new T.Group();
    hinge.position.set(3.46,0,1.33*s);
    door.position.set(-.14,0,-.245*s);
    hinge.add(door);model.add(hinge);doors.push(hinge);
    solid(door,rubber,-.045,0,-s*.543,.085,2.29,1.084);
    solid(door,gold,.002,0,-s*.543,.04,2.235,1.032);
    for(const y of [-.96,-.59,-.22,.15,.52,.89]){
      solid(door,amber,.023,y,-s*.54,.014,.193,.97);
      solid(door,gold,.036,y-.008,-s*.54,.03,.162,.952);
    }
    for(const y of [-.91,-.32,.32,.91]){
      solid(door,steel,.064,y,-s*.04,.052,.081,.23);
      solid(door,iron,.067,y,s*.066,.036,.155,.036,round);
    }
    for(const z of [-s*.206,-s*.9]){
      solid(door,steel,.085,0,z,.028,2.38,.028,round);
      solid(door,silver,.109,0,z,.006,2.29,.006,round);
      for(const y of [-1.128,-.68,.04,.68,1.128]){
        solid(door,iron,.07,y,z,.054,.088,.114);
        solid(door,steel,.092,y,z,.04,.07,.04,round);
      }
      solid(door,iron,.12,-.45,z-s*.107,.053,.047,.278);
      solid(door,steel,.148,-.437,z-s*.107,.02,.018,.28);
    }
    solid(door,s===1?brand:label,.057,.665,-s*.55,.012,s===1?.188:.38,.607);
  }
  solid(model,iron,-3.27,0,0,.07,2.4,2.37);
  solid(model,gold,-3.309,0,0,.016,2.32,2.23);
  for(let n=-5;n<=5;n++)solid(model,amber,-3.325,0,n*.192,.031,2.25,.084);
  for(let i=-11;i<=11;i++) {
    solid(model,iron,i*.28,-1.263,0,.071,.067,2.3);
    for(const s of [-1,1])solid(model,iron,i*.28,0,s*1.066,.07,2.4,.08);
  }
  for(const x of [-2,-1,1,2]) solid(model,rubber,x,-1.215,1.245,.23,.075,.012);
  const board=paint(0x97704b),tape=paint(0xba9762);
  const sticker=texture(256,150,c=>{
    c.fillStyle='#f1f1ed';c.fillRect(0,0,256,150);
    c.fillStyle='#141414';c.font='bold 24px monospace';c.fillText('EMEX  /  22G1',15,33);
    for(let i=0;i<57;i++)c.fillRect(15+i*4,46,1+(i*7%5)%3,65);
    c.font='18px monospace';c.fillText('204 621  3',15,135);
  });
  for(const s of [-1,1]){
    for(let i=0;i<6;i++){
      const y=-1+i*.35;
      solid(model,board,.3,y,.49*s,1.32,.341,.968);
      solid(model,tape,.966,y,.49*s,.014,.341,.105);
      solid(model,sticker,.97,y,.24*s,.015,.113,.19);
    }
  }
  const pallet=new T.Group(),carton=new T.Group();
  const wood=paint(0xc3915c);
  for(const z of [-.552,0,.552])solid(pallet,wood,0,.062,z,1.27,.124,.111);
  for(let j=-3;j<=3;j++)solid(pallet,wood,j*.189,.15,0,.166,.052,1.24);
  for(let j=0;j<3;j++){
    const y=.311+j*.278;
    solid(pallet,board,0,y,0,1.153,.27,1.152);
    solid(pallet,tape,0,y,.582,.115,.268,.012);
    solid(pallet,sticker,-.32,y,.582,.294,.152,.013);
    solid(pallet,tape,.582,y,0,.012,.268,.115);
  }
  solid(carton,gold,0,.17,0,1.1,.34,1.1);
  solid(carton,brand,.555,.17,0,.012,.33,1.08);
  solid(carton,brand,0,.17,.555,1.08,.33,.012);
  solid(carton,sticker,.1,.346,-.21,.24,.012,.31);
  const animate=terminal(scene,key,model,doors,pallet,carton);
  let width=0,height=0;
  /** @param {number} t @param {number} seconds */
  return function render(t,seconds){
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(w===0||h===0)return;
    if(w!==width||h!==height){
      width=w;height=h;
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(2500000/(w*h))));
      renderer.setSize(w,h,false);
    }
    animate(t,seconds,camera,w,h);
    lamp.intensity=3.8*(ease(t,4.91,6.6)-ease(t,15.22,16.67)+ease(t,56.3,58));
    renderer.render(scene,camera);
  };
}
