(function () {
  "use strict";
  const T = window.THREE, K = window.CostaMesh;
  const { box, bar, cylinder, quad, mesh, paint } = K;
  const coal = paint(0x212932), rubber = paint(0x23252a), chrome = paint(0xc8d1d1, true);
  const grille = paint(0x18202a), orange = paint(0xf79c34), leather = paint(0x785950);
  const glass = new T.MeshStandardMaterial({ color:0x7197a5, roughness:.17, metalness:.16,
    transparent:true, opacity:.53, depthWrite:false, side:T.DoubleSide });
  const whiteLight = new T.MeshStandardMaterial({color:0xf9e6bd, emissive:0xffdd9b, emissiveIntensity:.13, roughness:.22});
  const tireRing = new T.TorusGeometry(1, .075, 6, 32);
  const specs = {
    coupe: { name:"Brisa GT", length:4.48, width:1.88, waist:.79, roof:1.23, baseF:-.87, baseR:1.50, topF:-.30, topR:.72, axle:1.31, speed:43, accel:19.2 },
    sedan: { name:"Bahía LX", length:4.73, width:1.86, waist:.92, roof:1.49, baseF:-1.11, baseR:1.40, topF:-.66, topR:.86, axle:1.43, speed:35, accel:14.5 },
    wagon: { name:"Palmera Familiar", length:4.75, width:1.84, waist:.91, roof:1.55, baseF:-1.12, baseR:2.05, topF:-.62, topR:1.78, axle:1.43, speed:32, accel:13.0 },
    hatch: { name:"Chispa S", length:3.64, width:1.63, waist:.88, roof:1.42, baseF:-1.09, baseR:1.44, topF:-.58, topR:1.00, axle:1.10, speed:34, accel:16.5 },
    taxi: { name:"Sol 86 Taxi", length:4.85, width:1.93, waist:.92, roof:1.52, baseF:-1.12, baseR:1.45, topF:-.63, topR:.90, axle:1.46, speed:34, accel:15.2 },
    pickup: { name:"Marea 4×4", length:4.8, width:1.94, waist:1.04, roof:1.68, baseF:-1.12, baseR:.34, topF:-.68, topR:.21, axle:1.46, speed:31, accel:13.8 }
  };
  let serial = 0;
  const badgeMats = new Map();
  function badge(text, bg, fg) {
    const key = text + bg;
    if (badgeMats.has(key)) return badgeMats.get(key);
    const canvas = document.createElement("canvas");
    canvas.width = 256; canvas.height = 64;
    const c = canvas.getContext("2d");
    c.fillStyle = bg; c.fillRect(0,0,256,64);
    c.strokeStyle = fg; c.lineWidth=3; c.strokeRect(4,4,248,56);
    c.fillStyle=fg; c.font="bold 44px Arial"; c.textAlign="center"; c.textBaseline="middle";
    c.fillText(text,128,34,237);
    const tex=new T.CanvasTexture(canvas); tex.colorSpace=T.SRGBColorSpace; tex.anisotropy=4;
    const m=new T.MeshStandardMaterial({map:tex,roughness:.5,side:T.DoubleSide});
    badgeMats.set(key,m); return m;
  }
  function shell(body, s, color, radius, axleY) {
    const end=s.length/2, y=s.waist, sill=.25;
    const profile=new T.Shape();
    profile.moveTo(-end+.07,sill+.09);
    profile.lineTo(-end,.53); profile.lineTo(-end+.04,y-.17);
    profile.lineTo(-end+.29,y-.09); profile.lineTo(s.baseF,y+.012);
    profile.lineTo(s.baseR,y+.012); profile.lineTo(end-.20,y-.023);
    profile.lineTo(end-.025,y-.07); profile.lineTo(end,.46); profile.lineTo(end-.12,sill);
    for (const center of [s.axle,-s.axle]) {
      const r=radius+.055;
      profile.lineTo(center+r,sill);
      for (let i=0;i<=16;i++) {
        const a=i/16*Math.PI;
        profile.lineTo(center+Math.cos(a)*r,axleY+Math.sin(a)*r);
      }
      profile.lineTo(center-r,sill);
    }
    profile.closePath();
    const width=s.width-.12;
    const g=new T.ExtrudeGeometry(profile,{depth:width,bevelEnabled:true,bevelSegments:3,bevelThickness:.045,bevelSize:.038,curveSegments:12});
    g.translate(0,0,-width/2); g.rotateY(-Math.PI/2);
    mesh(body,g,color);
    box(body,coal,0,.37,0,s.width-.43,.26,s.length-.41);
  }
  function cabin(body,s,type,color) {
    const y=s.waist+.04, h=s.roof, w=s.width*.459, tw=s.width*.374;
    const f=s.baseF,r=s.baseR,ft=s.topF,rt=s.topR;
    quad(body,glass,[-w,y,f],[w,y,f],[tw,h,ft],[-tw,h,ft]);
    quad(body,glass,[w,y,r],[-w,y,r],[-tw,h,rt],[tw,h,rt]);
    for(const side of [-1,1]) {
      const a=side*w, b=side*tw;
      quad(body,glass,[a,y,f],[a,y,r],[b,h,rt],[b,h,ft]);
      bar(body,color,[a,y,f],[b,h,ft],.067,.075);
      bar(body,color,[a,y,r],[b,h,rt],type==="coupe"?.16:.085,.10);
      bar(body,chrome,[a,y+.018,f],[a,y+.018,r],.026);
      if(type!=="pickup") {
        const pillar=type==="coupe"?.58:(ft+rt)*.5;
        bar(body,coal,[a,y,pillar+.025],[b,h,pillar],.065,.07);
      }
      if(type==="wagon") bar(body,color,[a,y,1.22],[b,h,1.22],.07);
      const mirrorX=side*(s.width/2+.065);
      bar(body,coal,[a,y+.03,f+.18],[mirrorX,y+.1,f+.27],.056);
      box(body,color,mirrorX,y+.14,f+.26,.19,.105,.17);
      box(body,chrome,mirrorX,y+.14,f+.35,.155,.073,.014);
      const doorZ=type==="pickup"? .19 : type==="coupe" ? .75 : .13;
      const x=side*(s.width/2-.006);
      for(const dz of (["sedan","taxi","wagon"].includes(type)?[doorZ,Math.min(r-.18,1.13)]:[doorZ])){
        box(body,coal,x,y-.12,dz,.026,.057,.21);
        box(body,chrome,x+side*.012,y-.113,dz,.022,.023,.158);
        bar(body,coal,[x,y-.025,dz+.15],[x,y-.32,dz+.12],.013);
      }
      const trimLength=2*s.axle-.86;
      box(body,type==="coupe"?color:coal,x,.47,0,.026,.055,trimLength);
    }
    box(body,color,0,h+.031,(ft+rt)/2,tw*2+.055,.079,rt-ft+.065);
    bar(body,chrome,[-tw,h,ft],[tw,h,ft],.03);
    bar(body,coal,[-w*.84,y+.027,f-.014],[w*.32,y+.075,f+.043],.018);
    // The cabin has a dashboard, individual front seats, headrests and a steering wheel.
    box(body,coal,0,y+.045,f+.20,w*1.83,.12,.32);
    box(body,coal,0,y-.055,(f+r)/2,w*1.90,.12,r-f);
    const seatZ=type==="pickup"?-.10: .12;
    for(const side of [-1,1]){
      const sx=side*w*.53;
      box(body,leather,sx,y+.01,seatZ,.49,.12,.45);
      box(body,leather,sx,y+.095,seatZ+.18,.48,.31,.105).rotation.x=.12;
      box(body,leather,sx,y+.29,seatZ+.19,.25,.13,.105);
    }
    if(r>1) box(body,leather,0,y+.09,Math.min(rt,r-.22),w*1.66,.25,.17);
    const steering=mesh(body,new T.TorusGeometry(.144,.019,6,16),coal,-w*.53,y+.185,f+.35);
    steering.rotation.x=-.48;
  }
  function wheel(x,z,radius,axleY,type) {
    const assembly=new T.Group(), rotor=new T.Group(), side=Math.sign(x);
    assembly.position.set(x,axleY,z); assembly.add(rotor);
    const makeDisk=(mat,offset,radius,thickness,sides)=>{
      const disk=cylinder(rotor,mat,side*offset,0,0,radius,radius,thickness,sides);
      disk.rotation.z=Math.PI/2;
    };
    makeDisk(rubber,0,radius,.204,32);
    makeDisk(grille,.100,radius*.73,.016,24);
    const lip=mesh(rotor,tireRing,chrome,side*.116,0,0);
    lip.rotation.y=Math.PI/2; lip.scale.setScalar(radius*.64);
    const spokes=type==="coupe"?5:8;
    for(let i=0;i<spokes;i++){
      const a=i*Math.PI*2/spokes, rim=radius*.58;
      bar(rotor,chrome,[side*.113,Math.cos(a)*.042,Math.sin(a)*.042],
        [side*.113,Math.cos(a+.12)*rim,Math.sin(a+.12)*rim],.034,.037);
    }
    makeDisk(chrome,.12,radius*.234,.043,12);
    makeDisk(grille,.146,radius*.092,.008,12);
    K.batch(rotor);
    assembly.userData.rotor=rotor;
    return assembly;
  }
  function equipment(body,s,type,color,tail) {
    const end=s.length/2, w=s.width, y=s.waist;
    const lampY=y-.20;
    box(body,coal,0,lampY,-end-.012,w*.90,.17,.043);
    box(body,chrome,0,.45,-end-.018,w*.98,.095,.105);
    box(body,coal,0,.39,-end+.012,w*.96,.083,.15);
    box(body,chrome,0,.45,end+.01,w*.98,.087,.11);
    box(body,coal,0,.392,end-.006,w*.96,.074,.15);
    for(let j=0;j<4;j++) box(body,chrome,0,lampY-.049+j*.032,-end-.049,w*.30,.009,.014);
    for(const side of [-1,1]){
      if(type==="coupe"){
        const lamp=box(body,color,side*w*.30,y-.067,-end+.38,w*.27,.041,.32);
        lamp.rotation.x=-.062;
      }
      for(let j=0;j<2;j++) {
        const x=side*w*(.235+j*.11);
        box(body,whiteLight,x,lampY,-end-.055,w*.091,.113,.021);
        box(body,chrome,x,lampY-.060,-end-.052,w*.106,.012,.023);
      }
      box(body,orange,side*w*.437,lampY-.018,-end-.04,.075,.09,.032);
      box(body,grille,side*w*.32,y-.17,end+.015,w*.306,.18,.04);
      box(body,tail,side*w*.323,y-.16,end+.046,w*.26,.114,.024);
      box(body,orange,side*w*.425,y-.16,end+.06,.058,.11,.015);
      for(let j=0;j<3;j++) box(body,grille,side*w*(.23+j*.06),y-.16,end+.061,.012,.11,.008);
    }
    const plate=badge("CP · "+String(860+serial),"#f3e5b3","#26374b");
    quad(body,plate,[-.21,.52,end+.06],[.21,.52,end+.06],[.21,.68,end+.06],[-.21,.68,end+.06]);
    if(type==="taxi"){
      box(body,coal,0,s.roof+.10,0,.65,.065,.37);
      box(body,paint(0xffdf85),0,s.roof+.21,0,.56,.18,.24);
      quad(body,badge("TAXI","#ffdc72","#202122"),[.27,s.roof+.13,-.126],[-.27,s.roof+.13,-.126],[-.27,s.roof+.29,-.126],[.27,s.roof+.29,-.126]);
      for(const side of [-1,1]) for(let i=0;i<18;i++){
        box(body,grille,side*(w/2-.009),y-.20+(i%2)*.048,-.99+i*.11,.014,.048,.104);
      }
    }else if(type==="pickup"){
      const from=.41, to=end-.13, middle=(from+to)/2;
      box(body,coal,0,y+.032,middle,w*.81,.05,to-from);
      for(let i=-3;i<=3;i++) box(body,grille,i*.19,y+.067,middle,.06,.035,to-from-.10);
      for(const side of [-1,1]) box(body,color,side*w*.446,y+.144,middle,.12,.25,to-from);
      box(body,color,0,y+.135,to,w*.93,.25,.105);
      box(body,coal,0,y+.17,to+.06,.23,.055,.025);
      bar(body,chrome,[-w*.41,y+.14,.51],[-w*.36,s.roof-.065,.53],.07);
      bar(body,chrome,[w*.41,y+.14,.51],[w*.36,s.roof-.065,.53],.07);
      bar(body,chrome,[-w*.36,s.roof-.065,.53],[w*.36,s.roof-.065,.53],.07);
    }else if(type==="wagon"){
      for(const side of [-1,1]) {
        for(const z of [-.35,1.38]) box(body,coal,side*w*.28,s.roof+.11,z,.067,.12,.085);
        bar(body,chrome,[side*w*.28,s.roof+.166,-.38],[side*w*.28,s.roof+.166,1.43],.048);
      }
    }else if(type==="coupe"){
      for(const side of [-1,1]) box(body,coal,side*.52,y+.084,end-.35,.10,.20,.14);
      box(body,color,0,y+.196,end-.35,w*.89,.066,.235);
    }
  }
  function distantCar(s,type,enamel,radius) {
    const far=new T.Group();
    box(far,enamel,0,s.waist*.68,0,s.width-.04,s.waist*.67,s.length-.09);
    box(far,coal,0,.37,0,s.width-.12,.17,s.length-.16);
    const w=s.width*.46,tw=s.width*.374,y=s.waist,h=s.roof;
    const f=s.baseF,r=s.baseR,ft=s.topF,rt=s.topR,reflection=paint(0x536d78,true);
    quad(far,reflection,[-w,y,f],[w,y,f],[tw,h,ft],[-tw,h,ft]);
    quad(far,reflection,[w,y,r],[-w,y,r],[-tw,h,rt],[tw,h,rt]);
    for(const side of [-1,1]){
      quad(far,reflection,[side*w,y,f],[side*w,y,r],[side*tw,h,rt],[side*tw,h,ft]);
      for(const z of [-s.axle,s.axle]){
        cylinder(far,rubber,side*(s.width/2-.078),radius,z,radius,radius,.19,10).rotation.z=Math.PI/2;
      }
      box(far,whiteLight,side*s.width*.31,y-.16,-s.length/2,s.width*.23,.13,.04);
    }
    box(far,enamel,0,h,(rt+ft)/2,tw*2,.09,rt-ft+.045);
    if(type==="taxi")box(far,paint(0xffdb75),0,h+.14,0,.6,.22,.28);
    return K.batch(far);
  }
  function create(color,type="sedan") {
    serial++;
    const s=specs[type], root=new T.LOD(), near=new T.Group(),body=new T.Group();
    const enamel = new T.MeshStandardMaterial({color:type==="taxi"?0xf2bc36:color, roughness:.30,metalness:.27});
    enamel.userData.preserve=true;
    const tail=new T.MeshStandardMaterial({color:0xab2936,emissive:0xff2635,emissiveIntensity:.12,roughness:.27});
    near.add(body);
    const radius=type==="pickup"?.386:type==="hatch"?.303:.338, axleY=radius;
    shell(body,s,enamel,radius,axleY); cabin(body,s,type,enamel); equipment(body,s,type,enamel,tail);
    K.batch(body);
    const wheels=[];
    for(const z of [-s.axle,s.axle]) for(const side of [-1,1]){
      const unit=wheel(side*(s.width/2-.09),z,radius,axleY,type);
      near.add(unit); wheels.push(unit);
    }
    root.addLevel(near,0);root.addLevel(distantCar(s,type,enamel,radius),90,.14);
    root.name=s.name;
    root.userData={spec:s,type,wheels,body,tail,radius,halfWidth:s.width*.5,halfLength:s.length*.5};
    return root;
  }
  function update(car,dt,speed,steer,braking,pulling,night) {
    const d=car.userData, easing=1-Math.exp(-9*dt);
    for(let i=0;i<4;i++){
      const w=d.wheels[i];
      w.userData.rotor.rotation.x=(w.userData.rotor.rotation.x-speed*dt/d.radius)%(Math.PI*2);
      if(i<2) w.rotation.y=steer*.43;
    }
    d.body.rotation.z=T.MathUtils.lerp(d.body.rotation.z,-steer*Math.min(Math.abs(speed)/32,1)*.067,easing);
    d.body.rotation.x=T.MathUtils.lerp(d.body.rotation.x,braking?-.022:pulling?.012:0,easing);
    d.tail.emissiveIntensity=braking?2.45:.09+night*.72;
  }
  function nightLights(night) { whiteLight.emissiveIntensity=.1+night*2.7; }
  window.CostaVehicles={create,update,nightLights};
})();
