(function () {
  "use strict";
  var T=window.THREE,K=window.CostaMesh;
  var weapons=[
    {id:"pistol",name:"Pistola Palma",price:600,ammoPrice:80,magazine:12,pack:48,damage:34,interval:.30,reload:1.35,range:105},
    {id:"smg",name:"Subfusil Brisa",price:1800,ammoPrice:160,magazine:24,pack:96,damage:24,interval:.105,reload:1.8,range:85}
  ];
  function distance(a,b){return Math.hypot(a.x-b.x,a.z-b.z);}
  // Both pursuit and gunfire use the actual collision boxes of the current room.
  function blocked(a,b,boxes){
    for(var box of boxes){
      var low=0,high=1,axes=[[a.x,b.x-a.x,box.x-box.hw,box.x+box.hw],
        [a.z,b.z-a.z,box.z-box.hd,box.z+box.hd],[a.y,b.y-a.y,0,box.h||60]];
      for(var axis of axes){
        if(Math.abs(axis[1])<.00001){if(axis[0]<axis[2]||axis[0]>axis[3]){high=-1;break;}}
        else{
          var p=(axis[2]-axis[0])/axis[1],q=(axis[3]-axis[0])/axis[1];
          low=Math.max(low,Math.min(p,q));high=Math.min(high,Math.max(p,q));
          if(low>high)break;
        }
      }
      if(low<=high&&high>.01&&low<.995)return true;
    }
    return false;
  }
  function route(from,to,room,canMove){
    var step=room?.8:3.0;
    var start={x:from.x,z:from.z,g:0},queue=[start],visited=new Map(),best=start;
    function key(p){return Math.round((p.x-from.x)/step)+","+Math.round((p.z-from.z)/step);}
    start.f=distance(start,to);visited.set(key(start),start);
    for(var count=0;queue.length&&count<1100;count++){
      var at=0;for(var i=1;i<queue.length;i++)if(queue[i].f<queue[at].f)at=i;
      var node=queue.splice(at,1)[0];node.closed=true;
      if(distance(node,to)<distance(best,to))best=node;
      if(distance(node,to)<step*.65){best=node;break;}
      for(var offset of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){
        var next={x:node.x+offset[0]*step,z:node.z+offset[1]*step};
        if(!canMove(room,next.x,next.z))continue;
        if(offset[0]&&offset[1]&&(!canMove(room,node.x,next.z)||!canMove(room,next.x,node.z)))continue;
        var k=key(next),g=node.g+step*(offset[0]&&offset[1]?Math.SQRT2:1),old=visited.get(k);
        if(old&&old.g<=g)continue;
        next.g=g;next.f=g+distance(next,to);next.parent=node;visited.set(k,next);queue.push(next);
      }
    }
    var path=[];for(var n=best;n&&n.parent;n=n.parent)path.unshift({x:n.x,z:n.z});
    return path;
  }
  function makeGun(index){
    var gun=new T.Group(),metal=K.paint(0x323d49,true),grip=K.paint(0x745144);
    K.box(gun,metal,0,0,-.12,.13,.14,index===1?.60:.31);
    K.box(gun,grip,0,-.14,.005,.11,.25,.13);
    if(index===1){K.box(gun,metal,0,-.15,-.22,.09,.26,.12);K.box(gun,grip,0,0,.24,.14,.12,.25);}
    return gun;
  }
  function makeOfficer(){
    var root=new T.Group(),navy=K.paint(0x234970),dark=K.paint(0x1d2b3d),skin=K.paint(0xd8ad87),gold=K.paint(0xf0cd73);
    K.box(root,navy,0,1.15,0,.57,.60,.32);K.box(root,dark,0,.84,0,.59,.11,.34);
    var head=K.mesh(root,new T.SphereGeometry(.20,10,8),skin,0,1.64,0);head.scale.y=1.15;
    K.cylinder(root,navy,0,1.85,0,.23,.23,.12,12);K.box(root,dark,0,1.80,-.17,.38,.04,.22);
    K.box(root,gold,-.15,1.29,-.17,.09,.12,.025);
    var legs=[];
    for(var side of [-1,1]){
      var leg=new T.Group();leg.position.set(side*.16,.85,0);root.add(leg);
      K.box(leg,navy,0,-.32,0,.23,.64,.26);K.box(leg,dark,0,-.69,-.055,.25,.13,.36);legs.push(leg);
      K.box(root,navy,side*.36,1.20,-.16,.19,.25,.42);K.box(root,skin,side*.36,1.20,-.41,.16,.13,.15);
    }
    var gun=makeGun(0);gun.position.set(.35,1.25,-.53);root.add(gun);
    root.userData.legs=legs;return root;
  }
  function create(hooks){
    var officers=[],effects=[],health=100,selected=-1,inventory=[null,null],cooldown=0,reloading=0;
    var defeated=0,damageFlash=0,hitFlash=0,spawnTimer=0,spawnIndex=0,peace=0,shotHeld=false,serial=0;
    var gun=makeGun(0),saved={};
    try{saved=JSON.parse(localStorage.getItem("costa-palma-86-arms")||"{}");}catch(error){}
    weapons.forEach(function(w,i){
      var item=saved[w.id];if(!item)return;
      inventory[i]={loaded:T.MathUtils.clamp(Math.floor(Number(item.loaded)||0),0,w.magazine),
        reserve:T.MathUtils.clamp(Math.floor(Number(item.reserve)||0),0,999)};
    });
    if(inventory[0])selected=0;if(inventory[1])selected=1;
    if(selected===1)gun=makeGun(1);
    function save(){
      var data={};weapons.forEach(function(w,i){if(inventory[i])data[w.id]=inventory[i];});
      try{localStorage.setItem("costa-palma-86-arms",JSON.stringify(data));}catch(error){}
    }
    function scene(room){return room?room.scene:hooks.world;}
    function eye(p){return new T.Vector3(p.x,(p.y||.18)+1.2,p.z);}
    function clearShot(room,a,b){return !blocked(a,b,hooks.obstacles(room));}
    function buy(index,ammoOnly){
      var w=weapons[index];if(!w||defeated)return false;
      if(ammoOnly&&!inventory[index]){hooks.toast("Primero compra esa arma.");return false;}
      var owned=!!inventory[index],price=owned?w.ammoPrice:w.price;
      if(owned&&inventory[index].reserve>=999){hooks.toast("Ya tienes la munición al máximo.");return false;}
      if(!hooks.spend(price)){hooks.toast("Necesitas "+price+" $ del juego.");return false;}
      if(owned)inventory[index].reserve=Math.min(999,inventory[index].reserve+w.pack);
      else inventory[index]={loaded:w.magazine,reserve:w.pack};
      select(index);save();hooks.toast(owned?"Munición comprada · "+w.pack+" balas":w.name+" comprada. Clic o J para disparar; R para recargar.");
      return true;
    }
    function select(index){
      if(!inventory[index])return false;
      selected=index;reloading=0;gun.removeFromParent();gun=makeGun(index);return true;
    }
    function reload(){
      var item=inventory[selected],w=weapons[selected];
      if(!item||reloading||defeated||item.loaded===w.magazine||item.reserve===0)return false;
      reloading=w.reload;return true;
    }
    function tracer(room,a,b,color){
      var geometry=new T.BufferGeometry().setFromPoints([a,b]);
      var line=new T.Line(geometry,new T.LineBasicMaterial({color:color,transparent:true,opacity:.9}));
      scene(room).add(line);effects.push({object:line,life:.10});
    }
    function damage(amount){
      if(defeated)return;
      health=Math.max(0,health-amount);damageFlash=.38;peace=0;
      if(health===0){
        defeated=4;shotHeld=false;reloading=0;gun.visible=false;
        hooks.toast("Has caído. Reaparecerás en el centro; pierdes el botín y hasta 150 $.");
      }
    }
    function removeOfficer(officer){officer.mesh.removeFromParent();}
    function resetPolice(){officers.forEach(removeOfficer);officers.length=0;spawnTimer=0;}
    function spawn(room,point){
      var mesh=makeOfficer();mesh.position.set(point.x,.18,point.z);scene(room).add(mesh);
      var officer={id:++serial,mesh:mesh,room:room,health:100,cooldown:1.7+(serial%3)*.2,path:[],pathTime:0,
        time:0,deadTime:0,door:null};officers.push(officer);return officer;
    }
    function spawnNear(state){
      var target=state.room?state.door:state.actor;
      if(!target)return;
      for(var i=0;i<60;i++){
        var angle=(spawnIndex++*2.39996),radius=18+(i%4)*4;
        var point={x:target.x+Math.cos(angle)*radius,z:target.z+Math.sin(angle)*radius};
        if(!hooks.canMove(null,point.x,point.z))continue;
        if(officers.some(function(o){return o.health>0&&o.room===null&&distance(o.mesh.position,point)<3;}))continue;
        return spawn(null,point);
      }
    }
    function alarm(level){
      spawnTimer=0;
      var state=hooks.state();
      var wanted=Math.min(6,level+1);
      for(var i=officers.filter(function(o){return o.health>0;}).length;i<wanted;i++)spawnNear(state);
    }
    function seen(){
      var state=hooks.state();if(defeated)return false;
      return officers.some(function(o){return o.health>0&&o.room===state.room&&distance(o.mesh.position,state.actor)<58&&
        clearShot(o.room,eye(o.mesh.position),eye(state.actor));});
    }
    function shoot(){
      var state=hooks.state(),item=inventory[selected],w=weapons[selected];
      if(!state.running||state.inCar||defeated||cooldown>0||reloading)return false;
      if(!item){hooks.toast("No tienes arma. Pulsa B para comprar con dinero del juego.");return false;}
      if(!item.loaded){reload();return false;}
      item.loaded--;cooldown=w.interval;save();
      // The centre of the screen defines the ray, without automatically selecting a target.
      var aim=hooks.aim(),ray=new T.Ray(aim.origin.clone(),aim.direction.clone().normalize()),hit=null,closest=w.range;
      for(var o of officers){
        if(o.health<=0||o.room!==state.room)continue;
        var at=ray.intersectSphere(new T.Sphere(eye(o.mesh.position),.65),new T.Vector3());
        if(!at)continue;
        var d=at.distanceTo(ray.origin);
        if(d<closest&&clearShot(state.room,ray.origin,at)){closest=d;hit=o;}
      }
      var end=ray.at(closest,new T.Vector3()),muzzle=eye(state.actor).addScaledVector(aim.direction,.55);
      if(hit&&!clearShot(state.room,muzzle,end))hit=null;
      // End misses at the first wall, so tracers never draw through buildings or furniture.
      if(!hit){for(var t=1;t<=closest;t+=1){var p=ray.at(t,new T.Vector3());if(!clearShot(state.room,muzzle,p)){end=ray.at(Math.max(0,t-1),new T.Vector3());break;}}}
      tracer(state.room,muzzle,end,0xffd57a);
      hooks.reportCrime(hit?3:2,state.room?state.door:state.actor);
      if(hit){
        hit.health=Math.max(0,hit.health-w.damage);hitFlash=.2;
        if(hit.health===0){hit.deadTime=0;hooks.toast("Policía abatido · llegan refuerzos");}
      }
      return true;
    }
    function move(officer,target,dt){
      officer.pathTime-=dt;
      if(officer.pathTime<=0){
        officer.path=route(officer.mesh.position,target,officer.room,hooks.canMove);
        officer.pathTime=.8+(officer.id%3)*.15;
      }
      var next=officer.path[0];if(!next)return 0;
      var p=officer.mesh.position,d=distance(p,next),speed=officer.room?2.7:5.3;
      var amount=Math.min(d,speed*dt),dx=(next.x-p.x)/(d||1),dz=(next.z-p.z)/(d||1);
      if(hooks.canMove(officer.room,p.x+dx*amount,p.z+dz*amount)){
        p.x+=dx*amount;p.z+=dz*amount;
      }else officer.pathTime=0;
      if(distance(p,next)<.16)officer.path.shift();
      return amount;
    }
    function transfer(officer,room,point){
      officer.room=room;scene(room).add(officer.mesh);officer.mesh.position.set(point.x,.18,point.z);
      officer.path=[];officer.pathTime=0;officer.cooldown=Math.max(.7,officer.cooldown);
    }
    function updateOfficer(o,state,dt){
      o.time+=dt;o.cooldown=Math.max(0,o.cooldown-dt);
      if(o.health<=0){
        o.deadTime+=dt;o.mesh.rotation.z=Math.min(Math.PI/2,o.deadTime*3);
        o.mesh.position.y=.18-Math.min(.12,o.deadTime*.12);return;
      }
      var target=state.actor,same=o.room===state.room;
      if(!same){
        if(o.room){
          target={x:0,z:o.room.D-1.6};
          if(distance(o.mesh.position,target)<1.1&&o.door){
            var exit=hooks.streetExit(o.door);
            if(exit)transfer(o,null,exit);
            return;
          }
        }else{
          if(!state.door)return;
          target={x:state.door.x+state.door.sin*1.7,z:state.door.z+state.door.cos*1.7};
          if(distance(o.mesh.position,target)<3.4){
            var entry={x:0,z:state.room.D-2.2};
            if(hooks.canMove(state.room,entry.x,entry.z)){
              o.door=state.door;transfer(o,state.room,entry);
            }
            return;
          }
        }
      }
      var d=distance(o.mesh.position,target),sight=same&&d<(o.room?16:38)&&
        clearShot(o.room,eye(o.mesh.position),eye(state.actor));
      var moved=0;
      if(!sight||d>11)moved=move(o,target,dt);
      var dx=target.x-o.mesh.position.x,dz=target.z-o.mesh.position.z;
      o.mesh.rotation.y=Math.atan2(-dx,-dz);
      o.mesh.userData.legs.forEach(function(leg,i){leg.rotation.x=moved>.001?Math.sin(o.time*10+i*Math.PI)*.65:0;});
      if(sight&&o.cooldown===0&&clearShot(o.room,eye(o.mesh.position),eye(state.actor))){
        o.cooldown=1.2+(o.id%3)*.2;
        tracer(o.room,eye(o.mesh.position),eye(state.actor),0xff7763);damage(state.inCar?4:7);
      }
    }
    function update(dt){
      var state=hooks.state();if(!state.running)return;
      damageFlash=Math.max(0,damageFlash-dt);hitFlash=Math.max(0,hitFlash-dt);
      cooldown=Math.max(0,cooldown-dt);
      for(var i=effects.length-1;i>=0;i--){
        var effect=effects[i];effect.life-=dt;
        if(effect.life<=0){effect.object.removeFromParent();effect.object.geometry.dispose();effect.object.material.dispose();effects.splice(i,1);}
      }
      if(defeated){
        defeated=Math.max(0,defeated-dt);
        if(!defeated){health=100;peace=0;resetPolice();hooks.onDefeat();hooks.toast("Te has recuperado. Conservas tus armas. B abre la armería.");}
        return;
      }
      if(reloading){
        reloading=Math.max(0,reloading-dt);
        if(!reloading){var item=inventory[selected],needed=Math.min(weapons[selected].magazine-item.loaded,item.reserve);
          item.loaded+=needed;item.reserve-=needed;save();}
      }
      if(shotHeld||state.keys.has("j"))shoot();
      var heat=hooks.heat();
      if(heat){
        peace=0;spawnTimer-=dt;
        var alive=officers.filter(function(o){return o.health>0;}).length;
        if(spawnTimer<=0&&alive<Math.min(6,heat+1)){spawnNear(state);spawnTimer=5;}
        officers.forEach(function(o){updateOfficer(o,state,dt);});
        for(var n=officers.length-1;n>=0;n--){
          var o=officers[n];
          if(o.deadTime>12||(!o.room&&distance(o.mesh.position,state.room?state.door:state.actor)>180)){
            removeOfficer(o);officers.splice(n,1);
          }
        }
      }else{
        if(officers.length)resetPolice();peace+=dt;
        if(peace>8)health=Math.min(100,health+dt*5);
      }
    }
    function renderWeapon(){
      var state=hooks.state();
      gun.visible=state.running&&!state.inCar&&!defeated&&selected>=0;
      if(!gun.visible)return;
      if(gun.parent!==scene(state.room))scene(state.room).add(gun);
      var direction=hooks.aim().direction.clone().normalize(),right=new T.Vector3(-direction.z,0,direction.x).normalize();
      gun.position.copy(eye(state.actor)).addScaledVector(right,.39).addScaledVector(direction,.35);
      gun.quaternion.setFromUnitVectors(new T.Vector3(0,0,-1),direction);
      if(reloading)gun.rotation.x+=.6;
    }
    function status(){
      var item=inventory[selected],w=weapons[selected];
      return {health:Math.ceil(health),weapon:w?w.name:"Sin arma · B armería",ammo:item?item.loaded:0,reserve:item?item.reserve:0,
        reloading:reloading>0,defeated:defeated>0,recovery:Math.ceil(defeated),damage:damageFlash>0,hit:hitFlash>0,
        selected:selected,officers:officers.filter(function(o){return o.health>0;}).length};
    }
    return {weapons:weapons,inventory:inventory,buy:buy,select:select,reload:reload,shoot:shoot,alarm:alarm,seen:seen,
      update:update,renderWeapon:renderWeapon,status:status,setTrigger:function(value){shotHeld=!!value;},
      get officers(){return officers;}};
  }
  window.CostaCombat={create:create,blocked:blocked,route:route};
})();
