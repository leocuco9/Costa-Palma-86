(function () {
  "use strict";

  // Game rules live here so keyboard, map and mission UI share the same state.
  function create(hooks) {
    var garage = {x:-5,z:57,label:"Aparca el coche junto a Robin"};
    var robin = {x:-12,z:57};
    var contracts = [
      {car:10,color:"verde petróleo",reward:1500},
      {car:3,color:"violeta",reward:1900},
      {car:6,color:"azul",reward:2400},
      {car:7,color:"amarillo",reward:2800},
      {car:8,color:"azul",reward:3200}
    ].map(function(job,index){
      var car=hooks.cars[job.car];
      return {id:index,car:car,color:job.color,reward:job.reward,name:"Robin · "+car.name,
        short:car.name+" "+job.color,
        copy:'Robin: «Busca mi objetivo: '+car.name+' '+job.color+'. Róbalo, pierde la alerta y tráemelo al garaje. Quiero ese coche exacto.»'};
    });
    hooks.cars[0].userData.owned=true;
    var active=null,action=null,heat=0,escapeTime=0,origin=null,loot=0,bankJob=null;
    var cooldowns={},robbed=0,stolen=0;
    try{
      var saved=JSON.parse(localStorage.getItem("costa-palma-86-crime")||"{}");
      robbed=Math.max(0,Number(saved.robbed)||0);stolen=Math.max(0,Number(saved.stolen)||0);
      Object.keys(saved.cooldowns||{}).forEach(function(key){
        var value=Number(saved.cooldowns[key]);if(Number.isFinite(value))cooldowns[key]=value;
      });
    }catch(error){}
    function save(){try{localStorage.setItem("costa-palma-86-crime",JSON.stringify({cooldowns:cooldowns,robbed:robbed,stolen:stolen}));}catch(error){}}
    function distance(a,b){return Math.hypot(a.x-b.x,a.z-b.z);}
    function bankId(door){return "bank-"+Math.round(door.x)+"-"+Math.round(door.z);}
    function bankRemaining(door){return Math.max(0,Math.ceil(((cooldowns[bankId(door)]||0)-Date.now())/1000));}
    function alarm(level,where){
      heat=Math.max(heat,level);escapeTime=heat===3?30:heat===2?22:14;
      origin={x:where.x,z:where.z};
      if(hooks.onAlarm)hooks.onAlarm(heat,origin);
    }
    function clear(){
      active=null;action=null;heat=0;escapeTime=0;origin=null;loot=0;bankJob=null;
      hooks.mode(false);hooks.changed();
    }
    function target(){
      if(bankJob)return {x:bankJob.x,z:bankJob.z,label:loot?"Sal del banco y escapa con el botín":"Entra al banco y busca la caja fuerte"};
      if(!active)return null;
      if(!active.car.userData.stolen)return {x:active.car.position.x,z:active.car.position.z,label:"Roba el "+active.short};
      return garage;
    }
    function start(index){
      if(bankJob){hooks.toast("Termina el atraco antes de aceptar otro encargo.");return false;}
      if(!contracts[index])return false;
      active=contracts[index];
      action=null;hooks.mode(true);hooks.changed();
      hooks.toast("Robin: necesito el "+active.short+". Sigue la marca naranja.");
      return true;
    }
    function cancel(){
      if(bankJob){hooks.toast("El atraco sigue activo: sal del banco y escapa.");return false;}
      active=null;action=null;hooks.mode(false);hooks.changed();return true;
    }
    function nearest(state){
      if(state.inside)return null;
      var result=null,best=4.4;
      hooks.cars.concat(hooks.traffic.map(function(t){return t.car;})).forEach(function(car){
        var d=distance(state.pos,car.position);
        if(d<best&&!car.userData.impounded){best=d;result=car;}
      });
      return result;
    }
    function steal(car){
      var state=hooks.state();
      if(action||state.inside||state.inCar)return;
      if(car.userData.owned||car.userData.stolen){hooks.enterCar(car);return;}
      var moving=hooks.traffic.find(function(item){return item.car===car;});
      if(moving&&moving.speed>2){hooks.toast("Espera a que el coche se detenga o circule más despacio.");return;}
      action={kind:"car",car:car,time:0,duration:moving?2.4:1.4,start:{x:state.pos.x,z:state.pos.z}};
      hooks.toast("Mantén F para "+(moving?"sacar al conductor":"robar el coche")+".");
    }
    function bankPrompt(state){
      if(!state.inside||!state.door||!state.door.bank)return null;
      var vault=state.inside.vault;
      if(!vault||distance(state.pos,vault)>1.65)return null;
      if(loot)return {key:"E",text:"Ya tienes el botín. Sal y aléjate del banco."};
      var remaining=bankRemaining(state.door);
      if(remaining)return {key:"E",text:"Banco cerrado por el atraco · "+remaining+" s"};
      if(active)return {key:"E",text:"Termina o cancela el encargo de Robin antes de atracar."};
      return {key:"E",text:"Mantén E · Robar caja fuerte · +"+bankReward(state.door)+" $"};
    }
    function bankReward(door){return door.x>300?6500:4500;}
    function interact(){
      var state=hooks.state(),prompt=bankPrompt(state);
      if(prompt){
        if(!active&&!loot&&!bankRemaining(state.door)&&!action){
          var door=state.door;
          bankJob=door;
          action={kind:"bank",time:0,duration:8,door:door,start:{x:state.pos.x,z:state.pos.z}};
          alarm(3,door);hooks.mode(true);hooks.changed();
          hooks.toast("¡Alarma! Mantén E durante 8 segundos para recoger el botín.");
        }else if(!action)hooks.toast(prompt.text);
        return true;
      }
      if(!state.inside&&!state.inCar&&distance(state.pos,robin)<3){
        if(bankJob){hooks.toast("Robin: primero termina tu atraco.");return true;}
        hooks.openJobs();return true;
      }
      return false;
    }
    function updateAction(dt,state){
      if(!action)return;
      var holding=action.kind==="car"?(state.keys.has("f")||state.keys.has("enter")):state.keys.has("e");
      var valid=holding&&!state.inCar&&state.footHeight<.25&&distance(state.pos,action.start)<.45;
      if(action.kind==="car")valid=valid&&!state.inside&&distance(state.pos,action.car.position)<4.4;
      else valid=valid&&!!state.inside&&state.door===action.door&&distance(state.pos,state.inside.vault)<1.65;
      if(!valid){
        var bank=action.kind==="bank";action=null;
        if(bank&&!loot){bankJob=null;hooks.mode(!!active);hooks.changed();}
        hooks.toast("Acción interrumpida. Quédate quieto y mantén la tecla.");return;
      }
      action.time+=dt;
      if(action.time<action.duration)return;
      var done=action;action=null;
      if(done.kind==="car"){
        var trafficIndex=hooks.traffic.findIndex(function(t){return t.car===done.car;});
        if(trafficIndex>=0){
          hooks.traffic.splice(trafficIndex,1);hooks.cars.push(done.car);
          var driver=done.car.userData.driver;
          if(driver){
            driver.removeFromParent();
            // Return the seated civilian to a standing pose beside the car.
            driver.position.set(done.car.position.x+2.7,.18,done.car.position.z);
            driver.rotation.set(0,0,0);hooks.world.add(driver);
            window.CostaPeople.pose(driver,0,0,0,0,0,0);
          }
          hooks.vehiclesChanged();
        }
        done.car.userData.stolen=true;stolen++;save();
        alarm(trafficIndex>=0?2:1,done.car.position);
        hooks.enterCar(done.car);hooks.changed();
        hooks.toast("Coche robado · "+done.car.name+" · aléjate para perder la alerta.");
      }else{
        loot=bankReward(done.door);cooldowns[bankId(done.door)]=Date.now()+180000;save();
        alarm(3,done.door);hooks.changed();
        hooks.toast("Botín: "+loot+" $. Sal por la puerta y huye. Se cobra al escapar.");
      }
    }
    function update(dt){
      var state=hooks.state();if(!state.running)return;
      updateAction(dt,state);
      if(heat&&origin&&!state.inside&&distance(state.actor,origin)>85&&!(hooks.pursued&&hooks.pursued())){
        escapeTime=Math.max(0,escapeTime-dt);
        if(escapeTime===0){
          heat=0;
          if(loot){
            var payout=loot;loot=0;bankJob=null;robbed++;save();hooks.award(payout,true);
            hooks.mode(!!active);hooks.changed();hooks.toast("¡Atraco completado! Has escapado con "+payout+" $.");
          }else hooks.toast(active?"Alerta perdida. Ya puedes llevarle el coche a Robin.":"Alerta perdida. Puedes seguir explorando.");
        }
      }
      if(active&&state.inCar&&state.player===active.car&&active.car.userData.stolen&&distance(state.actor,garage)<5&&Math.abs(state.speed)<1){
        if(heat)return;
        if(!hooks.exitCar())return;
        var sold=active.car;
        var payout=active.reward;
        hooks.award(payout,true);active=null;hooks.mode(false);
        // Robin keeps the car, then returns another identical target for replay.
        sold.position.copy(sold.userData.contractHome.position);sold.rotation.y=sold.userData.contractHome.yaw;
        sold.userData.stolen=false;hooks.changed();hooks.toast("Robin: justo el coche que quería. +"+payout+" $.");
      }
    }
    function objective(){
      var state=hooks.state(),t=target();
      if(bankJob)return {title:"Atraco · "+bankJob.label,copy:loot?"El botín aún no es tuyo. Sal y permanece a más de 85 m del banco hasta perder la alerta.":"Busca la caja fuerte al fondo del banco. Mantén E sin moverte durante 8 segundos.",
        label:t.label,tag:loot?"BOTÍN "+loot+" $":"CAJA FUERTE",target:t};
      if(!active)return null;
      var text=t.label;
      if(active.car.userData.stolen){
        text=heat?"Pierde la alerta antes de volver a Robin":!state.inCar||state.player!==active.car?"Vuelve a subir al "+active.short:"Aparca junto a Robin y detente";
      }
      return {title:active.name,copy:active.copy,label:text,tag:"+"+active.reward+" $",target:t};
    }
    function prompt(){
      var state=hooks.state();if(!state.running)return null;
      if(action)return {key:action.kind==="car"?"F":"E",text:action.kind==="car"?"Robando "+action.car.name:"Recogiendo botín · ¡alarma!",progress:Math.min(1,action.time/action.duration)};
      var bank=bankPrompt(state);if(bank)return bank;
      if(state.inside&&state.door&&state.door.bank&&!loot&&!state.nearDoor)return {key:"E",text:"Caja fuerte al fondo · acércate al círculo dorado"};
      if(!state.inside&&!state.inCar&&distance(state.pos,robin)<3)return {key:"E",text:"Hablar con Robin · encargos de coches"};
      if(!state.inCar&&!state.inside){
        var car=nearest(state);
        if(car)return {key:"F",text:car.userData.owned||car.userData.stolen?"Subir · "+car.name:"Mantén F · Robar "+car.name};
      }
      return null;
    }
    function status(){
      if(!heat)return {heat:0,text:"SIN ALERTA",loot:loot};
      var state=hooks.state(),seen=hooks.pursued&&hooks.pursued(),away=!state.inside&&distance(state.actor,origin)>85;
      return {heat:heat,text:seen?"LA POLICÍA TE VE":away?"HUYENDO · "+Math.ceil(escapeTime)+" s":"ALÉJATE A MÁS DE 85 m",loot:loot};
    }
    contracts.forEach(function(job){job.car.userData.contractHome={position:job.car.position.clone(),yaw:job.car.rotation.y};});
    return {contracts:contracts,robin:robin,garage:garage,start:start,cancel:cancel,nearest:nearest,steal:steal,interact:interact,
      update:update,objective:objective,prompt:prompt,status:status,bankRemaining:bankRemaining,report:alarm,clear:clear,
      get action(){return action;},get active(){return active;},get bankJob(){return bankJob;},get stats(){return {stolen:stolen,robbed:robbed};}};
  }
  window.CostaCrime={create:create};
})();
