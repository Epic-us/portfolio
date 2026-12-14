// @ts-check
import * as T from 'three';

/** @typedef {number|T.Material} Finish */
const yellow=0xffbf05, dark=0x202931, black=0x13191e, white=0xf1f3f4, steel=0x84919a, glass=0x254254;
const box=new T.BoxGeometry(), cylinder=new T.CylinderGeometry(1,1,1,24);
const ring=new T.TorusGeometry(1,.135,8,32);
const up=new T.Vector3(0,1,0);
const materials=/** @type {Map<number,T.Material>} */(new Map());
/** @param {Finish} color */
function mat(color){
  if(typeof color!=='number')return color;
  let material=materials.get(color);
  if(!material){
    material=new T.MeshStandardMaterial({color,roughness:color===glass?.21:.66,metalness:color===steel?.35:.04});
    materials.set(color,material);
  }
  return material;
}
/** @param {T.Object3D} parent @param {number} [x] @param {number} [y] @param {number} [z] */
function group(parent,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;
}
/** @param {T.Object3D} g @param {Finish} color @param {number} x @param {number} y @param {number} z
 * @param {number} w @param {number} h @param {number} d @param {T.BufferGeometry} [shape] */
function part(g,color,x,y,z,w,h,d,shape=box){
  const m=new T.Mesh(shape,mat(color));
  m.position.set(x,y,z);m.scale.set(w,h,d);
  m.castShadow=m.receiveShadow=true;g.add(m);return m;
}
/** @param {T.Group} g @param {Finish} color @param {number[]} a @param {number[]} b @param {number} r */
function brace(g,color,a,b,r){
  const start=new T.Vector3(...a),end=new T.Vector3(...b),mid=start.clone().lerp(end,.5);
  const p=part(g,color,mid.x,mid.y,mid.z,r,start.distanceTo(end),r,cylinder);
  p.quaternion.setFromUnitVectors(up,end.sub(start).normalize());return p;
}
/** @param {string} name @param {string} [bg] @param {string} [fg] */
function sign(name,bg='#202931',fg='#fff'){
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=160;
  const c=canvas.getContext('2d');if(!c)throw Error('Canvas unavailable');
  c.fillStyle=bg;c.fillRect(0,0,768,160);c.fillStyle=fg;
  c.font='900 italic 144px Onest,Arial,sans-serif';c.textAlign='center';c.fillText(name,380,132,716);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return new T.MeshStandardMaterial({map});
}
/** Batch only the rigid meshes directly on each node; pivots stay independent.
 * @param {T.Object3D} root */
export function batch(root){
  const sets=/** @type {Map<string,T.Mesh[]>} */(new Map());
  for(const obj of root.children){
    if(obj instanceof T.Group)batch(obj);
    if(!(obj instanceof T.Mesh)||obj instanceof T.InstancedMesh||Array.isArray(obj.material)||obj.userData.moving)continue;
    const key=obj.geometry.uuid+obj.material.uuid+obj.castShadow+obj.receiveShadow;
    const entries=sets.get(key)||[];entries.push(obj);sets.set(key,entries);
  }
  for(const list of sets.values()){
    if(list.length<2)continue;
    const m=list[0],combined=new T.InstancedMesh(m.geometry,m.material,list.length);
    combined.castShadow=m.castShadow;combined.receiveShadow=m.receiveShadow;
    list.forEach((node,i)=>{node.updateMatrix();combined.setMatrixAt(i,node.matrix);root.remove(node);});
    root.add(combined);
  }
}
/** @param {T.Group} g @param {number} x @param {number} z @param {number} r */
function wheel(g,x,z,r){
  const w=group(g,x,r,z),side=Math.sign(z);
  const face=side*r*.379;
  part(w,black,0,0,0,r,.74*r,r,cylinder).rotation.x=Math.PI/2;
  part(w,0x34393e,0,0,face,r*.87,.018,r*.87,cylinder).rotation.x=Math.PI/2;
  part(w,steel,0,0,face+side*.013,r*.64,.032,r*.64,cylinder).rotation.x=Math.PI/2;
  part(w,dark,0,0,face+side*.035,r*.48,.027,r*.48,cylinder).rotation.x=Math.PI/2;
  part(w,steel,0,0,face+side*.06,r*.26,.045,r*.26,cylinder).rotation.x=Math.PI/2;
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    part(w,white,.36*r*Math.cos(a),.36*r*Math.sin(a),face+side*.06,.055*r,.024,.055*r,cylinder).rotation.x=Math.PI/2;
  }
  return w;
}
/** @param {T.Group} world */
export function forklift(world){
  const g=group(world);
  part(g,dark,.05,.39,0,2.12,.35,1.03);
  part(g,yellow,.07,.65,0,2.07,.34,1.16);
  part(g,yellow,.84,.89,0,.66,.41,1.14);
  part(g,dark,1.15,.68,0,.13,.6,1.04);
  part(g,black,.28,1,0,.1,.54,.46).rotation.z=.15;
  part(g,black,.09,.857,0,.45,.11,.5);
  part(g,dark,-.43,1,0,.15,.65,.28).rotation.z=.26;
  part(g,black,-.33,1.32,0,.17,.17,.17,ring).rotation.x=1.27;
  const wheels=[];
  const emblem=sign('EMEX','#ffbf05','#15171a');
  for(const s of [-1,1]){
    wheels.push(wheel(g,-.57,s*.545,.355),wheel(g,.778,s*.545,.30));
    for(const x of [-.56,.53])part(g,dark,x,1.476,s*.534,.077,1.58,.081).rotation.z=x*.14;
    part(g,yellow,.857,.902,s*.577,.57,.26,.018);
    part(g,emblem,.852,.902,s*.59,.52,.145,.015);
    part(g,0xdd3214,1.23,.88,s*.426,.045,.095,.135);
    part(g,black,-.918,1.14,s*.45,.13,2.24,.105);
    part(g,steel,-.989,1.14,s*.45,.018,2.1,.071);
    part(g,steel,-.84,.97,s*.32,.042,1.88,.042,cylinder);
    part(g,dark,-.18,2.24,s*.542,1.63,.113,.099);
    part(g,white,-.96,2.193,s*.535,.063,.096,.128);
  }
  for(let i=0;i<=6;i++)part(g,dark,-.84+i*.23,2.25,0,.08,.082,1.05);
  part(g,dark,-.915,2.18,0,.16,.154,1.014);
  part(g,dark,.517,2.342,0,.11,.09,.11,cylinder);
  part(g,0xff7300,.517,2.461,0,.082,.147,.082,cylinder);
  const fork=group(g);
  for(const s of [-1,1]){
    part(fork,steel,-1.69,.079,s*.31,1.366,.052,.111);
    part(fork,dark,-1.028,.41,s*.31,.075,.72,.131);
    part(fork,dark,-1.013,.46,s*.493,.08,.79,.055);
  }
  for(const y of [.21,.49,.81])part(fork,dark,-1.028,y,0,.102,.071,1.063);
  for(const z of [-.16,0,.16])part(fork,0x48535b,-1.03,.49,z,.071,.65,.037);
  return {g,fork,wheels};
}


/** @param {T.Group} world */
export function tractor(world){
  const g=group(world),wheels=[];
  part(g,dark,-1.45,1,0,9.92,.3,2.18);
  part(g,steel,0,1.236,0,6.84,.226,2.365);
  part(g,black,-4.95,1.06,0,2.76,.32,2.23);
  const grille=0x0e141a;
  part(g,dark,-5.208,2,0,2.37,1.64,2.363);
  part(g,glass,-5.23,2.83,0,2.287,1.16,2.39);
  part(g,dark,-5.19,3.547,0,2.42,.38,2.44);
  part(g,dark,-5.044,3.853,0,2.06,.44,2.397);
  part(g,dark,-6.088,3.81,0,.59,.441,2.385).rotation.z=-.5;
  part(g,glass,-6.414,2.797,0,.091,1.039,2.321).rotation.z=-.084;
  part(g,black,-6.488,3.339,0,.174,.151,2.435);
  part(g,black,-6.414,1.49,0,.131,1.38,1.948);
  part(g,dark,-6.37,.643,0,.198,.53,2.39);
  for(let i=0;i<8;i++)part(g,i===0?steel:0x38434a,-6.489,1+i*.143,0,.045,.047,1.78);
  const brand=sign('EMEX','#202931','#ffca00');
  part(g,brand,-6.506,1.913,0,.045,.228,1.13);
  const sideMark=sign('EMEX','#202931','#ffca00');
  for(const s of [-1,1]){
    for(const x of [-5.55,-2.34,1.81,2.91])wheels.push(wheel(g,x,.991*s,.519));
    part(g,dark,-4.428,2.501,1.2*s,.932,2.43,.079);
    part(g,dark,-6.305,2.809,1.185*s,.111,1.17,.087).rotation.z=-.108;
    part(g,black,-5.34,2.8,1.201*s,.08,1.143,.075);
    part(g,sideMark,-5.535,1.85,1.19*s,1.416,.398,.05);
    part(g,steel,-4.647,2.124,1.253*s,.244,.054,.024);
    part(g,black,-5,1.415,1.19*s,2.38,.075,.055);
    part(g,yellow,-5,1.335,1.19*s,2.38,.09,.055);
    part(g,steel,-3.55,.82,.89*s,1.152,.674,.517);
    for(const x of [-3.9,-3.26])part(g,black,x,.819,.885*s,.085,.708,.558);
    part(g,dark,-6.07,3,1.34*s,.09,.068,.441);
    part(g,dark,-6.094,2.762,1.536*s,.23,.63,.14);
    part(g,0xe4f5ff,-6.494,.85,s*.991,.066,.126,.37);
    part(g,0xef492d,3.503,.752,s*.851,.06,.13,.33);
    part(g,black,3.381,.59,s*.999,.091,.74,.434);
    part(g,steel,-.143,.601,1.1*s,2.485,.136,.102);
    part(g,steel,-.143,.906,1.1*s,2.485,.091,.102);
    for(let j=0;j<13;j++)part(g,j%2?yellow:white,-3+j*.5,1.203,s*1.195,.36,.061,.024);
  }
  part(g,dark,3.431,.736,0,.12,.25,2.25);
  return {g,wheels};
}


/** @param {T.Group} world */
export function gantry(world){
  const g=group(world);
  const gantrySteel=0x354452;
  for(const s of [-1,1]){
    const x=7.1*s;
    part(g,gantrySteel,x,.63,-3.16,.88,1.24,3.84);
    part(g,white,x,1.24,-3.16,.93,.18,3.8);
    for(const z of [-4.82,-1.54]){
      part(g,gantrySteel,x,6.728,z,.66,11.03,.634).rotation.x=(z+3.18)*.071;
      part(g,yellow,x,2.14,z,.727,1.33,.694);
      part(g,black,x,.276,z,.39,.883,.38,cylinder).rotation.z=Math.PI/2;
      brace(g,gantrySteel,[x,7,z],[x*.73,12.7,z],.2);
    }
    for(let i=0;i<5;i++){
      brace(g,steel,[x,1.43+i*2.12,i%2?-4.43:-1.86],[x,3.55+i*2.12,i%2?-1.86:-4.43],.092);
    }
    part(g,gantrySteel,x,12.47,-3.19,1.11,1.12,4.4);
    for(const z of [-4.2,-2.2]){
      part(g,gantrySteel,0,12.58,z,15.1,.973,.57);
      part(g,white,0,13.06,z,15.23,.077,.631);
    }
    const xx=s*2.26;
    part(g,gantrySteel,xx,13.55,-5.4,.564,1.02,24.7);
    part(g,yellow,xx,13.115,-5.4,.677,.17,24.74);
    part(g,steel,xx,14.139,-5.4,.233,.135,24.74);
    for(let i=0;i<25;i++)part(g,white,xx,14.41,-17.4+i,.044,.816,.044);
    part(g,white,xx,14.811,-5.49,.057,.056,24.48);
    part(g,gantrySteel,xx,16.94,-3.5,.605,6.68,.77);
    for(const z of [-17.36,-10.73,6.29])brace(g,steel,[xx,20,-3.55],[xx,14,z],.072);
  }
  part(g,gantrySteel,0,20.182,-3.51,5.01,.48,.85);
  part(g,white,0,14.86,5.1,5.44,1.73,3.71);
  part(g,sign('EMEX','#f4f5f4','#1a2228'),0,14.883,6.979,3.84,1.01,.074);
  part(g,sign('STS   07'),0,12.564,-1.895,3.32,.74,.058);
  const trolley=group(g), spread=group(g);
  part(trolley,yellow,0,12.042,0,5.05,.756,2.99);
  part(trolley,black,0,11.648,0,4.72,.193,2.74);
  part(trolley,white,-3.042,11.809,0,1.213,1.62,1.752);
  part(trolley,glass,-3.048,11.968,0,1.25,1,1.79);
  part(trolley,dark,-3.048,12.597,0,1.338,.163,1.888);
  for(const s of [-1,1]){
    part(trolley,dark,s*2.199,12.854,0,.241,1.126,2.78);
    for(const z of [-1,1])part(trolley,black,s*2.28,12.89,z,.34,.56,.34,cylinder).rotation.z=Math.PI/2;
  }
  const cables=/** @type {T.Mesh[]} */([]);
  const pins=/** @type {T.Group[]} */([]);
  const lamps=new T.MeshBasicMaterial({color:0xff5712});
  for(const s of [-1,1]){
    part(spread,dark,0,.249,s*.926,6.611,.359,.276);
    part(spread,yellow,0,.394,s*.932,6.673,.126,.322);
    for(let i=0;i<22;i++)part(spread,black,-3.13+i*.297,.244,s*1.073,.127,.233,.02).rotation.z=-.431;
    part(spread,yellow,s*3.214,.232,0,.34,.443,2.594);
    part(spread,steel,s*1.467,.341,0,.264,.278,2.086);
    for(const v of [-1,1]){
      const x=3.25*s,z=v*1.177;
      const latch=group(spread,x,0,z);pins.push(latch);
      part(latch,dark,0,-.038,0,.165,.128,.069);
      part(spread,lamps,x,.264,v*1.304,.136,.079,.027);
      part(spread,black,1.793*s,.515,v*.89,.186,.175,.186,cylinder).rotation.z=Math.PI/2;
      for(const dx of [-.139,.139]){
        const cable=part(trolley,black,1.793*s+dx,6,v*.89,.032,1,.032,cylinder);
        cable.userData.moving=true;
        cable.material=cable.material.clone();if(cable.material instanceof T.MeshStandardMaterial)cable.material.fog=false;
        cables.push(cable);
      }
    }
  }
  part(spread,dark,0,.296,0,3.9,.324,1.75);
  part(spread,sign('EMEX','#ffc107','#10151c'),0,.276,1.112,1.682,.37,.062);
  /** @param {number} z @param {number} y @param {number} locked @param {number} sway */
  function set(z,y,locked,sway){
    const length=11.64-y-.51;
    trolley.position.z=z;
    spread.position.set(0,y,z+sway);
    for(const c of cables){
      c.position.y=11.64-length/2;
      c.position.z=Math.sign(c.position.z)*.89+sway/2;
      c.scale.y=Math.hypot(length,sway);
      c.rotation.x=-Math.atan2(sway,length);
    }
    for(const latch of pins)latch.rotation.y=locked*Math.PI/2;
    lamps.color.set(locked>.9?0x65ffad:0xfe5523);
  }
  return {g,set,spread,trolley};
}

/** @param {T.Group} world */
export function vessel(world){
  const g=group(world),hull=new T.Shape();
  hull.moveTo(-21,0);hull.quadraticCurveTo(-18,4.17,-13.7,4.17);hull.lineTo(16.77,4.17);
  hull.quadraticCurveTo(18.3,4.17,18.3,2.81);hull.lineTo(18.3,-2.81);
  hull.quadraticCurveTo(18.3,-4.17,16.77,-4.17);hull.lineTo(-13.7,-4.17);hull.quadraticCurveTo(-18,-4.17,-21,0);
  for(const [y,h,color] of [[-1.5,1.12,0xb24129],[-.38,2.33,dark],[1.95,.13,white],[2.08,.12,steel]]){
    const geo=new T.ExtrudeGeometry(hull,{depth:h,bevelEnabled:false});
    geo.rotateX(-Math.PI/2);part(g,color,0,y,0,1,1,1,geo);
  }
  const hullMark=sign('EMEX    /    07');
  for(const s of [-1,1]){
    part(g,hullMark,-9,.96,s*4.174,5.41,.916,.012);
    for(let i=0;i<32;i++)part(g,white,-13.3+i,2.494,s*4.12,.036,.584,.036);
    part(g,white,2.2,2.79,s*4.12,31.131,.043,.043);
    for(let i=0;i<8;i++)part(g,0x0d161d,14.4,3.5+i*.55,s*2.904,3,.164,.039);
  }
  part(g,white,14.41,5.1,0,4.12,5.82,5.8);
  part(g,white,14.22,8.11,0,4.32,.417,8.03);
  part(g,glass,14.18,8.7,0,4.11,.83,7.61);
  part(g,white,14.18,9.218,0,4.49,.211,7.93);
  part(g,dark,16.3,9.45,0,1.39,2.14,2.216);
  part(g,yellow,16.3,10.18,0,1.411,.36,2.25);
  part(g,white,13.4,10.846,0,.11,3.25,.11,cylinder);
  for(const y of [11,11.8])part(g,white,13.4,y,0,.117,.101,2.55);
  for(const x of [-12,-5.09,1.82,8.73])for(const z of [-2.63,0,2.63]){
    if(x===-5.09&&z>0)continue;
    const layers=(x>0&&z<=0)?2:1;
    for(let i=0;i<layers;i++){
      const color=[0xb8c4ca,0x616f7a,0xe2e2dc,0x8b969a][Math.round(x*3+z*4+66+i)%4];
      part(g,color,x,3.449+i*2.54,z,6.714,2.485,2.456);
      for(let j=0;j<19;j++)part(g,color,x-3.095+.341*j,3.451+i*2.54,z+1.224,.151,2.265,.075);
      part(g,steel,x,4.654+i*2.54,z+1.231,6.682,.063,.035);
    }
  }
  return g;
}


/** @param {T.Group} world */
export function yard(world){
  const port=group(world);
  const floor=part(port,0xc9ccca,-22,-.58,20,189,1.16,51);
  floor.castShadow=false;
  const water=part(port,0x547e8e,-12,-.78,-93,309,.26,175);water.castShadow=false;
  for(let i=0;i<310;i++){
    const x=((i*37)%103)-52, z=-6-((i*47)%161)*.32;
    const stripe=part(port,i%2?0x81a3af:0x6894a1,x,-.645,z,.3+(i%7)*.51,.01,.03+(i%4)*.029);
    stripe.castShadow=false;
  }
  part(port,0x575f66,-22,.008,0,188,.014,4.89);
  part(port,yellow,-22,.017,-5.19,188,.035,.28);
  for(const z of [-2.21,2.21])part(port,white,-22,.021,z,188,.012,.116);
  for(let x=-106;x<60;x+=5){
    part(port,white,x,.024,0,2.1,.012,.143);
    part(port,0x9b9fa1,x,.008,9,.026,.01,26);
    part(port,black,x,-.336,-5.568,.51,.957,.251);
    part(port,dark,x,.234,-4.98,.171,.474,.171,cylinder);
    part(port,yellow,x,.49,-4.98,.235,.091,.235,cylinder);
  }
  for(const x of [-3.59,3.59,-64.41,-71.59]){
    for(const s of [-1,1]){
      part(port,yellow,x,.033,s*1.245,.123,.012,.689);
      part(port,yellow,x-.305*Math.sign(x+34),.033,s*1.545,.738,.012,.115);
    }
  }
  const stack=group(port);
  for(let i=0;i<14;i++)for(let k=0;k<1+(i*7)%3;k++){
    const color=[white,steel,0x84949c,0xd5d4ce][(k+3*i)%4],x=-98+7*i;
    if(x>-60&&x<-15){
      part(stack,color,x,1.3+k*2.6,-3.89,6.73,2.57,2.4);
      for(let j=0;j<17;j++)part(stack,color,x-3+j*.37,1.33+k*2.6,-2.68,.21,2.35,.11);
    }
  }
  for(const x of [-90,-79,-55,-42,-29,-17,15,28,41]){
    part(port,steel,x,5,-4.86,.093,10,.093,cylinder);
    part(port,steel,x,10,-4.86,2.43,.087,.11);
    for(const s of [-1,1])part(port,white,x+s,9.89,-4.72,.621,.165,.573);
  }
  // Terminal facade and loading doors, behind the last mile.
  const hub=group(port,-68,0,-4);
  part(hub,white,0,5,-6,27,10,11);
  part(hub,yellow,0,7.7,-.475,27.04,1.19,.151);
  part(hub,sign('EMEX','#ffc30b','#1c2226'),0,7.7,-.374,5.17,1.12,.061);
  for(const x of [-10,-5,0,5,10]){
    part(hub,dark,x,2.65,-.44,4.06,5.3,.194);
    part(hub,steel,x,2.4,-.301,3.48,4.8,.121);
    for(let j=0;j<12;j++)part(hub,0x99a3a8,x,.38+j*.37,-.224,3.45,.039,.043);
    for(const s of [-1,1]){
      part(hub,yellow,x+s*1.897,.819,.091,.071,1.638,.071,cylinder);
      part(hub,glass,x+s*1.241,9,-.41,2.464,.63,.21);
    }
  }
  for(let i=-3;i<=3;i++){
    const x=i*21;
    part(port,0xbec6c9,x,3,-43,20,6+(i%3),11);
    part(port,0xa6b3bc,x,8,-44,.86,16,.84);
    part(port,0xa6b3bc,x,14,-44,15,.61,.77);
    brace(port,0x8c999d,[x,17,-44],[x+7,14,-44],.065);
    brace(port,0x8c999d,[x,17,-44],[x-7,14,-44],.065);
  }
  return port;
}

/** @param {T.Group} world */
export function sorter(world){
  const g=group(world,-61,0,0);
  // Pickup head above the pallet. A short bridge moves the box onto the rollers.
  for(const s of [-1,1]){
    const x=1.8+s*2.32;
    part(g,dark,x,2.57,-2.88,.239,5.14,.239);
    part(g,yellow,x,5.14,1.06,.208,.32,8.26);
    brace(g,steel,[x,3.26,-2.88],[x,5,1],.1);
    part(g,dark,3.61+s*.699,.88,8.33,.14,.223,12.2);
    part(g,yellow,3.61+s*.712,1,8.33,.154,.067,12.2);
    for(let j=0;j<=6;j++)part(g,steel,3.61+s*.674,.45,2.37+1.97*j,.122,.903,.135);
  }
  for(let j=0;j<75;j++)part(g,steel,3.61,1.01,2.338+j*.162,.073,1.312,.073,cylinder).rotation.z=Math.PI/2;
  const bridge=group(g,0,4.93,0);
  part(bridge,steel,1.8,0,0,4.88,.22,.42);
  const slider=group(bridge,0,-.153,0);
  part(slider,yellow,0,0,0,.61,.21,.66);
  const rod=part(slider,steel,0,0,0,.084,1,.084,cylinder);
  const head=group(slider);
  part(head,dark,0,.194,0,.733,.158,.6);
  part(head,yellow,0,.28,0,.742,.078,.614);
  for(const x of [-.24,.24])for(const z of [-.21,.21])part(head,black,x,.067,z,.093,.134,.093,cylinder);
  const scan=group(g,3.61,0,6.81);
  for(const s of [-1,1]){
    if(s>0)continue;
    part(scan,dark,s*.887,1.56,0,.214,3.11,.417);
    part(scan,yellow,s*.887,1.33,0,.231,.409,.44);
  }
  part(scan,dark,0,3.012,0,1.983,.269,.441);
  part(scan,black,0,2.731,0,.631,.34,.448);
  part(scan,new T.MeshBasicMaterial({color:0xff2815}),0,2.545,0,.463,.042,.147);
  const ray=new T.Mesh(new T.PlaneGeometry(1.293,1.465),new T.MeshBasicMaterial({color:0xff291a,transparent:true,opacity:.18,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));
  ray.position.y=1.813;scan.add(ray);
  const laser=part(scan,new T.MeshBasicMaterial({color:0xff331b}),0,1.432,0,1.15,.022,.027);
  const lamp=part(scan,new T.MeshBasicMaterial({color:0x55ff86}),-.887,3.235,0,.084,.239,.084,cylinder);
  return {g,bridge,slider,head,rod,ray,laser,lamp};
}






/** A roller-bed delivery van, tail at local z=0. @param {T.Group} world */
export function lastMile(world){
  const g=group(world,-57.39,0,14.49);
  const wheels=[],brand=sign('EMEX','#ffc40a','#12161a');
  part(g,dark,0,.724,2.69,2.084,.423,5.419);
  part(g,steel,0,.985,1.877,2.288,.182,3.771);
  part(g,white,0,3.55,1.888,2.335,.152,3.806);
  part(g,white,0,2.34,3.721,2.328,2.44,.112);
  part(g,dark,0,1.35,4.72,2.252,1.309,1.898);
  part(g,glass,0,2.394,4.6,2.233,1.047,1.67);
  part(g,dark,0,2.973,4.526,2.282,.218,1.672);
  part(g,glass,0,2.315,5.396,2.218,1.131,.143).rotation.x=-.238;
  part(g,dark,0,1.22,5.602,2.319,1.145,.42);
  part(g,black,0,.663,5.77,2.335,.269,.23);
  for(let i=0;i<5;i++)part(g,steel,0,.947+i*.13,5.822,1.373,.043,.054);
  for(const s of [-1,1]){
    part(g,yellow,s*1.114,2.285,1.876,.122,2.414,3.755);
    part(g,brand,s*1.183,2.324,1.892,.025,.83,3.167);
    part(g,dark,s*1.148,1.221,1.876,.081,.23,3.77);
    part(g,dark,s*1.148,2.42,3.938,.078,1.007,.337);
    part(g,black,s*1.221,2.441,5.313,.307,.454,.13);
    part(g,white,s*.927,1.31,5.82,.377,.231,.061);
    part(g,0xe84127,s*.934,.929,-.067,.321,.16,.081);
    for(const z of [1.052,4.876]){
      const axis=group(g,0,0,z);axis.rotation.y=-Math.PI/2;
      wheels.push(wheel(axis,0,s*1.011,.466));
    }
  }
  const shutter=group(g,0,3.497,.048);
  part(shutter,white,0,-1.206,0,2.131,2.412,.059);
  for(let i=0;i<13;i++)part(shutter,steel,0,-.18*i,-.032,2.139,.019,.022);
  part(shutter,brand,0,-1.203,-.056,1.966,.49,.036);
  for(const s of [-1,1])for(let i=0;i<4;i++)part(g,0xa4825f,s*.538,1.289+i*.427,2.913,.996,.414,1.25);
  const street=group(world,-57.39,0,14.48);
  part(street,0xd3d4d1,0,-.23,26,80,.45,58);
  part(street,0x67707a,0,.007,24,5.1,.015,46);
  for(const s of [-1,1])part(street,white,s*2.287,.026,24,.096,.016,45);
  for(let i=0;i<12;i++)part(street,yellow,-1.96,.026,i*3.861,.112,.016,1.906);
  for(const z of [3,13,23,33,43]){
    part(street,white,-10,3.32,z,11,6.64,9.91);
    for(const k of [-3,0,3]){
      part(street,glass,-4.49,2,z+k,.12,3.871,2.86);
      part(street,steel,-4.43,1.301,z+k,.159,.112,2.85);
    }
    part(street,z===33?yellow:steel,-4.398,5.111,z,.375,1.722,9.96);
  }
  part(street,brand,-4.17,5.19,33,.174,1.392,6.214);
  return {g,wheels,shutter};
}
