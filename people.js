(function () {
  "use strict";
  const T=window.THREE, contours=window.CostaCharacter.loftGeometry;
  const tau=Math.PI*2, clamp=T.MathUtils.clamp;
  const cube=new T.BoxGeometry(1,1,1), oval=new T.SphereGeometry(1,14,10);
  const hoop=new T.TorusGeometry(1,.12,6,16);
  const civilianMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.83});
  const templates=new Map();
  // Shirt, trousers, trim, hair, skin, headwear, outfit, build and stature.
  const looks=[
    [0x318e8b,0xeee0bf,0xe9a46e,0x42322c,0xcc946e,"waves","resort",1.04,1.02],
    [0xf8ddaa,0xbe634e,0x2c7277,0x50342a,0xa9704f,"sunhat","dress",.95,.99],
    [0x93465a,0x344c65,0xe8c083,0x322d30,0x86563d,"curls","jacket",1.10,1.06],
    [0x5384ab,0xe4b28b,0xe75d6d,0x734932,0xe9b38a,"ponytail","sport",.91,.96],
    [0xf3e7d4,0x365660,0x9b563f,0x99938c,0xbd8560,"part","clerk",1.02,.98],
    [0xe29175,0x38596f,0xffd791,0x49332b,0x955f45,"bob","blouse",.97,1.01],
    [0x4c7982,0xd8c19c,0xeec171,0x3a2b27,0xd69d73,"cap","work",1.13,1.04],
    [0x4d817a,0x523e59,0xffd399,0x2d292a,0x925c45,"bun","dress",.97,1.01],
    [0xeee1be,0x526475,0x51799a,0x554237,0xb5805f,"fedora","resort",1.03,1.05],
    [0x886ca1,0x365668,0x8bc4af,0x4a3733,0xdcad86,"curls","sport",.98,1.02],
    [0x6885a0,0x473d43,0xe6b880,0x50403a,0xc88e65,"part","jacket",1.06,1.04],
    [0xedb2a1,0x6a728e,0xffdeab,0xa19788,0xdeaf8e,"bob","blouse",.94,.97]
  ];

  function skeleton(build) {
    const bones=[],joints={};
    function bone(name,parent,x,y,z) {
      const b=new T.Bone();b.name=name;b.position.set(x,y,z);
      if(parent)parent.add(b);b.userData.slot=bones.length;bones.push(b);joints[name]=b;return b;
    }
    const hips=bone("hips",null,0,.916,0),chest=bone("chest",hips,0,.033,0);
    bone("head",chest,0,.517,0);
    for(const side of [-1,1]){
      const upper=bone("arm"+side,chest,side*.206*build,.412,0);
      bone("elbow"+side,upper,0,-.257,0);
      const thigh=bone("thigh"+side,hips,side*.091*build,-.01,0);
      const knee=bone("knee"+side,thigh,0,-.425,0);
      bone("foot"+side,knee,0,-.398,0);
    }
    hips.updateMatrixWorld(true);
    return {hips,bones,joints};
  }
  function makeGeometry(look) {
    const [shirt,trousers,accent,hair,skin,haircut,outfit,build]=look;
    const {joints:j}=skeleton(build);
    const p=[],n=[],rgb=[],ids=[],weights=[],indices=[];
    const tr=new T.Object3D(),m=new T.Matrix4(),nm=new T.Matrix3(),v=new T.Vector3(),color=new T.Color();
    const shade=(hex,k)=>new T.Color(hex).multiplyScalar(k);
    function piece(b,g,tint,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0){
      tr.position.set(x,y,z);tr.rotation.set(rx,ry,rz);tr.scale.set(sx,sy,sz);tr.updateMatrix();
      m.multiplyMatrices(b.matrixWorld,tr.matrix);nm.getNormalMatrix(m);color.set(tint);
      const a=g.attributes,offset=p.length/3,slot=b.userData.slot;
      for(let i=0;i<a.position.count;i++){
        v.fromBufferAttribute(a.position,i).applyMatrix4(m);p.push(v.x,v.y,v.z);
        v.fromBufferAttribute(a.normal,i).applyNormalMatrix(nm);n.push(v.x,v.y,v.z);
        rgb.push(color.r,color.g,color.b);ids.push(slot,0,0,0);weights.push(1,0,0,0);
      }
      for(let i=0,len=g.index?g.index.count:a.position.count;i<len;i++)indices.push(offset+(g.index?g.index.getX(i):i));
    }
    const egg=(b,mat,x,y,z,w,h,d,rx=0,rz=0)=>piece(b,oval,mat,x,y,z,w,h,d,rx,0,rz);
    const block=(b,mat,x,y,z,w,h,d,rz=0)=>piece(b,cube,mat,x,y,z,w,h,d,0,0,rz);
    function sculpt(b,mat,rows,sides=18){const g=contours(rows,sides);piece(b,g,mat);g.dispose();}
    const dress=outfit==="dress",shorts=outfit==="sport",jacket=outfit==="jacket",clerk=outfit==="clerk";
    const seam=shade(shirt,.70),darkHair=shade(hair,.58),lip=shade(skin,.64);
    const w=build,hip=dress?.178:.166,waist=dress||outfit==="blouse"?.138:.159;
    sculpt(j.hips,dress?shirt:trousers,[[-.079,hip*w,.113],[.005,(hip+.017)*w,.133],[.083,waist*w,.116]]);
    sculpt(j.chest,shirt,[[.012,hip*w,.116],[.065,waist*w,.114],[.20,waist*w,.118],[.30,.183*w,.139],[.381,.211*w,.130],[.423,.197*w,.105],[.464,.122*w,.081],[.479,.064,.061]]);
    sculpt(j.chest,dress?accent:shade(trousers,.7),[[.027,(hip-.004)*w,.119],[.051,(hip-.008)*w,.121]],20);
    if(dress){
      sculpt(j.hips,trousers,[[-.29,.237*w,.160],[-.275,.237*w,.160],[-.14,.20*w,.141],[.007,.175*w,.133],[.068,.15*w,.117]],24);
      sculpt(j.hips,accent,[[-.277,.237*w,.161],[-.261,.235*w,.159]],24);
    }
    if(jacket||clerk||outfit==="resort"||outfit==="work"){
      block(j.chest,jacket?0xe9ddc9:seam,0,.244,-.125,jacket?.104:.013,.354,.015);
      for(const s of [-1,1])block(j.chest,accent,s*.052,.424,-.103,.045,.086,.013,s*-.56);
      for(let k=0;k<4;k++)egg(j.chest,accent,.014,.108+k*.075,-.13,.006,.007,.006);
      block(j.chest,clerk?0xe5cc90:seam,.103,.313,-.118,.083,.061,.012);
      if(clerk||outfit==="work")block(j.chest,0x354552,.103,.326,-.127,.050,.009,.006);
    }else if(shorts){
      for(const y of [.23,.27])sculpt(j.chest,accent,[[y,.183*w,.137],[y+.021,.187*w,.138]],20);
    }else{
      for(let k=0;k<5;k++)egg(j.chest,accent,(k%3-1)*.067,.215+Math.sin(k*1.3)*.10,-.134,.013,.008,.003,0,k);
    }
    sculpt(j.chest,skin,[[.447,.066,.059],[.508,.061,.058],[.562,.067,.062]]);
    const head=j.head;
    sculpt(head,skin,[[.004,.045,.056,-.014],[.029,.073,.079,-.012],[.074,.095,.089,-.007],[.122,.101,.100,-.002],[.171,.104,.105,.004],[.214,.099,.100,.008],[.253,.074,.083,.008],[.276,.025,.038,.006]],22);
    const glasses=haircut==="sunhat"||haircut==="fedora"||clerk;
    for(const s of [-1,1]){
      egg(head,skin,s*.102,.126,.003,.024,.036,.019);
      egg(head,lip,s*.114,.127,.002,.013,.019,.011);
      egg(head,0xf5ebda,s*.044,.142,-.091,.021,.009,.008);
      egg(head,0x372d29,s*.044,.143,-.098,.009,.008,.004);
      block(head,darkHair,s*.045,.162,-.093,.040,.007,.008,s*.095);
      if(glasses){
        egg(head,clerk?0x756d58:0x273b43,s*.047,.144,-.102,.035,.021,.008);
        block(head,0xa59069,s*.079,.149,-.073,.007,.006,.063);
      }
      if(dress||outfit==="blouse")piece(head,hoop,0xe8bd75,s*.113,.088,.001,.012,.017,.009);
    }
    if(glasses)block(head,0xb69869,0,.148,-.105,.035,.006,.007);
    egg(head,skin,0,.117,-.102,.018,.036,.024,-.15);
    egg(head,lip,0,.067,-.094,.027,.005,.006);
    if(haircut==="fedora"||outfit==="work")egg(head,darkHair,0,.081,-.095,.033,.007,.008);
    egg(head,hair,0,.215,.014,.107,.087,.108);
    egg(head,hair,0,.169,.065,.096,.073,.063);
    if(haircut==="bob"){
      for(const s of [-1,1])egg(head,hair,s*.087,.150,.022,.035,.110,.086,0,-s*.1);
      egg(head,hair,0,.123,.082,.093,.092,.057);
    }else if(haircut==="bun"||haircut==="ponytail"){
      egg(head,hair,0,.221,.102,.069,.069,.065);
      if(haircut==="ponytail")egg(head,hair,0,.138,.136,.040,.096,.048,-.24);
      egg(head,accent,0,.201,.137,.037,.014,.032);
    }else if(haircut==="curls"||haircut==="waves"){
      const count=haircut==="curls"?13:6;
      for(let k=0;k<count;k++){
        const a=k*tau/count;egg(head,k%3?hair:shade(hair,1.24),.076*Math.cos(a),.219+.013*Math.sin(k*1.7),.010+.078*Math.sin(a),.040,.041,.039);
      }
    }else if(haircut==="cap"){
      egg(head,accent,0,.239,0,.111,.066,.114);egg(head,accent,0,.224,-.095,.093,.013,.084);
    }else if(haircut==="sunhat"||haircut==="fedora"){
      const straw=haircut==="sunhat"?0xdbc391:0xc2ab82;
      egg(head,straw,0,.231,0,haircut==="sunhat"?.194:.149,.016,.159);
      sculpt(head,straw,[[.230,.112,.115],[.258,.107,.104],[.301,.084,.085],[.308,.061,.070]]);
      sculpt(head,accent,[[.236,.113,.116],[.253,.110,.113]]);
    }else egg(head,shade(hair,1.2),-.024,.236,-.041,.081,.044,.071,0,.26);
    for(const s of [-1,1]){
      const upper=j["arm"+s],elbow=j["elbow"+s],thigh=j["thigh"+s],knee=j["knee"+s],foot=j["foot"+s];
      sculpt(upper,jacket||clerk?shirt:skin,[[-.269,.044,.045],[-.198,.053,.055],[-.079,.066,.068],[.010,.061,.066]]);
      sculpt(upper,shirt,[[shorts?-.072:-.138,.067,.071],[-.056,.077,.081],[.025,.066,.073],[.057,.032,.039]]);
      sculpt(upper,accent,[[shorts?-.074:-.143,.068,.072],[shorts?-.061:-.132,.069,.073]]);
      sculpt(elbow,jacket?shirt:skin,[[-.23,.032,.034],[-.178,.038,.041],[-.084,.053,.049],[-.012,.045,.044],[.021,.038,.040]]);
      egg(elbow,skin,0,-.259,-.006,.037,.058,.029);
      egg(elbow,skin,-s*.026,-.252,-.015,.014,.031,.015);
      if(s===-1)sculpt(elbow,accent,[[-.213,.035,.036],[-.197,.038,.039]]);
      sculpt(thigh,shorts||dress?skin:trousers,[[-.436,.055,.057],[-.33,.068,.068],[-.18,.087,.085],[.016,.091,.102]]);
      if(shorts)sculpt(thigh,trousers,[[-.229,.089,.084],[-.211,.092,.086],[-.07,.098,.10],[.01,.094,.104]]);
      sculpt(knee,shorts||dress?skin:trousers,[[-.398,.038,.040],[-.32,.045,.049],[-.19,.062,.066,.008],[-.093,.066,.065,.005],[.014,.055,.058]]);
      if(shorts)sculpt(knee,0xf4ddbd,[[-.387,.041,.044],[-.295,.050,.054]]);
      const shoe=shorts||outfit==="resort"?0xeee1c7:shade(trousers,.58);
      egg(foot,shoe,0,-.025,-.044,.061,.050,.129,-.03);
      egg(foot,0xb3a99b,0,-.060,-.046,.063,.017,.132);
      for(let l=0;l<2;l++)block(foot,accent,0,.005,-.087+l*.027,.060,.007,.008);
    }
    if(outfit==="blouse"||haircut==="sunhat"){
      block(j.chest,0x80563c,0,.225,-.138,.022,.48,.015,-.58);
      egg(j.hips,0xad7550,.159,.010,-.022,.052,.118,.121);
      block(j.hips,accent,.198,.047,-.045,.012,.023,.088);
    }
    if(haircut==="fedora"){
      for(const s of [-1,1])block(j.chest,0x464044,s*.069,.304,-.14,.012,.22,.013,s*-.29);
      block(j.chest,0x39464b,0,.207,-.151,.115,.080,.044);egg(j.chest,0x566e72,0,.207,-.18,.034,.032,.018);
    }
    const g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("normal",new T.Float32BufferAttribute(n,3));
    g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.setAttribute("skinIndex",new T.Uint16BufferAttribute(ids,4));
    g.setAttribute("skinWeight",new T.Float32BufferAttribute(weights,4));g.setIndex(indices);g.computeBoundingSphere();return g;
  }

  function create(index) {
    const variant=index%looks.length,look=looks[variant];
    if(!templates.has(variant))templates.set(variant,makeGeometry(look));
    const actor=new T.Group(),rig=skeleton(look[7]);
    const skin=new T.SkinnedMesh(templates.get(variant),civilianMaterial);
    skin.add(rig.hips);skin.bind(new T.Skeleton(rig.bones));
    skin.castShadow=true;skin.receiveShadow=true;skin.frustumCulled=false;
    actor.add(skin);actor.scale.setScalar(look[8]*(.99+(index%3)*.012));
    actor.userData.civilian={j:rig.joints,skin,variant};
    return actor;
  }
  function pose(actor,time,phase,speed,fall=0,rise=0,look=0) {
    const j=actor.userData.civilian.j,pace=clamp(speed/1.35,0,1),run=clamp((speed-1.6)/1.35,0,1);
    const lean=fall*(1-rise),kneel=Math.sin(rise*Math.PI);
    j.hips.position.y=.916+Math.cos(phase*2)*.018*pace-.70*lean-.34*kneel;
    j.hips.rotation.set(.04*pace-lean*1.34+.52*kneel,0,.021*Math.sin(phase)*pace);
    j.chest.rotation.set(-run*.12-.25*lean-.36*kneel,.07*Math.sin(phase)*pace,lean*.12);
    j.head.rotation.set(.04*Math.sin(time*1.8)-.25*lean,look+.07*Math.sin(time*.7),.045*Math.sin(time*.4));
    for(const s of [-1,1]){
      const a=phase+(s>0?Math.PI:0),swing=Math.sin(a);
      const thigh=(.06+swing*(.46+.22*run))*pace+.16*lean+s*.23*lean+1.05*kneel;
      const knee=-.06-Math.max(0,Math.sin(a+.92))*(.60+.49*run)*pace-.55*lean-1.26*kneel;
      j["thigh"+s].rotation.set(thigh,0,s*.14*lean);
      j["knee"+s].rotation.x=knee;j["foot"+s].rotation.x=-(thigh+knee)*.72;
      j["arm"+s].rotation.set(-swing*(.38+.23*run)*pace-.23*lean+.65*kneel,0,s*(.092+.015*Math.sin(time)+.69*lean));
      j["elbow"+s].rotation.x=.13+.63*run+.21*Math.max(0,-swing)*pace+.66*lean+.43*kneel;
    }
  }
  function seatDriver(index,car) {
    const actor=create(index),j=actor.userData.civilian.j,s=car.userData.spec;
    actor.position.set(-s.width*.235,s.roof-.065-1.78*actor.scale.y,car.userData.type==="pickup"?-.055:.15);
    j.chest.rotation.x=.075;j.head.rotation.x=-.055;
    for(const side of [-1,1]){
      j["thigh"+side].rotation.set(1.47,0,side*.08);
      j["knee"+side].rotation.x=-1.38;j["foot"+side].rotation.x=-.09;
      j["arm"+side].rotation.set(.73,0,side*.11);j["elbow"+side].rotation.x=.86;
    }
    car.userData.body.add(actor);
    car.userData.driver=actor;
  }

  function localX(dx,dz,c,s){return dx*c-dz*s;}
  function localZ(dx,dz,c,s){return dx*s+dz*c;}
  // Clip relative motion against the footprint of a vehicle, including the space between frames.
  function sweep(car,p,px,pz) {
    const obj=car.mesh,v=obj.position,yaw=obj.rotation.y,c=Math.cos(yaw),s=Math.sin(yaw);
    const swing=Math.abs(Math.sin(yaw-car.yaw))*obj.userData.halfLength;
    const w=obj.userData.halfWidth+.23+swing,l=obj.userData.halfLength+.22;
    const x0=localX(px-car.x,pz-car.z,c,s),z0=localZ(px-car.x,pz-car.z,c,s);
    const x1=localX(p.x-v.x,p.z-v.z,c,s),z1=localZ(p.x-v.x,p.z-v.z,c,s);
    let enter=0,leave=1;
    for(const [a,b,r] of [[x0,x1,w],[z0,z1,l]]){
      if(Math.abs(b-a)<.00001){if(Math.abs(a)>r)return false;continue;}
      const t0=(-r-a)/(b-a),t1=(r-a)/(b-a);
      enter=Math.max(enter,Math.min(t0,t1));leave=Math.min(leave,Math.max(t0,t1));
      if(enter>leave)return false;
    }
    return true;
  }
  function overlaps(car,x,z) {
    const v=car.mesh.position,c=Math.cos(car.mesh.rotation.y),s=Math.sin(car.mesh.rotation.y);
    return Math.abs(localX(x-v.x,z-v.z,c,s))<car.mesh.userData.halfWidth+.32
      && Math.abs(localZ(x-v.x,z-v.z,c,s))<car.mesh.userData.halfLength+.34;
  }
  function populate(world,avenues,island,walkable) {
    const people=[],vehicles=[];
    function loop(road,block,across,lane) {
      return [[-lane,lane],[-lane,75-lane],[lane,75-lane],[lane,lane]].map(([u,v])=>
        across?{x:block+v,z:road+u}:{x:road+u,z:block+v});
    }
    for(let i=0;i<48;i++){
      const east=i>=32,across=i%3===0,offset=i<4?i*.19+.09:(i*.618034+.18)%1,lane=11.77+(i%3)*.31;
      let road,block;
      if(i<4){road=0;block=0;}
      else if(across){road=avenues[(i*3)%avenues.length];block=east?island[i%(island.length-1)]:avenues[(Math.floor(i/3)+1)%4];}
      else {road=east?island[i%island.length]:avenues[(i*3+1)%5];block=avenues[(Math.floor(i/4)+i)%4];}
      const route=loop(road,block,i<4?false:across,lane);
      if(i%2)route.reverse();
      const leg=Math.floor(offset*4),u=offset*4-leg,a=route[leg],b=route[(leg+1)%4];
      const actor=create(i),x=T.MathUtils.lerp(a.x,b.x,u),z=T.MathUtils.lerp(a.z,b.z,u);
      actor.position.set(x,.18,z);actor.rotation.y=Math.atan2(a.x-b.x,a.z-b.z);
      world.add(actor);
      people.push({actor,route,next:(leg+1)%4,speed:looks[i%looks.length][6]==="sport"?2.45:1.04+(i%7)*.105,
        phase:offset*tau,wait:0,idleIn:7+(i*3.1)%22,stage:"walk",timer:0,grace:0,dx:0,dz:0,severity:0,
        rejoin:null,index:i,poseIn:0});
      pose(actor,0,offset*tau,0);
    }
    function setCars(cars) {
      vehicles.length=0;
      for(const mesh of cars)vehicles.push({mesh,x:mesh.position.x,z:mesh.position.z,yaw:mesh.rotation.y,speed:0});
    }
    function shift(person,dx,dz) {
      const pos=person.actor.position;
      if(walkable(pos.x+dx,pos.z))pos.x+=dx;
      if(walkable(pos.x,pos.z+dz))pos.z+=dz;
    }
    function chooseReturn(person) {
      const p=person.actor.position,r=person.route;
      let best=Infinity;
      for(let i=0;i<r.length;i++){
        const a=r[i],next=(i+1)%r.length,b=r[next],dx=b.x-a.x,dz=b.z-a.z;
        const t=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz),0,1);
        const x=a.x+t*dx,z=a.z+t*dz,d=(x-p.x)**2+(z-p.z)**2;
        if(d<best){best=d;person.rejoin={x,z};person.next=next;}
      }
    }
    function patrol(person,dt) {
      if(person.wait>0){person.wait-=dt;return;}
      const actor=person.actor,p=actor.position,target=person.rejoin||person.route[person.next];
      const dx=target.x-p.x,dz=target.z-p.z,dist=Math.hypot(dx,dz);
      if(dist<.22){
        if(person.rejoin){person.rejoin=null;return;}
        person.next=(person.next+1)%person.route.length;
        person.wait=.35+(person.index%4)*.24;return;
      }
      const step=Math.min(dist,person.speed*dt),sx=dx/dist*step,sz=dz/dist*step;
      for(const car of vehicles){
        if(car.speed<.40&&overlaps(car,p.x+sx,p.z+sz)){
          if(!overlaps(car,p.x,p.z)){person.wait=.35;return;}
        }
      }
      shift(person,sx,sz);
      const yaw=Math.atan2(-dx,-dz);
      actor.rotation.y+=Math.atan2(Math.sin(yaw-actor.rotation.y),Math.cos(yaw-actor.rotation.y))*(1-Math.exp(-7*dt));
      person.idleIn-=dt;
      if(person.idleIn<=0&&dist>23){
        person.wait=1.6+person.index%3;person.idleIn=18+(person.index*7)%23;
      }
    }
    function impact(person,car) {
      const a=person.actor,p=a.position,v=car.mesh.position,yaw=car.mesh.rotation.y;
      const c=Math.cos(yaw),s=Math.sin(yaw),side=Math.sign(localX(p.x-v.x,p.z-v.z,c,s))||(person.index%2?1:-1);
      const dx=v.x-car.x,dz=v.z-car.z,len=Math.hypot(dx,dz)||1;
      person.severity=clamp(.24+car.speed*.13,.32,1);
      person.dx=side*c*(2.5+person.severity)+(dx/len)*Math.min(3.2,car.speed*.25);
      person.dz=-side*s*(2.5+person.severity)+(dz/len)*Math.min(3.2,car.speed*.25);
      person.stage="fall";person.timer=0;person.wait=0;
      a.rotation.y=Math.atan2(-person.dx,-person.dz);
    }
    function recover(person,dt) {
      person.timer+=dt;
      const p=person.actor.position;
      if(person.stage==="fall"){
        shift(person,person.dx*dt,person.dz*dt);
        const drag=Math.exp(-3.1*dt);person.dx*=drag;person.dz*=drag;
        if(person.timer>.42){person.stage="rest";person.timer=0;}
      }else if(person.stage==="rest"){
        const blocking=vehicles.find(c=>overlaps(c,p.x,p.z));
        if(blocking){
          const angle=blocking.mesh.rotation.y,c=Math.cos(angle),s=Math.sin(angle),v=blocking.mesh.position;
          const side=Math.sign(localX(p.x-v.x,p.z-v.z,c,s))||1;
          shift(person,side*c*dt*1.6,-side*s*dt*1.6);
        }else if(person.timer>.40+person.severity*.8){
          person.stage="rise";person.timer=0;
        }
      }else if(person.timer>=1.12){
        person.stage="walk";person.grace=1.2;person.wait=.22;chooseReturn(person);
      }
    }
    function update(dt,time,observer,driven) {
      if(dt<=0)return false;
      for(const car of vehicles){
        const v=car.mesh.position,size=car.mesh.userData,radius=Math.hypot(size.halfWidth,size.halfLength)+.55;
        car.speed=Math.hypot(v.x-car.x,v.z-car.z)/dt;
        car.minX=Math.min(v.x,car.x)-radius;car.maxX=Math.max(v.x,car.x)+radius;
        car.minZ=Math.min(v.z,car.z)-radius;car.maxZ=Math.max(v.z,car.z)+radius;
      }
      let driverHit=false;
      for(const person of people){
        const a=person.actor,p=a.position,px=p.x,pz=p.z;
        if(person.stage==="walk")patrol(person,dt);else recover(person,dt);
        person.grace=Math.max(0,person.grace-dt);
        if(person.stage==="walk"&&person.grace<=0){
          for(const car of vehicles){
            if(car.speed<.45||Math.max(p.x,px)<car.minX||Math.min(p.x,px)>car.maxX||
              Math.max(p.z,pz)<car.minZ||Math.min(p.z,pz)>car.maxZ)continue;
            if(sweep(car,p,px,pz)){impact(person,car);if(driven===car.mesh)driverHit=true;break;}
          }
        }
        const speed=person.stage==="walk"?Math.hypot(p.x-px,p.z-pz)/dt:0;
        person.phase=(person.phase+dt*speed*5.25)%tau;
        const distance=Math.hypot(p.x-observer.x,p.z-observer.z);
        a.visible=distance<128;
        person.poseIn-=dt;
        if(a.visible&&person.poseIn<=0){
          const face=Math.atan2(observer.x-p.x,observer.z-p.z)+Math.PI-a.rotation.y;
          const glance=distance<5?clamp(Math.atan2(Math.sin(face),Math.cos(face)),-.60,.60):0;
          const fall=person.stage==="walk"?0:person.severity*(person.stage==="fall"?T.MathUtils.smoothstep(person.timer,0,.4):1);
          const rise=person.stage==="rise"?T.MathUtils.smoothstep(person.timer,0,1.12):0;
          pose(a,time+person.index,person.phase,speed,fall,rise,glance);
          a.userData.civilian.skin.castShadow=distance<63;
          person.poseIn=distance>45?.12:0;
        }
      }
      for(const car of vehicles){car.x=car.mesh.position.x;car.z=car.mesh.position.z;car.yaw=car.mesh.rotation.y;}
      return driverHit;
    }
    return {setCars,update};
  }
  window.CostaPeople={create,pose,seatDriver,populate};
})();
