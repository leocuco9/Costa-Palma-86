(function () {
  "use strict";

  const T = window.THREE;
  const clamp = T.MathUtils.clamp;

  function prepare(model) {
    const actor = new T.Group();
    const display = new T.Group();
    actor.add(display);
    display.add(model);
    model.rotation.y = Math.PI;
    actor.updateMatrixWorld(true);
    const bounds = new T.Box3().setFromObject(display, true);
    const scale = 1.87 / (bounds.max.y - bounds.min.y);
    const center = bounds.getCenter(new T.Vector3());
    display.scale.setScalar(scale);
    display.position.set(-center.x * scale, -bounds.min.y * scale, -center.z * scale);
    actor.updateMatrixWorld(true);

    const bones = {};
    model.traverse(function (part) {
      if (part.isBone) bones[part.name.toLowerCase().replace(/[^a-z0-9]/g, "")] = part;
      if (part.isSkinnedMesh) {
        part.castShadow = true;
        part.receiveShadow = true;
        part.frustumCulled = false;
        if (part.material.map) part.material.map.anisotropy = 4;
      }
    });
    const joint = name => bones["bip001" + name];
    const point = b => b.getWorldPosition(new T.Vector3());
    function aim(bone, child, direction) {
      const current = point(child).sub(point(bone)).normalize();
      const rotation = new T.Quaternion().setFromUnitVectors(current, direction.normalize());
      const world = rotation.multiply(bone.getWorldQuaternion(new T.Quaternion()));
      bone.quaternion.copy(bone.parent.getWorldQuaternion(new T.Quaternion()).invert().multiply(world));
      bone.updateWorldMatrix(false, true);
    }

    const limbs = ["l", "r"].map(function (side) {
      const arm = joint(side + "upperarm"), elbow = joint(side + "forearm"), hand = joint(side + "hand");
      const sign = Math.sign(point(arm).x);
      aim(arm, elbow, new T.Vector3(sign * .15, -1, .10));
      aim(elbow, hand, new T.Vector3(sign * .035, -1, -.28));
      const hip = joint(side + "thigh"), knee = joint(side + "calf"), foot = joint(side + "foot");
      const hipPos = point(hip), kneePos = point(knee), footPos = point(foot);
      const polar = v => Math.atan2(-v.z, -v.y);
      return {
        arm, elbow, hip, knee, foot, sign,
        upper: hipPos.distanceTo(kneePos), lower: kneePos.distanceTo(footPos),
        down: hipPos.y - footPos.y, front: hipPos.z - footPos.z,
        thighRest: polar(kneePos.clone().sub(hipPos)), shinRest: polar(footPos.clone().sub(kneePos))
      };
    });
    const spine = joint("spine"), head = joint("head");
    const localX = new T.Vector3(1, 0, 0), localY = new T.Vector3(0, 1, 0);
    const axes = new Map();
    [spine, head, ...limbs.flatMap(l => [l.hip, l.knee, l.foot, l.arm, l.elbow])].forEach(b => {
      const inverse = b.getWorldQuaternion(new T.Quaternion()).invert();
      axes.set(b, { rest: b.quaternion.clone(), x: localX.clone().applyQuaternion(inverse), y: localY.clone().applyQuaternion(inverse) });
    });
    actor.userData.soldierRig = { display, baseY: display.position.y, limbs, spine, head, axes, phase: 0 };
    actor.name = "Low Poly Soldiers Demo";
    return actor;
  }

  const spin = new T.Quaternion();
  function rotate(rig, bone, x, y = 0) {
    const basis = rig.axes.get(bone);
    bone.quaternion.copy(basis.rest);
    if (y) bone.quaternion.multiply(spin.setFromAxisAngle(basis.y, y));
    bone.quaternion.multiply(spin.setFromAxisAngle(basis.x, x));
  }

  function animate(actor, state) {
    const rig = actor.userData.soldierRig;
    const speed = state.speed;
    const stride = clamp(speed / 2.6, 0, 1);
    const run = clamp((speed - 2.9) / 3.75, 0, 1);
    const reach = (.28 + run * .11) * stride;
    const pace = Math.min(2.75, speed / (4 * Math.max(.22, reach)));
    rig.phase = (rig.phase + state.dt * pace) % 1;
    const bob = Math.cos(rig.phase * Math.PI * 4) * .019 * stride;
    const settle = -.026 - .045 * stride - .055 * run + bob;
    rig.display.position.y = rig.baseY + settle + .003 * Math.sin(state.elapsed * 2);
    const lean = -.035 - .14 * run;
    rotate(rig, rig.spine, lean, .043 * Math.sin(rig.phase * Math.PI * 2) * stride);
    rotate(rig, rig.head, -lean * .66 + clamp((state.pitch || 0) * .12, -.1, .1),
      clamp(state.headYaw || 0, -.65, .65) * .52);
    rig.limbs.forEach(function (leg, index) {
      const phase = (rig.phase + index * .5) % 1;
      const stance = phase < .5;
      const u = stance ? phase * 2 : (phase - .5) * 2;
      const swing = stance ? 0 : Math.sin(u * Math.PI);
      let front = (stance ? 1 - u * 2 : -Math.cos(u * Math.PI)) * reach + leg.front;
      let down = leg.down + settle - swing * (.115 + .13 * run) * stride;
      if (state.airborne) {
        front = index ? -.12 : .22;
        down = leg.down - (index ? .09 : .18);
      }
      const length = clamp(Math.hypot(down, front), Math.abs(leg.upper - leg.lower) + .001, leg.upper + leg.lower - .0003);
      const acos = value => Math.acos(clamp(value, -1, 1));
      const thigh = Math.atan2(front, down) + acos((leg.upper ** 2 + length ** 2 - leg.lower ** 2) / (2 * leg.upper * length));
      const knee = -acos((length ** 2 - leg.upper ** 2 - leg.lower ** 2) / (2 * leg.upper * leg.lower));
      rotate(rig, leg.hip, thigh - leg.thighRest);
      rotate(rig, leg.knee, knee - (leg.shinRest - leg.thighRest));
      rotate(rig, leg.foot, -(thigh + knee - leg.shinRest) - .16 * swing * stride);
      const swingArm = -Math.cos(phase * 2 * Math.PI) * stride * (.34 + .35 * run);
      rotate(rig, leg.arm, state.airborne ? -.32 : swingArm - lean);
      rotate(rig, leg.elbow, .06 + .78 * run + .17 * stride + Math.max(0, swingArm) * .25);
    });
  }

  function load() {
    const binary = atob(window.CostaSoldierData);
    const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
    return new Promise((resolve, reject) => new window.CostaGLTFLoader().parse(bytes.buffer, "", resolve, reject))
      .then(asset => prepare(asset.scene));
  }
  const seatPosition=new T.Vector3(), seatRotation=new T.Quaternion();
  function sit(actor,car,steer) {
    const rig=actor.userData.soldierRig,s=car.userData.spec,body=car.userData.body;
    rig.display.position.y=rig.baseY;
    seatPosition.set(-s.width*.235,s.roof-1.955,car.userData.type==="pickup"?-.055:.15);
    actor.position.copy(body.localToWorld(seatPosition));
    actor.quaternion.copy(body.getWorldQuaternion(seatRotation));
    actor.visible=true;
    rotate(rig,rig.spine,.08);rotate(rig,rig.head,-.05,steer*.09);
    for(const limb of rig.limbs){
      rotate(rig,limb.hip,1.56);rotate(rig,limb.knee,-1.34);rotate(rig,limb.foot,-.15);
      rotate(rig,limb.arm,.79+steer*limb.sign*.11);
      rotate(rig,limb.elbow,.85-steer*limb.sign*.09);
    }
  }
  window.CostaSoldier = { load, animate, sit };
})();
