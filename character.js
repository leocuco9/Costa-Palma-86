(function (global) {
  "use strict";
  var T=global.THREE;
  if(!T)return;

  var TAU=Math.PI*2, THIGH=.435, SHIN=.415, ANKLE=.075;
  var sphereCache={};
  function clamp(n,min,max){return Math.max(min,Math.min(max,n));}
  function mix(a,b,t){return a+(b-a)*t;}
  function damp(a,b,rate,dt){return mix(a,b,1-Math.exp(-rate*dt));}
  function fract(n){return n-Math.floor(n);}
  function group(parent,x,y,z){
    var g=new T.Group();g.position.set(x||0,y||0,z||0);parent.add(g);return g;
  }
  function material(color,roughness,metalness){
    return new T.MeshStandardMaterial({color:color,roughness:roughness==null?.85:roughness,metalness:metalness||0});
  }
  function mesh(parent,geometry,mat,x,y,z){
    var m=new T.Mesh(geometry,mat);
    m.position.set(x||0,y||0,z||0);m.castShadow=true;m.receiveShadow=true;
    parent.add(m);return m;
  }
  function sphere(parent,mat,rx,ry,rz,x,y,z,width,height){
    width=width||24;height=height||16;
    var key=width+":"+height;
    var geo=sphereCache[key]||(sphereCache[key]=new T.SphereGeometry(1,width,height));
    var m=mesh(parent,geo,mat,x,y,z);m.scale.set(rx,ry,rz);return m;
  }
  function block(parent,mat,w,h,d,x,y,z){
    return mesh(parent,new T.BoxGeometry(w,h,d),mat,x,y,z);
  }
  function shape(parent,mat,positions,index){
    var geo=new T.BufferGeometry();
    geo.setAttribute("position",new T.Float32BufferAttribute(positions,3));
    geo.setIndex(index);geo.computeVertexNormals();
    return mesh(parent,geo,mat);
  }
  function line(parent,mat,points,radius,segments,sides){
    var vectors=points.map(function(p){return new T.Vector3(p[0],p[1],p[2]);});
    var curve=vectors.length===2?new T.LineCurve3(vectors[0],vectors[1]):new T.CatmullRomCurve3(vectors);
    return mesh(parent,new T.TubeGeometry(curve,segments||16,radius,sides||8,false),mat);
  }
  function signedPow(value,exponent){return Math.sign(value)*Math.pow(Math.abs(value),exponent);}

  // Each horizontal contour has its own width, depth and center. This gives the
  // clothes, face and limbs an anatomical silhouette instead of stacked cubes.
  function loftGeometry(rows,sectors,sculpt){
    var vertices=[],uvs=[],indices=[],stride=sectors+1;
    var minY=rows[0][0],height=Math.max(.001,rows[rows.length-1][0]-minY);
    for(var r=0;r<rows.length;r++){
      var row=rows[r],exponent=row[5]||1;
      for(var s=0;s<=sectors;s++){
        var u=s/sectors,theta=Math.PI/2+u*TAU;
        var x=signedPow(Math.cos(theta),exponent)*row[1]+(row[4]||0);
        var z=signedPow(Math.sin(theta),exponent)*row[2]+(row[3]||0);
        var y=row[0];
        if(sculpt){var p=sculpt(x,y,z,theta);x=p[0];y=p[1];z=p[2];}
        vertices.push(x,y,z);uvs.push(u,(row[0]-minY)/height);
      }
    }
    for(var i=0;i<rows.length-1;i++){
      for(var j=0;j<sectors;j++){
        var a=i*stride+j,b=a+1,c=a+stride,d=c+1;
        indices.push(a,c,b,b,c,d);
      }
    }
    var bottom=vertices.length/3,first=rows[0];
    vertices.push(first[4]||0,first[0],first[3]||0);uvs.push(.5,0);
    var top=vertices.length/3,last=rows[rows.length-1],offset=(rows.length-1)*stride;
    vertices.push(last[4]||0,last[0],last[3]||0);uvs.push(.5,1);
    for(var k=0;k<sectors;k++){
      indices.push(bottom,k,k+1,top,offset+k+1,offset+k);
    }
    var g=new T.BufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute(vertices,3));
    g.setAttribute("uv",new T.Float32BufferAttribute(uvs,2));
    g.setIndex(indices);g.computeVertexNormals();
    var normal=g.getAttribute("normal");
    // Smooth the duplicate vertices at the texture seam.
    for(var n=0;n<rows.length;n++){
      var i0=n*stride,i1=i0+sectors;
      var nx=normal.getX(i0)+normal.getX(i1),ny=normal.getY(i0)+normal.getY(i1),nz=normal.getZ(i0)+normal.getZ(i1);
      var len=Math.hypot(nx,ny,nz)||1;
      normal.setXYZ(i0,nx/len,ny/len,nz/len);normal.setXYZ(i1,nx/len,ny/len,nz/len);
    }
    return g;
  }
  function loft(parent,mat,rows,sectors,sculpt){
    return mesh(parent,loftGeometry(rows,sectors,sculpt),mat);
  }
  function fabricTexture(kind){
    var canvas=document.createElement("canvas");canvas.width=512;canvas.height=512;
    var c=canvas.getContext("2d"),i,x,y;
    if(kind==="shirt"){
      c.fillStyle="#287e82";c.fillRect(0,0,512,512);
      // Original coastal resort fabric: warm geometric lines and stylized waves.
      for(i=-2;i<7;i++){
        c.save();c.translate(i*135,0);
        c.strokeStyle="#7cc6b4";c.lineWidth=16;c.beginPath();
        c.moveTo(-106,520);c.bezierCurveTo(135,385,-76,177,168,-15);c.stroke();
        c.strokeStyle="#dcb077";c.lineWidth=4;c.beginPath();
        c.moveTo(-89,520);c.bezierCurveTo(152,385,-59,177,185,-15);c.stroke();c.restore();
      }
      for(i=0;i<34;i++){
        x=(i*137.51)%512;y=(i*89.17+37)%512;
        c.save();c.translate(x,y);c.rotate((i%7)*.8);
        c.fillStyle=i%3===0?"#e3b17c":"#91ccb5";
        c.beginPath();c.ellipse(0,0,3,14,0,0,TAU);c.fill();
        c.beginPath();c.ellipse(-6,7,3,9,-.7,0,TAU);c.fill();
        c.beginPath();c.ellipse(6,7,3,9,.7,0,TAU);c.fill();
        c.restore();
      }
      c.strokeStyle="rgba(238,255,226,.075)";c.lineWidth=1;
      for(x=0;x<512;x+=5){c.beginPath();c.moveTo(x,0);c.lineTo(x,512);c.stroke();}
    }else{
      c.fillStyle=kind==="denim"?"#354c68":"#e6dfca";c.fillRect(0,0,512,512);
      c.strokeStyle=kind==="denim"?"rgba(161,183,203,.13)":"rgba(123,111,96,.1)";c.lineWidth=1;
      for(i=-512;i<1024;i+=5){c.beginPath();c.moveTo(i,0);c.lineTo(i+512,512);c.stroke();}
      c.strokeStyle="rgba(15,27,45,.085)";
      for(i=0;i<512;i+=4){c.beginPath();c.moveTo(0,i);c.lineTo(512,i);c.stroke();}
    }
    var tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
    return tex;
  }
  function makeMaterials(){
    function mapped(kind,roughness){return new T.MeshStandardMaterial({map:fabricTexture(kind),roughness:roughness||.88});}
    var result={
      shirt:mapped("shirt"),sleeve:material(0x287e82),trim:material(0x225c65),pale:material(0xf2dcb2),
      tee:material(0xe6dfca),denim:mapped("denim"),stitch:material(0x657b8e),
      jeansDark:material(0x293a51),belt:material(0x3b2c2b),metal:material(0xbfc7c4,.36,.65),
      skin:material(0xc98a65,.82),skinShade:material(0xa86c53,.91),lip:material(0xa75e50,.86),
      hair:material(0x322526,.9),hairLight:material(0x493536,.87),white:material(0xe6e3d6,.55),
      iris:material(0x59554a,.45),pupil:material(0x1d2023,.37),
      sole:material(0xada69d,.94),shoe:material(0xe9e4d6,.64),shoeAccent:material(0xd0755e,.83)
    };
    result.pale.side=T.DoubleSide;result.tee.side=T.DoubleSide;result.trim.side=T.DoubleSide;result.shoeAccent.side=T.DoubleSide;
    return result;
  }
  function makeTorso(hips,m){
    loft(hips,m.denim,[
      [-.075,.137,.104,.005,0,.83],[-.045,.167,.128,.012,0,.83],[.01,.182,.136,.01,0,.82],
      [.06,.177,.131,.004,0,.85],[.105,.155,.112,0,0,.85],[.133,.145,.103,0,0,.85]
    ],36);
    loft(hips,m.belt,[[.078,.17,.126,0,0,.82],[.087,.174,.129,0,0,.82],[.113,.154,.114,0,0,.82],[.119,.15,.11,0,0,.82]],32);
    block(hips,m.metal,.062,.034,.013,0,.098,-.13);
    block(hips,m.belt,.035,.016,.015,0,.098,-.138);
    for(var i=0;i<5;i++){
      var a=(i+.3)*TAU/5;
      var loop=block(hips,m.jeansDark,.014,.049,.012,Math.cos(a)*.16,.098,Math.sin(a)*.122);
      loop.rotation.y=-a;
    }
    [-1,1].forEach(function(s){
      var pocket=shape(hips,m.jeansDark,[s*.035,.013,.137,s*.119,.013,.111,s*.131,-.041,.102,s*.079,-.066,.119,s*.029,-.035,.135],[0,1,2,0,2,3,0,3,4]);
      pocket.material.side=T.DoubleSide;
      line(hips,m.stitch,[[s*.035,.012,.142],[s*.119,.012,.116],[s*.131,-.041,.109],[s*.079,-.066,.126],[s*.029,-.035,.142]],.003,20,6);
    });
    var spine=group(hips,0,.035,0);
    loft(spine,m.shirt,[
      [.025,.151,.116,.005,0,.89],[.066,.169,.123,.006,0,.89],[.115,.163,.116,.003,0,.89],
      [.18,.171,.122,0,0,.87],[.25,.188,.136,0,0,.87],[.32,.213,.145,.003,0,.86],
      [.392,.229,.143,.004,0,.85],[.438,.231,.134,.006,0,.87],[.478,.206,.116,.006,0,.88],
      [.511,.158,.095,.003,0,.93],[.531,.096,.074,.001,0,.96]
    ],48);
    loft(spine,m.skin,[[.484,.068,.066,0],[.516,.081,.074,0],[.55,.07,.065,0],[.60,.067,.063,0],[.635,.065,.06,0]],28);
    // Open collar and undershirt contour.
    shape(spine,m.tee,[
      -.057,.052,-.120,.057,.052,-.120,-.065,.202,-.135,.065,.202,-.135,
      -.075,.356,-.149,.075,.356,-.149,-.092,.465,-.129,.092,.465,-.129,
      -.053,.505,-.094,.053,.505,-.094
    ],[0,2,1,1,2,3,2,4,3,3,4,5,4,6,5,5,6,7,6,8,7,7,8,9]);
    [-1,1].forEach(function(s){
      shape(spine,m.pale,[
        s*.058,.504,-.087,s*.112,.522,-.08,s*.178,.472,-.113,
        s*.105,.388,-.158,s*.069,.461,-.144
      ],[0,1,4,1,2,3,1,3,4]);
      line(spine,m.trim,[[s*.067,.405,-.143],[s*.06,.3,-.148],[s*.053,.18,-.132],[s*.052,.055,-.124]],.006,20,8);
      for(var y=.09;y<.39;y+=.096)sphere(spine,m.pale,.009,.009,.005,s*.066,y,-.143,12,8);
    });
    // Back yoke and stitched pocket give the third-person view recognizable details.
    line(spine,m.trim,[[-.18,.387,.113],[-.115,.357,.143],[0,.344,.152],[.115,.357,.143],[.18,.387,.113]],.0055,24,8);
    line(spine,m.pale,[[-.078,.511,.077],[0,.533,.081],[.078,.511,.077]],.008,18,8);
    shape(spine,m.trim,[.095,.326,-.137,.176,.326,-.105,.165,.23,-.117,.11,.216,-.139,.093,.265,-.145],[0,1,2,0,2,3,0,3,4]);
    line(spine,m.pale,[[.098,.329,-.141],[.175,.329,-.11]],.004,10,6);
    return spine;
  }
  function makeHair(head,m){
    var positions=[],colors=[],indices=[],segments=56,rows=22;
    var dark=new T.Color(0x322526),light=new T.Color(0x574039);
    for(var r=0;r<=rows;r++){
      var v=r/rows;
      for(var s=0;s<=segments;s++){
        var a=Math.PI/2+TAU*s/segments,front=Math.max(0,-Math.sin(a)),back=Math.max(0,Math.sin(a));
        var limit=1.78+back*.39-front*.52;
        var phi=.002+v*limit;
        var ridge=Math.sin(a*13+phi*6)*.0028+Math.cos(a*7-phi*3)*.0023;
        var quiff=Math.pow(front,4)*Math.sin(phi)*(.019+.009*Math.cos(a*3));
        var x=Math.cos(a)*Math.sin(phi)*(.113+ridge)+.014*Math.pow(1-v,1.8);
        var y=.203+Math.cos(phi)*(.14+ridge)+quiff;
        var z=Math.sin(a)*Math.sin(phi)*(.119+ridge)+.014-.018*Math.pow(1-v,2);
        positions.push(x,y,z);
        var color=dark.clone().lerp(light,.18+(Math.sin(a*13+phi*6)+1)*.14+.16*(1-v));
        colors.push(color.r,color.g,color.b);
      }
    }
    var stride=segments+1;
    for(var i=0;i<rows;i++)for(var j=0;j<segments;j++){
      var a0=i*stride+j,b=a0+1,c=a0+stride,d=c+1;
      indices.push(a0,b,c,b,d,c);
    }
    var geom=new T.BufferGeometry();
    geom.setAttribute("position",new T.Float32BufferAttribute(positions,3));geom.setAttribute("color",new T.Float32BufferAttribute(colors,3));
    geom.setIndex(indices);geom.computeVertexNormals();
    var hairMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.87,side:T.DoubleSide});
    mesh(head,geom,hairMat);
    // Short brushed ridges along the crown, modeled as separate locks.
    for(var k=0;k<5;k++){
      var dx=(k-2)*.032;
      line(head,k%2?m.hair:m.hairLight,[[dx,.273,-.075],[dx+.012,.326,-.047],[dx+.024,.348,.007],[dx+.027,.316,.071]],.0055,18,8);
    }
  }
  function makeHead(spine,m){
    var head=group(spine,0,.605,0);
    loft(head,m.skin,[
      [.002,.039,.053,-.001],[.018,.056,.063,-.004],[.039,.072,.073,-.008],
      [.061,.084,.083,-.010],[.086,.093,.09,-.008],[.11,.099,.097,-.003],
      [.135,.102,.102,.001],[.16,.104,.107,.004],[.183,.102,.109,.007],
      [.207,.100,.11,.010],[.231,.095,.105,.013],[.254,.087,.096,.017],
      [.278,.069,.077,.019],[.30,.043,.05,.018],[.319,.009,.012,.016]
    ],56,function(x,y,z,a){
      var front=Math.max(0,-Math.sin(a));
      var cheeks=Math.exp(-Math.pow((y-.132)/.026,2))*Math.exp(-Math.pow((Math.abs(x)-.066)/.026,2));
      var sockets=Math.exp(-Math.pow((y-.165)/.019,2))*Math.exp(-Math.pow((Math.abs(x)-.044)/.021,2));
      return [x,y,z-front*(.006*cheeks-.004*sockets)];
    });
    [-1,1].forEach(function(s){
      var ear=sphere(head,m.skin,.026,.049,.025,s*.104,.148,.007,22,16);ear.rotation.z=s*-.12;
      sphere(head,m.skinShade,.014,.032,.016,s*.115,.149,.001,18,12);
      sphere(head,m.skin,.009,.023,.012,s*.116,.136,-.012,16,12);
      sphere(head,m.skinShade,.030,.015,.009,s*.045,.165,-.089,20,14);
      sphere(head,m.white,.024,.0091,.009,s*.045,.167,-.098,24,16);
      sphere(head,m.iris,.0087,.0082,.0055,s*.044,.167,-.107,20,14);
      sphere(head,m.pupil,.0048,.006,.003,s*.044,.167,-.111,18,12);
      sphere(head,m.white,.0022,.0022,.0015,s*.042,.170,-.114,12,8);
      line(head,m.skinShade,[[s*.021,.167,-.1],[s*.043,.177,-.104],[s*.065,.169,-.097]],.0027,16,8);
      line(head,m.hair,[[s*.021,.194,-.102],[s*.043,.197,-.104],[s*.068,.192,-.093]],.0045,18,8);
      sphere(head,m.skin,.018,.014,.019,s*.016,.117,-.117,20,14);
      sphere(head,m.skinShade,.006,.004,.004,s*.013,.112,-.132,16,10);
    });
    // Nose bridge and tip.
    loft(head,m.skin,[[.112,.017,.015,-.119],[.119,.021,.025,-.12],[.133,.017,.022,-.116],[.149,.012,.016,-.109],[.172,.009,.008,-.102],[.183,.008,.005,-.099]],24);
    sphere(head,m.skin,.018,.014,.015,0,.124,-.13,24,16);
    line(head,m.lip,[[-.028,.078,-.094],[-.011,.081,-.104],[0,.079,-.107],[.011,.081,-.104],[.028,.078,-.094]],.0042,24,8);
    line(head,m.skinShade,[[-.025,.074,-.097],[0,.073,-.106],[.025,.074,-.097]],.0024,20,8);
    makeHair(head,m);
    return head;
  }
  function makeHand(parent,m,side){
    var hand=group(parent,0,-.265,0);
    sphere(hand,m.skin,.039,.061,.027,0,-.046,0,28,20);
    for(var i=0;i<4;i++){
      var x=(i-1.5)*.0175,y=-.098+(i===0||i===3?.008:0),length=i===0?.034:i===3?.031:.041;
      var finger=sphere(hand,m.skin,.0097,length,.0097,x,y,-.005,16,12);
      finger.rotation.x=.13+(i%2)*.04;
      sphere(hand,m.skin,.0098,.012,.0098,x,y-length*.65,-.008,14,10);
    }
    var thumb=sphere(hand,m.skin,.013,.037,.014,-side*.035,-.05,-.009,20,14);
    thumb.rotation.z=side*.42;
    return hand;
  }
  function makeArm(spine,m,side){
    var upper=group(spine,side*.218,.444,.005);
    loft(upper,m.sleeve,[
      [-.184,.081,.077,-.002,0,.83],[-.156,.087,.086,0,0,.86],[-.097,.096,.09,.001,0,.88],
      [-.043,.101,.094,.003,0,.89],[.016,.087,.086,.001,0,.91],[.053,.052,.056,0]
    ],32);
    loft(upper,m.trim,[[-.181,.082,.078],[-.168,.087,.082],[-.158,.087,.083]],28);
    loft(upper,m.skin,[[-.303,.054,.054],[-.264,.063,.061],[-.217,.071,.068],[-.156,.077,.073]],28);
    var elbow=group(upper,0,-.292,0);
    sphere(elbow,m.skin,.058,.064,.057,0,-.008,0,24,16);
    loft(elbow,m.skin,[[-.27,.035,.037],[-.24,.038,.041],[-.18,.045,.046],[-.123,.055,.053],[-.068,.064,.061],[-.013,.058,.057],[.025,.051,.05]],32);
    if(side<0){
      loft(elbow,m.belt,[[-.242,.042,.044],[-.217,.043,.045]],28);
      block(elbow,m.metal,.052,.043,.014,0,-.23,.045);
      block(elbow,m.hair,.035,.029,.009,0,-.23,.055);
    }else{
      loft(elbow,m.pale,[[-.241,.041,.043],[-.232,.041,.043]],24);
    }
    var hand=makeHand(elbow,m,side);
    upper.rotation.z=side*.105;
    return{upper:upper,elbow:elbow,hand:hand,side:side};
  }
  function makeShoe(shin,m){
    var ankle=group(shin,0,-SHIN,0);
    var contour=[
      [-.073,.064,.145,-.064,0,.74],[-.06,.071,.151,-.067,0,.72],
      [-.035,.072,.151,-.066,0,.74],[-.021,.067,.146,-.064,0,.77]
    ];
    loft(ankle,m.sole,contour,40);
    loft(ankle,m.pale,[[-.049,.072,.151,-.066,0,.74],[-.032,.073,.152,-.066,0,.74]],40);
    loft(ankle,m.shoe,[
      [-.032,.068,.143,-.067,0,.77],[-.012,.069,.141,-.065,0,.79],[.009,.064,.132,-.058,0,.82],
      [.027,.058,.111,-.037,0,.85],[.053,.051,.071,-.012],[.07,.041,.052,.002]
    ],40);
    loft(ankle,m.shoeAccent,[[.029,.053,.071,.006,0,.76],[.043,.052,.065,.006,0,.76],[.064,.044,.055,.003]],32);
    [-1,1].forEach(function(s){
      shape(ankle,m.shoeAccent,[s*.065,-.012,-.137,s*.067,-.001,-.065,s*.052,.024,-.032,s*.056,.013,-.1],[0,1,2,0,2,3]);
    });
    for(var i=0;i<3;i++){
      var z=-.103+i*.028;
      line(ankle,m.pale,[[-.043,.019+i*.009,z],[0,.025+i*.009,z-.007],[.043,.019+i*.009,z]],.0033,10,6);
    }
    return ankle;
  }
  function makeLeg(hips,m,side){
    var upper=group(hips,side*.109,-.004,0);
    loft(upper,m.denim,[
      [-THIGH-.022,.069,.066,0,0,.87],[-.385,.073,.074,.002,0,.87],[-.31,.084,.081,.002,0,.86],
      [-.23,.09,.089,.004,0,.86],[-.15,.105,.096,.006,0,.86],[-.07,.107,.105,.004,0,.89],
      [.014,.089,.101,.004,0,.89],[.045,.077,.084,.006,0,.91]
    ],36);
    line(upper,m.stitch,[[side*.106,-.055,.004],[side*.1,-.14,.004],[side*.09,-.24,.003],[side*.071,-.397,.001]],.0032,20,8);
    var knee=group(upper,0,-THIGH,0);
    sphere(knee,m.denim,.071,.076,.071,0,-.001,0,28,20);
    loft(knee,m.denim,[
      [-SHIN+.016,.042,.044,.001,0,.81],[-.355,.05,.05,.003,0,.82],[-.29,.057,.055,.006,0,.86],
      [-.213,.069,.069,.006,0,.86],[-.147,.077,.075,.004,0,.87],[-.074,.075,.074,.002,0,.86],
      [-.016,.069,.069,0,0,.87],[.025,.06,.06,0,0,.9]
    ],36);
    loft(knee,m.jeansDark,[[-SHIN+.019,.044,.047,.001,0,.83],[-SHIN+.035,.047,.05,.001,0,.83]],28);
    line(knee,m.stitch,[[side*.068,-.04,0],[side*.077,-.145,.004],[side*.068,-.22,.006],[side*.046,-.375,.003]],.0031,20,8);
    var ankle=makeShoe(knee,m);
    return{upper:upper,knee:knee,ankle:ankle,side:side};
  }
  function makeContactShadow(person){
    var canvas=document.createElement("canvas");canvas.width=128;canvas.height=128;
    var c=canvas.getContext("2d"),g=c.createRadialGradient(64,64,5,64,64,64);
    g.addColorStop(0,"rgba(18,25,37,.72)");g.addColorStop(.4,"rgba(18,25,37,.35)");g.addColorStop(1,"rgba(18,25,37,0)");
    c.fillStyle=g;c.fillRect(0,0,128,128);
    var texture=new T.CanvasTexture(canvas);
    var shadow=new T.Mesh(new T.PlaneGeometry(1.25,1.45),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false,opacity:.62,polygonOffset:true,polygonOffsetFactor:-1}));
    shadow.rotation.x=-Math.PI/2;shadow.position.set(0,.005,0);person.add(shadow);
    return shadow;
  }
  function triangleCount(person){
    var count=0;
    person.traverse(function(o){if(o.isMesh&&o.geometry)count+=(o.geometry.index?o.geometry.index.count:o.geometry.getAttribute("position").count)/3;});
    return Math.round(count);
  }
  // Combine the fixed details inside each articulated part. The joints stay
  // independent, while many small meshes use a single material draw call.
  function mergeStaticDetails(parent){
    var original=parent.children.slice(),batches=new Map();
    original.forEach(function(child){
      if(!child.isMesh){mergeStaticDetails(child);return;}
      if(Array.isArray(child.material)||!child.geometry||!child.geometry.getAttribute("normal"))return;
      var key=child.material.uuid+":"+child.castShadow+":"+child.receiveShadow;
      if(!batches.has(key))batches.set(key,[]);batches.get(key).push(child);
    });
    batches.forEach(function(parts){
      if(parts.length<2)return;
      var positions=[],normals=[],uvs=[],colors=[],indices=[],count=0;
      var hasColor=parts.some(function(part){return !!part.geometry.getAttribute("color");});
      var p=new T.Vector3(),n=new T.Vector3(),normalMatrix=new T.Matrix3();
      parts.forEach(function(part){
        var g=part.geometry,pos=g.getAttribute("position"),normal=g.getAttribute("normal");
        var uv=g.getAttribute("uv"),color=g.getAttribute("color"),index=g.index;
        part.updateMatrix();normalMatrix.getNormalMatrix(part.matrix);
        for(var i=0;i<pos.count;i++){
          p.fromBufferAttribute(pos,i).applyMatrix4(part.matrix);n.fromBufferAttribute(normal,i).applyNormalMatrix(normalMatrix);
          positions.push(p.x,p.y,p.z);normals.push(n.x,n.y,n.z);
          uvs.push(uv?uv.getX(i):0,uv?uv.getY(i):0);
          if(hasColor)colors.push(color?color.getX(i):1,color?color.getY(i):1,color?color.getZ(i):1);
        }
        for(var j=0;j<(index?index.count:pos.count);j++)indices.push(count+(index?index.getX(j):j));
        count+=pos.count;
      });
      var geo=new T.BufferGeometry();
      geo.setAttribute("position",new T.Float32BufferAttribute(positions,3));
      geo.setAttribute("normal",new T.Float32BufferAttribute(normals,3));
      geo.setAttribute("uv",new T.Float32BufferAttribute(uvs,2));
      if(hasColor)geo.setAttribute("color",new T.Float32BufferAttribute(colors,3));
      geo.setIndex(indices);geo.computeBoundingSphere();
      var combined=new T.Mesh(geo,parts[0].material);
      combined.castShadow=parts[0].castShadow;combined.receiveShadow=parts[0].receiveShadow;
      parts.forEach(function(part){parent.remove(part);});parent.add(combined);
    });
  }
  function create(){
    var hero=new T.Group(),m=makeMaterials();
    hero.name="Leo Marin · detailed hero";
    var hips=group(hero,0,.903,0),spine=makeTorso(hips,m),head=makeHead(spine,m);
    var rig={
      hips:hips,spine:spine,head:head,arms:[makeArm(spine,m,-1),makeArm(spine,m,1)],
      legs:[makeLeg(hips,m,-1),makeLeg(hips,m,1)],shadow:makeContactShadow(hero),
      phase:0,movement:0,run:0,turn:0,air:0,landing:0,wasAir:false
    };
    hero.userData.heroRig=rig;
    mergeStaticDetails(hero);
    hero.userData.triangleCount=triangleCount(hero);
    animate(hero,{dt:.1,speed:0,elapsed:0,airborne:false,headYaw:0,pitch:0,height:0});
    return hero;
  }
  function footTarget(phase,span,stance,lift){
    var t=fract(phase);
    if(t<stance)return{z:mix(-span,span,t/stance),y:ANKLE,roll:Math.sin(t/stance*Math.PI)*.025};
    var u=(t-stance)/(1-stance),smooth=u*u*(3-2*u);
    return{z:mix(span,-span,smooth),y:ANKLE+Math.sin(u*Math.PI)*lift,roll:-Math.sin(u*Math.PI)*.14};
  }
  function solveLeg(leg,target,hipsY){
    var down=hipsY-.004-target.y,front=-target.z;
    var distance=Math.hypot(down,front),max=THIGH+SHIN-.004,min=Math.abs(THIGH-SHIN)+.005;
    var length=clamp(distance,min,max),factor=length/(distance||1);down*=factor;front*=factor;
    var knee=-Math.acos(clamp((length*length-THIGH*THIGH-SHIN*SHIN)/(2*THIGH*SHIN),-1,1));
    var thigh=Math.atan2(front,down)-Math.atan2(SHIN*Math.sin(knee),THIGH+SHIN*Math.cos(knee));
    leg.upper.rotation.x=thigh;leg.knee.rotation.x=knee;
    leg.ankle.rotation.x=-thigh-knee+target.roll;
    leg.upper.rotation.z=leg.side*.015;
  }
  function animate(person,state){
    var rig=person.userData.heroRig;if(!rig)return;
    var dt=clamp(state.dt||.016,.001,.12),speed=Math.max(0,state.speed||0),clock=state.elapsed||0;
    var moving=clamp(speed/.95,0,1),running=clamp((speed-3.25)/2.7,0,1);
    rig.movement=damp(rig.movement,moving,12,dt);
    rig.run=damp(rig.run,running,9,dt);
    rig.turn=damp(rig.turn,clamp(state.turn||0,-1,1),8,dt);
    rig.air=damp(rig.air,state.airborne?1:0,16,dt);
    if(rig.wasAir&&!state.airborne)rig.landing=1;
    rig.wasAir=!!state.airborne;rig.landing=Math.max(0,rig.landing-dt*5.8);
    var span=(.36+.10*rig.run)*rig.movement;
    var stance=.58-.20*rig.run,lift=(.115+.17*rig.run)*rig.movement;
    if(speed>.06&&!state.airborne)rig.phase+=dt*clamp(speed*stance/Math.max(.14,2*span),.55,3.18);
    var targets=rig.legs.map(function(leg,i){
      var t=footTarget(rig.phase+i*.5,span,stance,lift);
      t.z+=leg.side*.036*(1-rig.movement);
      if(rig.air>.01){
        var airZ=i===0?-.19:.18,airY=i===0?.245:.18;
        t.z=mix(t.z,airZ,rig.air);
        t.y=mix(t.y,airY,rig.air);
        t.roll=mix(t.roll,-.16,rig.air);
      }
      return t;
    });
    var hipTarget=.906-.025*rig.run-.055*rig.landing-.03*rig.air;
    targets.forEach(function(t){
      var reach=THIGH+SHIN-.012;
      hipTarget=Math.min(hipTarget,t.y+Math.sqrt(Math.max(.1,reach*reach-t.z*t.z)));
    });
    hipTarget+=Math.sin(clock*2.3)*.003*(1-rig.movement);
    rig.hips.position.y=damp(rig.hips.position.y,hipTarget,20,dt);
    targets.forEach(function(t,i){solveLeg(rig.legs[i],t,rig.hips.position.y);});
    var swing=Math.sin(rig.phase*TAU),strideRoll=Math.cos(rig.phase*TAU);
    rig.spine.rotation.x=damp(rig.spine.rotation.x,-.16*rig.run-.10*rig.air-.08*rig.landing,9,dt);
    rig.spine.rotation.y=damp(rig.spine.rotation.y,.065*swing*rig.movement,12,dt);
    rig.spine.rotation.z=damp(rig.spine.rotation.z,.028*strideRoll*rig.movement-.035*rig.turn,10,dt);
    rig.spine.scale.y=1+Math.sin(clock*2.25)*.005*(1-rig.movement);
    for(var i=0;i<rig.arms.length;i++){
      var arm=rig.arms[i],phase=(rig.phase+i*.5)*TAU;
      var armSwing=-Math.cos(phase)*(.42+.36*rig.run)*rig.movement;
      arm.upper.rotation.x=damp(arm.upper.rotation.x,armSwing+.16*rig.air,15,dt);
      arm.upper.rotation.z=damp(arm.upper.rotation.z,arm.side*(.10+.08*rig.run+.25*rig.air),13,dt);
      arm.elbow.rotation.x=damp(arm.elbow.rotation.x,.10+.87*rig.run+.26*rig.movement*Math.max(0,Math.cos(phase))+.40*rig.air,15,dt);
      arm.hand.rotation.x=-.045+rig.run*.10;
    }
    rig.head.rotation.y=damp(rig.head.rotation.y,clamp(state.headYaw||0,-.7,.7)*mix(1,.48,rig.movement),8,dt);
    rig.head.rotation.x=damp(rig.head.rotation.x,clamp(-(state.pitch||0)*.20,-.15,.16)+.06*rig.run,8,dt);
    var elevation=Math.max(0,state.height||0);
    rig.shadow.position.y=.007-elevation;rig.shadow.material.opacity=.62/(1+elevation*1.4);
    rig.shadow.scale.setScalar(1+elevation*.27);
  }
  function reset(person){
    if(!person.userData.heroRig)return;
    var rig=person.userData.heroRig;rig.movement=0;rig.run=0;rig.phase=0;rig.air=0;rig.landing=0;rig.wasAir=false;
    rig.hips.position.y=.903;
    animate(person,{dt:.12,speed:0,elapsed:0,airborne:false,headYaw:0,height:0});
  }
  global.CostaCharacter={create:create,animate:animate,reset:reset,loftGeometry:loftGeometry};
})(window);
