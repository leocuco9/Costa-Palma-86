(function () {
  "use strict";
  const T = window.THREE;
  const boxes = new T.BoxGeometry(1, 1, 1);
  const round = new Map(), paints = new Map();
  const solid = new T.MeshStandardMaterial({ vertexColors: true, roughness: .81, side: T.DoubleSide });
  const metal = new T.MeshStandardMaterial({ vertexColors: true, roughness: .34, metalness: .43, side: T.DoubleSide });
  const bright = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });

  function paint(color, polished = false) {
    const key = color + "/" + polished;
    if (!paints.has(key)) paints.set(key, new T.MeshStandardMaterial({
      color, roughness: polished ? .35 : .84, metalness: polished ? .4 : 0
    }));
    return paints.get(key);
  }
  function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
    const object = new T.Mesh(geometry, material);
    object.position.set(x, y, z);
    parent.add(object);
    object.castShadow = object.receiveShadow = true;
    return object;
  }
  function box(parent, material, x, y, z, width, height, depth) {
    const object = mesh(parent, boxes, material, x, y, z);
    object.scale.set(width, height, depth);
    return object;
  }
  function cylinder(parent, material, x, y, z, upper, lower, height, sides = 12) {
    const ratio = upper / lower, key = ratio + "/" + sides;
    if (!round.has(key)) round.set(key, new T.CylinderGeometry(ratio, 1, 1, sides));
    const object = mesh(parent, round.get(key), material, x, y, z);
    object.scale.set(lower, height, lower);
    return object;
  }
  const up = new T.Vector3(0, 1, 0);
  function bar(parent, material, a, b, width, depth = width) {
    const vector = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const object = box(parent, material, (a[0]+b[0])/2, (a[1]+b[1])/2, (a[2]+b[2])/2, width, vector.length(), depth);
    object.quaternion.setFromUnitVectors(up, vector.normalize());
    return object;
  }
  function quad(parent, material, a, b, c, d, uv) {
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute([...a, ...b, ...c, ...d], 3));
    g.setAttribute("uv", new T.Float32BufferAttribute(uv || [0,0,1,0,1,1,0,1], 2));
    g.setIndex([0,1,2,0,2,3]);
    g.computeVertexNormals();
    return mesh(parent, g, material);
  }

  // Bake static pieces into material batches. District-sized cells keep frustum culling effective.
  function batch(root, cellSize = 0) {
    root.updateWorldMatrix(true, true);
    const inverse = root.matrixWorld.clone().invert();
    const cells = new Map(), pos = new T.Vector3(), normal = new T.Vector3();
    const matrix = new T.Matrix4(), normalMatrix = new T.Matrix3();
    const preserved = [];
    root.children.slice().forEach(top => {
      if (top.userData.keepSeparate || top.isInstancedMesh) { preserved.push(top); return; }
      top.traverse(object => {
        if (!object.isMesh) return;
        const geom = object.geometry, positions = geom.attributes.position;
        if (!positions || !geom.attributes.normal) return;
        matrix.multiplyMatrices(inverse, object.matrixWorld);
        normalMatrix.getNormalMatrix(matrix);
        const cx = cellSize ? Math.floor(matrix.elements[12] / cellSize) : 0;
        const cz = cellSize ? Math.floor(matrix.elements[14] / cellSize) : 0;
        const cell = cx + "," + cz;
        if (!cells.has(cell)) cells.set(cell, new Map());
        const mats = cells.get(cell);
        const indexed = geom.index;
        const materialArray = Array.isArray(object.material);
        const groups = materialArray ? geom.groups : [{ start: 0, count: indexed ? indexed.count : positions.count, materialIndex: 0 }];
        for (const group of groups) {
          const src = materialArray ? object.material[group.materialIndex] : object.material;
          const keep = src.map || src.transparent || src.userData.preserve || (src.emissive && src.emissive.getHex() !== 0);
          const target = keep ? src : src.isMeshBasicMaterial ? bright : src.metalness > .17 ? metal : solid;
          const key = target.id;
          if (!mats.has(key)) mats.set(key, { material: target, p: [], n: [], c: [], uv: [], casts: false, receives: false });
          const out = mats.get(key), tint = src.color;
          out.casts = out.casts || object.castShadow;
          out.receives = out.receives || object.receiveShadow;
          const uv = geom.attributes.uv, colors = geom.attributes.color;
          for (let i = group.start, end = group.start + group.count; i < end; i++) {
            const v = indexed ? indexed.getX(i) : i;
            pos.fromBufferAttribute(positions, v).applyMatrix4(matrix);
            normal.fromBufferAttribute(geom.attributes.normal, v).applyNormalMatrix(normalMatrix);
            out.p.push(pos.x, pos.y, pos.z); out.n.push(normal.x, normal.y, normal.z);
            if (target.vertexColors) {
              out.c.push((keep ? 1 : tint.r) * (colors ? colors.getX(v) : 1),
                         (keep ? 1 : tint.g) * (colors ? colors.getY(v) : 1),
                         (keep ? 1 : tint.b) * (colors ? colors.getZ(v) : 1));
            }
            if (target.map || target.emissiveMap) out.uv.push(uv ? uv.getX(v) : 0, uv ? uv.getY(v) : 0);
          }
        }
      });
    });
    root.clear();
    preserved.forEach(part => root.add(part));
    for (const mats of cells.values()) for (const out of mats.values()) {
      const geom = new T.BufferGeometry();
      geom.setAttribute("position", new T.Float32BufferAttribute(out.p, 3));
      geom.setAttribute("normal", new T.Float32BufferAttribute(out.n, 3));
      if (out.c.length) geom.setAttribute("color", new T.Float32BufferAttribute(out.c, 3));
      if (out.uv.length) geom.setAttribute("uv", new T.Float32BufferAttribute(out.uv, 2));
      geom.computeBoundingSphere();
      const m = new T.Mesh(geom, out.material);
      m.castShadow = out.casts; m.receiveShadow = out.receives;
      root.add(m);
    }
    return root;
  }
  window.CostaMesh = { paint, mesh, box, cylinder, bar, quad, batch };
})();
