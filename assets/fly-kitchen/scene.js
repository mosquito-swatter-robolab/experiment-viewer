window.makeKitchen = function (scene) {
  const root = new THREE.Group();
  root.name = 'kitchen';
  scene.add(root);

  const MAT = (o) => new THREE.MeshStandardMaterial(o);
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z);

  const eucalyptus = MAT({ color: 0x4e6257, roughness: 0.7, metalness: 0.0 });
  const eucalyptusDeep = MAT({ color: 0x3d4f46, roughness: 0.74, metalness: 0.0 });
  const walnut = MAT({ color: 0x6b4a30, roughness: 0.55, metalness: 0.0 });
  const walnutDark = MAT({ color: 0x4b3220, roughness: 0.6, metalness: 0.0 });
  const quartz = MAT({ color: 0xe8e2d4, roughness: 0.32, metalness: 0.0 });
  const cream = MAT({ color: 0xe9dfca, roughness: 0.88, metalness: 0.0 });
  const creamTrim = MAT({ color: 0xf0e7d4, roughness: 0.6, metalness: 0.0 });
  const grout = MAT({ color: 0xcfc3aa, roughness: 0.92, metalness: 0.0 });
  const brass = MAT({ color: 0xb1894d, roughness: 0.4, metalness: 0.55 });
  const steel = MAT({ color: 0xb7bec0, roughness: 0.36, metalness: 0.6 });
  const steelDark = MAT({ color: 0x74797a, roughness: 0.45, metalness: 0.5 });
  const plaster = MAT({ color: 0xe4d9c4, roughness: 0.95, metalness: 0.0 });
  const walnutFloor = MAT({ color: 0xffffff, roughness: 0.58, metalness: 0.0 });

  const box = (w, h, d, mat, x, y, z, parent) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = true;
    m.receiveShadow = true;
    (parent || root).add(m);
    return m;
  };

  const roundedShape = (w, h, r) => {
    const s = new THREE.Shape();
    const hw = w / 2, hh = h / 2;
    r = Math.min(r, hw * 0.98, hh * 0.98);
    s.moveTo(-hw + r, -hh);
    s.lineTo(hw - r, -hh);
    s.quadraticCurveTo(hw, -hh, hw, -hh + r);
    s.lineTo(hw, hh - r);
    s.quadraticCurveTo(hw, hh, hw - r, hh);
    s.lineTo(-hw + r, hh);
    s.quadraticCurveTo(-hw, hh, -hw, hh - r);
    s.lineTo(-hw, -hh + r);
    s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
    return s;
  };

  const bevelSlab = (w, h, d, r, b, mat) => {
    const shape = roundedShape(w, d, r);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: Math.max(0.002, h - 2 * b),
      bevelEnabled: true,
      bevelThickness: b,
      bevelSize: b,
      bevelSegments: 2,
      curveSegments: 5
    });
    geo.rotateX(-Math.PI / 2);
    geo.translate(0, b, 0);
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };

  const shakerDoor = (w, h, frame, thick, mat, panelMat) => {
    const outer = roundedShape(w, h, 0.006);
    const holeW = Math.max(0.02, w - 2 * frame);
    const holeH = Math.max(0.02, h - 2 * frame);
    const hole = roundedShape(holeW, holeH, 0.004);
    outer.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(outer, {
      depth: thick,
      bevelEnabled: true,
      bevelThickness: 0.0025,
      bevelSize: 0.0025,
      bevelSegments: 1,
      curveSegments: 3
    });
    geo.translate(0, 0, -thick);
    const frameMesh = new THREE.Mesh(geo, mat);
    frameMesh.castShadow = true;
    frameMesh.receiveShadow = true;
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(holeW + 0.012, holeH + 0.012, 0.012),
      panelMat || mat
    );
    panel.position.set(0, 0, -thick - 0.002);
    panel.castShadow = true;
    panel.receiveShadow = true;
    const g = new THREE.Group();
    g.add(frameMesh);
    g.add(panel);
    return g;
  };

  const pull = (len, vertical) => {
    const g = new THREE.Group();
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, len, 8), brass);
    if (!vertical) bar.rotation.z = Math.PI / 2;
    bar.position.z = 0.026;
    bar.castShadow = true;
    g.add(bar);
    for (const s of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.03, 6), brass);
      post.rotation.x = Math.PI / 2;
      post.position.set(vertical ? 0 : s * len * 0.5, vertical ? s * len * 0.5 : 0, 0.013);
      post.castShadow = true;
      g.add(post);
    }
    return g;
  };

  const addDoor = (parent, door, x, y, z, rotY, pullLen, verticalPull, pullSide) => {
    door.position.set(x, y, z);
    door.rotation.y = rotY;
    parent.add(door);
    const p = pull(pullLen, verticalPull);
    const yOff = verticalPull ? 0 : 0;
    const xOff = verticalPull ? pullSide * 0 : 0;
    p.position.set(x, y + yOff, z);
    p.rotation.y = rotY;
    p.translateX(xOff);
    p.translateZ(0.004);
    p.translateX(verticalPull ? pullSide * (door.userData.w || 0.12) : 0);
    parent.add(p);
    return p;
  };

  const addKnob = (x, y, z, rotY, parent) => {
    const g = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.02, 8), brass);
    stem.rotation.x = Math.PI / 2;
    stem.position.z = 0.01;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.013, 10, 8), brass);
    ball.position.z = 0.028;
    g.add(stem); g.add(ball);
    g.position.set(x, y, z);
    g.rotation.y = rotY;
    (parent || root).add(g);
    return g;
  };

  scene.background = new THREE.Color(0xd6ccba);
  scene.fog = new THREE.Fog(0xd6ccba, 15, 34);

  const FLOOR_X0 = -3.7, FLOOR_X1 = 3.7, FLOOR_Z0 = -3.2, FLOOR_Z1 = 3.4;

  const floorBase = box(FLOOR_X1 - FLOOR_X0, 0.04, FLOOR_Z1 - FLOOR_Z0, walnutDark,
    0, -0.02, (FLOOR_Z0 + FLOOR_Z1) / 2);
  floorBase.castShadow = false;

  const plankGeo = new THREE.BoxGeometry(1, 1, 1);
  const plankCountX = 46, plankCountZ = 118;
  const plankMesh = new THREE.InstancedMesh(plankGeo, walnutFloor, plankCountX * plankCountZ);
  plankMesh.castShadow = false;
  plankMesh.receiveShadow = true;
  const mtx = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const sc = new THREE.Vector3();
  const pos = new THREE.Vector3();
  const col = new THREE.Color();
  let pi = 0;
  const plankW = (FLOOR_X1 - FLOOR_X0) / plankCountX;
  for (let ix = 0; ix < plankCountX; ix++) {
    let z = FLOOR_Z0 - (ix % 3) * 0.23;
    while (z < FLOOR_Z1) {
      const len = 0.9 + ((ix * 7 + pi * 13) % 9) * 0.16;
      const zc = z + len / 2;
      if (zc > FLOOR_Z0 && zc < FLOOR_Z1) {
        pos.set(FLOOR_X0 + (ix + 0.5) * plankW, 0.006, zc);
        sc.set(plankW - 0.004, 0.012, len - 0.006);
        mtx.compose(pos, q, sc);
        plankMesh.setMatrixAt(pi, mtx);
        const t = 0.5 + ((ix * 31 + pi * 17) % 100) / 100;
        const lum = 0.72 + t * 0.24;
        col.setRGB(0.42 * lum, 0.31 * lum, 0.21 * lum);
        plankMesh.setColorAt(pi, col);
        pi++;
      }
      z += len;
    }
  }
  plankMesh.count = pi;
  plankMesh.instanceMatrix.needsUpdate = true;
  if (plankMesh.instanceColor) plankMesh.instanceColor.needsUpdate = true;
  root.add(plankMesh);

  const WALL_H = 2.72;
  const backWall = box(7.4, WALL_H, 0.1, plaster, 0, WALL_H / 2, -3.15);
  backWall.castShadow = true;
  const leftWall = box(0.1, WALL_H, 6.6, plaster, -3.65, WALL_H / 2, 0.1);
  leftWall.castShadow = true;

  const WIN_X0 = -1.6, WIN_X1 = 0.6, WIN_Y0 = 1.16, WIN_Y1 = 2.36;
  const wallTop = box(7.4, WALL_H - WIN_Y1, 0.1, plaster, 0, (WALL_H + WIN_Y1) / 2, -3.15);
  wallTop.castShadow = true;
  const wallLow = box(7.4, WIN_Y0, 0.1, plaster, 0, WIN_Y0 / 2, -3.15);
  wallLow.castShadow = true;
  const wallL = box((WIN_X0 + 3.7), WALL_H, 0.1, plaster, (WIN_X0 - 3.7) / 2, WALL_H / 2, -3.15);
  wallL.castShadow = true;
  const wallR = box((3.7 - WIN_X1), WALL_H, 0.1, plaster, (WIN_X1 + 3.7) / 2, WALL_H / 2, -3.15);
  wallR.castShadow = true;

  root.add(backWall);
  root.add(leftWall);

  const baseboard = (x0, x1, z, rotY, parent) => {
    const len = Math.abs(x1 - x0);
    const g = new THREE.Group();
    box(len, 0.11, 0.025, creamTrim, 0, 0.055, 0, g);
    box(len, 0.018, 0.035, creamTrim, 0, 0.115, 0, g);
    g.position.set((x0 + x1) / 2, 0, z);
    g.rotation.y = rotY;
    (parent || root).add(g);
  };
  baseboard(-3.55, 3.55, -3.09, 0);
  baseboard(-3.05, 3.3, -3.59, Math.PI / 2);

  const winGroup = new THREE.Group();
  const trimW = 0.1;
  const frameDepth = 0.07;
  const ww = WIN_X1 - WIN_X0, wh = WIN_Y1 - WIN_Y0;
  box(trimW, wh + 2 * trimW, frameDepth, creamTrim, WIN_X0 - trimW / 2, (WIN_Y0 + WIN_Y1) / 2, -3.05, winGroup);
  box(trimW, wh + 2 * trimW, frameDepth, creamTrim, WIN_X1 + trimW / 2, (WIN_Y0 + WIN_Y1) / 2, -3.05, winGroup);
  box(ww + 2 * trimW, trimW, frameDepth, creamTrim, (WIN_X0 + WIN_X1) / 2, WIN_Y1 + trimW / 2, -3.05, winGroup);
  box(ww + 2 * trimW, trimW * 1.6, frameDepth, creamTrim, (WIN_X0 + WIN_X1) / 2, WIN_Y0 - trimW * 0.8, -3.05, winGroup);
  box(ww + 0.34, 0.09, 0.16, creamTrim, (WIN_X0 + WIN_X1) / 2, WIN_Y1 + trimW + 0.045, -3.0, winGroup);
  box(ww + 0.36, 0.05, 0.2, creamTrim, (WIN_X0 + WIN_X1) / 2, WIN_Y0 - 0.03, -2.99, winGroup);

  const mullion = 0.045;
  for (let i = 1; i < 3; i++) {
    const x = WIN_X0 + (ww * i) / 3;
    box(mullion, wh, 0.05, creamTrim, x, (WIN_Y0 + WIN_Y1) / 2, -3.12, winGroup);
  }
  box(ww, 0.055, 0.05, creamTrim, (WIN_X0 + WIN_X1) / 2, (WIN_Y0 + WIN_Y1) / 2, -3.12, winGroup);
  box(ww + 0.04, 0.05, 0.05, creamTrim, (WIN_X0 + WIN_X1) / 2, WIN_Y0 + 0.03, -3.12, winGroup);

  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(ww, wh),
    new THREE.MeshBasicMaterial({ color: 0xd8e6e4, transparent: true, opacity: 0.07, depthWrite: false })
  );
  glass.position.set((WIN_X0 + WIN_X1) / 2, (WIN_Y0 + WIN_Y1) / 2, -3.14);
  winGroup.add(glass);
  root.add(winGroup);

  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 256; skyCanvas.height = 256;
  const sctx = skyCanvas.getContext('2d');
  const sg = sctx.createLinearGradient(0, 0, 0, 256);
  sg.addColorStop(0, '#cfe0e4');
  sg.addColorStop(0.45, '#e2e9df');
  sg.addColorStop(0.75, '#efe6cd');
  sg.addColorStop(1, '#e6d9be');
  sctx.fillStyle = sg;
  sctx.fillRect(0, 0, 256, 256);
  sctx.fillStyle = 'rgba(250,240,208,0.55)';
  sctx.beginPath();
  sctx.arc(78, 66, 34, 0, Math.PI * 2);
  sctx.fill();
  const skyTex = new THREE.CanvasTexture(skyCanvas);
  skyTex.colorSpace = THREE.SRGBColorSpace;

  const outside = new THREE.Group();
  outside.position.set(-0.4, 0, -4.4);
  const skyPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 7),
    new THREE.MeshBasicMaterial({ map: skyTex, fog: false })
  );
  skyPlane.position.set(0, 2.4, 0);
  outside.add(skyPlane);

  const leafMats = [
    new THREE.MeshBasicMaterial({ color: 0x7f9868, fog: false }),
    new THREE.MeshBasicMaterial({ color: 0x92a97b, fog: false }),
    new THREE.MeshBasicMaterial({ color: 0x6b8357, fog: false })
  ];
  const canopy = (x, y, rx, ry, matIdx) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 9), leafMats[matIdx % 3]);
    m.scale.set(rx, ry, rx * 0.45);
    m.position.set(x, y, -0.2);
    outside.add(m);
    return m;
  };
  canopy(-1.5, 2.2, 1.25, 1.05, 0);
  canopy(-0.2, 2.55, 1.0, 0.9, 1);
  canopy(1.0, 1.95, 1.1, 0.95, 2);
  canopy(-2.4, 1.45, 0.9, 0.8, 2);
  canopy(1.9, 2.4, 0.85, 0.8, 0);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 2.4, 7), new THREE.MeshBasicMaterial({ color: 0x6a5340, fog: false }));
  trunk.position.set(0.55, 1.2, -0.3);
  outside.add(trunk);
  outside.traverse((o) => { o.castShadow = false; o.receiveShadow = false; });
  root.add(outside);

  const hemi = new THREE.HemisphereLight(0xe6ecec, 0xb59d80, 0.92);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff2dc, 2.35);
  sun.position.set(-4.0, 7.4, -8.6);
  sun.target.position.set(0.6, 0.7, -0.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -5.2;
  sun.shadow.camera.right = 5.2;
  sun.shadow.camera.top = 5.2;
  sun.shadow.camera.bottom = -5.2;
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 22;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.022;
  scene.add(sun);
  scene.add(sun.target);

  const BACK_Z = -3.1;
  const CAB_D = 0.62;
  const CAB_Y = 0.9;

  const cabBody = (x0, x1, z0, z1, h, y0, mat) => {
    const m = box(Math.abs(x1 - x0), h, Math.abs(z1 - z0), mat, (x0 + x1) / 2, y0 + h / 2, (z0 + z1) / 2);
    return m;
  };

  const toeKick = (x0, x1, z0, z1) => {
    box(Math.abs(x1 - x0), 0.1, Math.abs(z1 - z0), MAT({ color: 0x2b352f, roughness: 0.9 }), (x0 + x1) / 2, 0.05, (z0 + z1) / 2);
  };

  const counter = (x0, x1, z0, z1) => {
    const w = Math.abs(x1 - x0), d = Math.abs(z1 - z0);
    const s = bevelSlab(w, 0.042, d, 0.02, 0.006, quartz);
    s.position.set((x0 + x1) / 2, CAB_Y, (z0 + z1) / 2);
    root.add(s);
    return s;
  };

  const sinkRun = new THREE.Group();
  root.add(sinkRun);

  toeKick(-2.5, 0.9, BACK_Z + 0.08, BACK_Z + CAB_D);
  cabBody(-2.5, 0.9, BACK_Z, BACK_Z + CAB_D, CAB_Y, 0.1, eucalyptus);
  counter(-2.54, 0.94, BACK_Z, BACK_Z + CAB_D + 0.04);

  const backDoorXs = [-2.5, -1.95, -1.4, -0.85, -0.05, 0.5];
  for (let i = 0; i < backDoorXs.length; i++) {
    const x0 = backDoorXs[i];
    const x1 = x0 + 0.55;
    const w = 0.51, h = 0.6;
    if (x0 < -1.75) {
      const d = shakerDoor(w, h, 0.058, 0.02, eucalyptus, eucalyptusDeep);
      d.position.set((x0 + x1) / 2, 0.55, BACK_Z + CAB_D + 0.011);
      root.add(d);
      const p = pull(0.13, true);
      p.position.set((x0 + x1) / 2 + 0.19, 0.55, BACK_Z + CAB_D + 0.03);
      root.add(p);
    }
  }

  const sinkX = -0.5;
  box(0.62, 0.03, 0.44, quartz, sinkX, CAB_Y + 0.042, BACK_Z + 0.32);
  const basin = box(0.5, 0.16, 0.34, MAT({ color: 0xdad3c2, roughness: 0.25, metalness: 0.15 }), sinkX, CAB_Y - 0.05, BACK_Z + 0.32);
  basin.castShadow = false;
  const basinInner = box(0.44, 0.13, 0.28, MAT({ color: 0xb9b1a0, roughness: 0.35 }), sinkX, CAB_Y - 0.045, BACK_Z + 0.32);
  basinInner.castShadow = false;

  const faucet = new THREE.Group();
  const fx = sinkX, fz = BACK_Z + 0.18;
  box(0.09, 0.02, 0.09, brass, fx, CAB_Y + 0.052, fz, faucet);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.017, 0.24, 10), brass);
  stem.position.set(fx, CAB_Y + 0.17, fz);
  stem.castShadow = true;
  faucet.add(stem);
  const neckCurve = new THREE.CatmullRomCurve3([
    V3(fx, CAB_Y + 0.28, fz),
    V3(fx, CAB_Y + 0.41, fz + 0.02),
    V3(fx, CAB_Y + 0.45, fz + 0.14),
    V3(fx, CAB_Y + 0.40, fz + 0.22)
  ]);
  const neck = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 14, 0.0125, 8, false), brass);
  neck.castShadow = true;
  faucet.add(neck);
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.009, 0.05, 8), brass);
  spout.position.set(fx, CAB_Y + 0.375, fz + 0.22);
  faucet.add(spout);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.06, 8), brass);
  handle.position.set(fx + 0.06, CAB_Y + 0.2, fz);
  handle.rotation.z = 0.7;
  faucet.add(handle);
  root.add(faucet);

  const tileMat = MAT({ color: 0xffffff, roughness: 0.7 });
  const tileGeo = new THREE.BoxGeometry(1, 1, 1);
  const tilePositions = [];
  const TILE_W = 0.148, TILE_H = 0.072, TILE_GAP = 0.006;
  const addTileField = (x0, x1, y0, y1, z) => {
    const cols = Math.max(1, Math.floor((x1 - x0) / (TILE_W + TILE_GAP)));
    const rows = Math.max(1, Math.floor((y1 - y0) / (TILE_H + TILE_GAP)));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const off = r % 2 ? (TILE_W + TILE_GAP) / 2 : 0;
        const x = x0 + off + (c + 0.5) * (TILE_W + TILE_GAP);
        if (x + TILE_W / 2 > x1) continue;
        const y = y0 + (r + 0.5) * (TILE_H + TILE_GAP);
        tilePositions.push([x, y, z]);
      }
    }
  };
  addTileField(-2.48, -1.68, 0.945, 1.44, BACK_Z + 0.012);
  addTileField(-1.68, 0.65, 0.945, 1.13, BACK_Z + 0.012);
  addTileField(0.65, 0.9, 0.945, 1.44, BACK_Z + 0.012);
  addTileField(0.9, 1.66, 0.945, 1.62, BACK_Z + 0.012);

  box(5.2, 0.62, 0.012, grout, -0.4, 1.24, BACK_Z + 0.004).castShadow = false;

  const tileMesh = new THREE.InstancedMesh(tileGeo, tileMat, tilePositions.length);
  tileMesh.castShadow = false;
  tileMesh.receiveShadow = true;
  for (let i = 0; i < tilePositions.length; i++) {
    const p = tilePositions[i];
    pos.set(p[0], p[1], p[2]);
    sc.set(TILE_W, TILE_H, 0.012);
    mtx.compose(pos, q, sc);
    tileMesh.setMatrixAt(i, mtx);
    const t = 0.94 + ((i * 37) % 13) / 100;
    col.setRGB(0.91 * t, 0.87 * t, 0.79 * t);
    tileMesh.setColorAt(i, col);
  }
  tileMesh.instanceMatrix.needsUpdate = true;
  if (tileMesh.instanceColor) tileMesh.instanceColor.needsUpdate = true;
  root.add(tileMesh);

  const pantry = new THREE.Group();
  root.add(pantry);
  toeKick(-3.52, -2.52, BACK_Z + 0.06, BACK_Z + 0.64);
  cabBody(-3.52, -2.52, BACK_Z, BACK_Z + 0.64, 2.34, 0.1, eucalyptus);
  const pantryTop = bevelSlab(1.04, 0.055, 0.7, 0.02, 0.008, eucalyptusDeep);
  pantryTop.position.set(-3.02, 2.44, BACK_Z + 0.32);
  root.add(pantryTop);
  for (let i = 0; i < 2; i++) {
    const cx = -3.27 + i * 0.5;
    const d1 = shakerDoor(0.48, 1.02, 0.062, 0.02, eucalyptus, eucalyptusDeep);
    d1.position.set(cx, 1.82, BACK_Z + 0.652);
    root.add(d1);
    const d2 = shakerDoor(0.48, 1.06, 0.062, 0.02, eucalyptus, eucalyptusDeep);
    d2.position.set(cx, 0.69, BACK_Z + 0.652);
    root.add(d2);
    const p1 = pull(0.15, true);
    p1.position.set(cx + (i === 0 ? 0.17 : -0.17), 1.78, BACK_Z + 0.68);
    root.add(p1);
    const p2 = pull(0.15, true);
    p2.position.set(cx + (i === 0 ? 0.17 : -0.17), 0.74, BACK_Z + 0.68);
    root.add(p2);
  }

  const range = new THREE.Group();
  root.add(range);
  const RX0 = 0.9, RX1 = 1.66, RXC = (RX0 + RX1) / 2;
  box(0.78, 0.9, 0.66, steel, RXC, 0.45, BACK_Z + 0.33);
  box(0.74, 0.62, 0.02, steelDark, RXC, 0.44, BACK_Z + 0.67);
  const ovenWin = box(0.56, 0.4, 0.012, MAT({ color: 0x22201d, roughness: 0.25, metalness: 0.2 }), RXC, 0.46, BACK_Z + 0.686);
  ovenWin.castShadow = false;
  const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.6, 10), brass);
  handleBar.rotation.z = Math.PI / 2;
  handleBar.position.set(RXC, 0.72, BACK_Z + 0.71);
  handleBar.castShadow = true;
  root.add(handleBar);
  box(0.74, 0.04, 0.6, MAT({ color: 0x2a2a28, roughness: 0.5 }), RXC, 0.92, BACK_Z + 0.33);
  for (let i = 0; i < 4; i++) {
    const bx = RX0 + 0.14 + (i % 2) * 0.38;
    const bz = BACK_Z + 0.18 + Math.floor(i / 2) * 0.28;
    const burner = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.009, 5, 14), steelDark);
    burner.rotation.x = Math.PI / 2;
    burner.position.set(bx, 0.944, bz);
    root.add(burner);
  }
  for (let i = 0; i < 4; i++) {
    addKnob(RX0 + 0.16 + i * 0.13, 0.84, BACK_Z + 0.672, 0, root);
  }
  box(0.86, 0.06, 0.74, quartz, RXC, CAB_Y + 0.03, BACK_Z + 0.36).castShadow = true;

  const hood = new THREE.Group();
  box(0.9, 0.28, 0.52, cream, RXC, 1.78, BACK_Z + 0.28, hood);
  const hoodTaper = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.46, 0.3, 4, 1), cream);
  hoodTaper.rotation.y = Math.PI / 4;
  hoodTaper.scale.set(1, 1, 0.62);
  hoodTaper.position.set(RXC, 1.99, BACK_Z + 0.28);
  hoodTaper.castShadow = true;
  hood.add(hoodTaper);
  box(0.5, 0.62, 0.34, cream, RXC, 2.44, BACK_Z + 0.2, hood);
  box(0.94, 0.05, 0.56, walnut, RXC, 1.63, BACK_Z + 0.28, hood);
  root.add(hood);

  const fridge = new THREE.Group();
  const FX0 = 2.5, FX1 = 3.4, FXC = (FX0 + FX1) / 2;
  box(0.9, 1.94, 0.72, steel, FXC, 0.97, BACK_Z + 0.36, fridge);
  box(0.88, 0.012, 0.02, steelDark, FXC, 1.26, BACK_Z + 0.725, fridge);
  box(0.86, 0.9, 0.02, MAT({ color: 0xc4cbcc, roughness: 0.3, metalness: 0.6 }), FXC, 1.72, BACK_Z + 0.722, fridge);
  box(0.86, 0.86, 0.02, MAT({ color: 0xc4cbcc, roughness: 0.3, metalness: 0.6 }), FXC, 0.79, BACK_Z + 0.722, fridge);
  for (let i = 0; i < 2; i++) {
    const hy = i === 0 ? 1.62 : 0.9;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.6, 10), brass);
    bar.position.set(FX0 + 0.09, hy, BACK_Z + 0.75);
    bar.castShadow = true;
    fridge.add(bar);
    for (const s of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.03, 6), brass);
      post.rotation.x = Math.PI / 2;
      post.position.set(FX0 + 0.09, hy + s * 0.27, BACK_Z + 0.735);
      fridge.add(post);
    }
  }
  box(0.9, 0.4, 0.44, eucalyptus, FXC, 2.22, BACK_Z + 0.24, fridge);
  const fd = shakerDoor(0.42, 0.34, 0.05, 0.018, eucalyptus, eucalyptusDeep);
  fd.position.set(FXC, 2.22, BACK_Z + 0.465);
  fridge.add(fd);
  root.add(fridge);

  const leftRun = new THREE.Group();
  root.add(leftRun);
  const LX = -3.6;
  toeKick(LX + 0.06, LX + 0.6, -2.36, 0.62);
  box(0.6, 0.8, 2.94, eucalyptus, LX + 0.3, 0.5, -0.87, leftRun);
  const lTop = bevelSlab(0.68, 0.042, 3.0, 0.02, 0.006, quartz);
  lTop.position.set(LX + 0.3, CAB_Y, -0.87);
  root.add(lTop);
  for (let i = 0; i < 4; i++) {
    const zc = -2.1 + i * 0.72;
    const d = shakerDoor(0.64, 0.6, 0.055, 0.02, eucalyptus, eucalyptusDeep);
    d.position.set(LX + 0.61, 0.55, zc);
    d.rotation.y = Math.PI / 2;
    leftRun.add(d);
    const p = pull(0.12, false);
    p.position.set(LX + 0.63, 0.55, zc + 0.2);
    p.rotation.y = Math.PI / 2;
    leftRun.add(p);
  }
  box(0.32, 0.72, 1.82, eucalyptus, LX + 0.17, 1.9, -1.55);
  for (let i = 0; i < 3; i++) {
    const zc = -2.12 + i * 0.58;
    const d = shakerDoor(0.54, 0.64, 0.052, 0.018, eucalyptus, eucalyptusDeep);
    d.position.set(LX + 0.335, 1.9, zc);
    d.rotation.y = Math.PI / 2;
    root.add(d);
    const p = pull(0.11, false);
    p.position.set(LX + 0.355, 1.9, zc + 0.17);
    p.rotation.y = Math.PI / 2;
    root.add(p);
  }
  box(0.34, 0.04, 1.9, walnut, LX + 0.17, 2.28, -1.55);

  for (let i = 0; i < 2; i++) {
    const sy = 1.62 - i * 0.34;
    box(0.28, 0.035, 1.1, walnut, LX + 0.14, sy, -0.15);
  }
  const shelfProps = new THREE.Group();
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), cream);
  bowl.rotation.x = Math.PI;
  bowl.position.set(LX + 0.14, 1.68, 0.12);
  bowl.castShadow = true;
  shelfProps.add(bowl);
  for (let i = 0; i < 3; i++) {
    const fruit = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), MAT({ color: 0x8c9a5b, roughness: 0.5 }));
    fruit.position.set(LX + 0.14 + (i - 1) * 0.06, 1.72, 0.12 + (i - 1) * 0.05);
    shelfProps.add(fruit);
  }
  const board = bevelSlab(0.4, 0.025, 0.28, 0.02, 0.004, walnut);
  board.rotation.x = -0.35;
  board.position.set(LX + 0.16, 1.48, 0.4);
  shelfProps.add(board);
  root.add(shelfProps);

  const kettle = new THREE.Group();
  const kbody = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.16, 14), MAT({ color: 0x9d6a4a, roughness: 0.42, metalness: 0.35 }));
  kbody.position.y = 0.08;
  kbody.castShadow = true;
  kettle.add(kbody);
  const ktop = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, 0.05, 12), brass);
  ktop.position.y = 0.185;
  ktop.castShadow = true;
  kettle.add(ktop);
  const spoutK = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.026, 0.17, 8), MAT({ color: 0x9d6a4a, roughness: 0.42, metalness: 0.35 }));
  spoutK.position.set(0.11, 0.13, 0);
  spoutK.rotation.z = -0.95;
  kettle.add(spoutK);
  const kh = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.008, 5, 12, Math.PI), brass);
  kh.position.y = 0.19;
  kh.rotation.z = 0.05;
  kettle.add(kh);
  kettle.position.set(RXC, 0.95, BACK_Z + 0.3);
  root.add(kettle);

  const boardOnCounter = bevelSlab(0.36, 0.022, 0.26, 0.03, 0.004, walnut);
  boardOnCounter.position.set(0.22, CAB_Y + 0.048, BACK_Z + 0.28);
  boardOnCounter.rotation.y = 0.12;
  root.add(boardOnCounter);

  const crock = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.13, 12), cream);
  crock.position.set(-1.12, CAB_Y + 0.1, BACK_Z + 0.22);
  crock.castShadow = true;
  root.add(crock);
  for (let i = 0; i < 3; i++) {
    const utensil = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.24, 6), walnut);
    utensil.position.set(-1.12 + (i - 1) * 0.018, CAB_Y + 0.2, BACK_Z + 0.22 + (i - 1) * 0.012);
    utensil.rotation.z = (i - 1) * 0.08;
    root.add(utensil);
  }

  const island = new THREE.Group();
  island.name = 'island';
  const IX = 2.5, IZ = 1.9, IH = 0.86;
  box(IX - 0.06, 0.07, IZ - 0.06, MAT({ color: 0x2b352f, roughness: 0.9 }), 0, 0.035, 0, island);
  const islandBody = bevelSlab(IX, IH, IZ, 0.03, 0.012, eucalyptus);
  islandBody.position.set(0, 0.07, 0);
  island.add(islandBody);
  box(IX - 0.02, 0.02, IZ - 0.02, walnutDark, 0, 0.915, 0, island);
  const islandTop = bevelSlab(IX + 0.13, 0.05, IZ + 0.13, 0.035, 0.008, quartz);
  islandTop.position.set(0, 0.95, 0);
  island.add(islandTop);
  root.add(island);

  const islandPanel = (w, h, x, y, z, ry, isDrawer) => {
    if (isDrawer) {
      const d = bevelSlab(w, h, 0.016, 0.008, 0.003, eucalyptusDeep);
      d.position.set(x, y, z);
      d.rotation.y = ry;
      island.add(d);
      const p = pull(w * 0.5, false);
      p.position.set(x, y + 0.0, z);
      p.rotation.y = ry;
      p.translateZ(0.028);
      island.add(p);
    } else {
      const d = shakerDoor(w, h, 0.06, 0.02, eucalyptus, eucalyptusDeep);
      d.position.set(x, y, z);
      d.rotation.y = ry;
      island.add(d);
      const p = pull(0.14, true);
      p.position.set(x, y, z);
      p.rotation.y = ry;
      p.translateZ(0.034);
      p.translateX(w * 0.28);
      island.add(p);
    }
  };

  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 0.78;
    islandPanel(0.7, 0.19, x, 0.73, IZ / 2 + 0.008, 0, true);
    islandPanel(0.7, 0.52, x, 0.36, IZ / 2 + 0.008, 0, false);
  }
  box(0.9, 0.004, 0.004, walnutDark, 0, 0.55, IZ / 2 + 0.02).castShadow = false;

  for (let i = 0; i < 2; i++) {
    const z = (i - 0.5) * 0.8;
    islandPanel(0.22, 0.19, IX / 2 + 0.008, 0.73, z, Math.PI / 2, true);
    islandPanel(0.22, 0.52, IX / 2 + 0.008, 0.36, z, Math.PI / 2, false);
  }
  islandPanel(0.7, 0.72, 0, 0.44, -IZ / 2 - 0.008, Math.PI, false);
  for (let i = 0; i < 2; i++) {
    islandPanel(0.6, 0.72, -IX / 2 - 0.008, 0.44, (i - 0.5) * 0.8, -Math.PI / 2, false);
  }
  root.remove(backWall);
  const bandS = (WIN_Y1 - WIN_Y0) / WALL_H;
  const bandY = (WIN_Y0 + WIN_Y1) / 2;
  wallL.scale.y = bandS;
  wallL.position.y = bandY;
  wallR.scale.y = bandS;
  wallR.position.y = bandY;
  for (const o of root.children.slice()) {
    if (o.isMesh && o.material === grout && o.geometry.parameters && o.geometry.parameters.width > 4) root.remove(o);
  }
  const backer = (x0, x1, y0, y1) => {
    const b = box(x1 - x0, y1 - y0, 0.006, grout, (x0 + x1) / 2, (y0 + y1) / 2, BACK_Z + 0.003);
    b.castShadow = false;
  };
  backer(-2.49, -1.67, 0.94, 1.45);
  backer(-1.67, 0.66, 0.94, 1.17);
  backer(0.66, 0.91, 0.94, 1.45);
  backer(0.91, 1.67, 0.94, 1.61);

  for (const pair of [[-1.15, 0.54], [-0.52, 0.5], [0.13, 0.54]]) {
    const d = shakerDoor(pair[1], 0.6, 0.056, 0.02, eucalyptus, eucalyptusDeep);
    d.position.set(pair[0], 0.55, BACK_Z + CAB_D + 0.011);
    root.add(d);
    const p = pull(0.12, true);
    p.position.set(pair[0] + pair[1] * 0.34, 0.55, BACK_Z + CAB_D + 0.03);
    root.add(p);
  }

  sun.position.set(5.6, 7.6, 6.4);
  sun.target.position.set(-0.1, 0.75, -0.9);
  sun.target.updateMatrixWorld();
  sun.intensity = 2.0;
  sun.shadow.camera.left = -6.2;
  sun.shadow.camera.right = 6.2;
  sun.shadow.camera.top = 6.2;
  sun.shadow.camera.bottom = -6.2;
  sun.shadow.camera.near = 2.5;
  sun.shadow.camera.far = 26;
  sun.shadow.camera.updateProjectionMatrix();
  hemi.intensity = 0.95;

  const turntable = new THREE.Group();
  turntable.name = 'turntable';
  turntable.position.set(0, 1.0, 0);
  scene.add(turntable);

  const platter = new THREE.Group();
  turntable.add(platter);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.815, 0.822, 0.072, 72, 1), walnut);
  disc.position.y = 0.036;
  disc.castShadow = true;
  disc.receiveShadow = true;
  platter.add(disc);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.814, 0.0115, 8, 88), walnutDark);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.0785;
  rim.castShadow = true;
  rim.receiveShadow = true;
  platter.add(rim);
  const inlay = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.0034, 6, 80), walnutDark);
  inlay.rotation.x = Math.PI / 2;
  inlay.position.y = 0.0724;
  platter.add(inlay);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.066, 0.02, 24), brass);
  hub.position.y = 0.082;
  hub.castShadow = true;
  platter.add(hub);

  const rack = new THREE.Group();
  turntable.add(rack);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.094, 0.02, 28), brass);
  foot.position.y = 0.092;
  foot.castShadow = true;
  foot.receiveShadow = true;
  rack.add(foot);
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.0145, 0.0215, 1.045, 16), brass);
  post.position.y = 0.6245;
  post.castShadow = true;
  rack.add(post);
  for (const cy of [0.24, 0.72, 1.06]) {
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.019, 0.006, 6, 20), brass);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = cy;
    collar.castShadow = true;
    rack.add(collar);
  }
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.028, 14, 10), brass);
  finial.position.y = 1.163;
  finial.castShadow = true;
  rack.add(finial);

  const armR = 0.523;
  const armAngles = [0.32, 1.58, 2.84, 4.1, 5.36];
  for (let k = 0; k < 5; k++) {
    const a = armAngles[k];
    const ca = Math.cos(a), sa = Math.sin(a);
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(ca * 0.02, 1.045, sa * 0.02),
      new THREE.Vector3(ca * 0.17, 1.088, sa * 0.17),
      new THREE.Vector3(ca * 0.34, 1.096, sa * 0.34),
      new THREE.Vector3(ca * 0.465, 1.078, sa * 0.465),
      new THREE.Vector3(ca * 0.523, 1.04, sa * 0.523)
    ]);
    const arm = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 18, 0.0082, 6, false), brass);
    arm.castShadow = true;
    rack.add(arm);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), brass);
    tip.position.set(ca * armR, 1.034, sa * armR);
    tip.castShadow = true;
    rack.add(tip);
  }

  const peelMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.0 });
  const stemMat = new THREE.MeshStandardMaterial({ color: 0x6a5c33, roughness: 0.72, metalness: 0.0 });
  const crownMat = new THREE.MeshStandardMaterial({ color: 0x746a38, roughness: 0.68, metalness: 0.0 });
  const PROFILE = [[0, 0.34], [0.055, 0.62], [0.14, 0.86], [0.3, 1], [0.5, 1], [0.68, 0.93], [0.83, 0.72], [0.93, 0.4], [1, 0.06]];
  const prof = (t) => {
    for (let i = 1; i < PROFILE.length; i++) {
      if (t <= PROFILE[i][0]) {
        const a = PROFILE[i - 1], b = PROFILE[i];
        return a[1] + (b[1] - a[1]) * ((t - a[0]) / (b[0] - a[0]));
      }
    }
    return PROFILE[PROFILE.length - 1][1];
  };

  const makeBanana = (reach, drop, rMax, tint, seed) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(reach * 0.3, -drop * 0.1, Math.max(-0.025, Math.min(0.025, 0.004 * seed))),
      new THREE.Vector3(reach * 0.66, -drop * 0.45, Math.max(-0.025, Math.min(0.025, 0.011 * seed))),
      new THREE.Vector3(reach, -drop * 0.95, Math.max(-0.025, Math.min(0.025, 0.013 * seed))),
      new THREE.Vector3(reach * 0.9, -drop * 0.62, Math.max(-0.025, Math.min(0.025, 0.006 * seed)))
    ], false, 'centripetal');
    const segs = 22, nRad = 8;
    const positions = [], normals = [], colors = [], indices = [];
    const base = new THREE.Color(tint);
    const neck = new THREE.Color(0x96a24c);
    const tipCol = new THREE.Color(0x6e4a23);
    const up = new THREE.Vector3(0, 1, 0);
    const T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3();
    const P = new THREE.Vector3(), C = new THREE.Color();
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      curve.getPointAt(t, P);
      curve.getTangentAt(t, T).normalize();
      N.copy(up).addScaledVector(T, -up.dot(T));
      if (N.lengthSq() < 1e-6) N.set(1, 0, 0).addScaledVector(T, -T.x);
      N.normalize();
      B.crossVectors(T, N).normalize();
      const r = rMax * prof(t);
      for (let j = 0; j < nRad; j++) {
        const ang = (j / nRad) * Math.PI * 2;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const rr = r * (1 + 0.05 * Math.cos(3 * ang + 0.7));
        positions.push(
          P.x + (N.x * ca + B.x * sa) * rr,
          P.y + (N.y * ca + B.y * sa) * rr,
          P.z + (N.z * ca + B.z * sa) * rr
        );
        normals.push(N.x * ca + B.x * sa, N.y * ca + B.y * sa, N.z * ca + B.z * sa);
        if (t < 0.1) C.copy(neck).lerp(base, t / 0.1);
        else if (t > 0.87) C.copy(base).lerp(tipCol, (t - 0.87) / 0.13);
        else C.copy(base);
        C.multiplyScalar((1 - 0.09 * Math.max(0, -ca)) * (0.97 + 0.045 * Math.sin(j * 2.3 + t * 8 + seed)));
        colors.push(C.r, C.g, C.b);
      }
    }
    for (let i = 0; i < segs; i++) {
      for (let j = 0; j < nRad; j++) {
        const a0 = i * nRad + j;
        const b0 = i * nRad + ((j + 1) % nRad);
        const c0 = (i + 1) * nRad + j;
        const d0 = (i + 1) * nRad + ((j + 1) % nRad);
        indices.push(a0, b0, c0, b0, d0, c0);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);
    const at = 0.28;
    const ap = curve.getPointAt(at);
    const atn = curve.getTangentAt(at).normalize();
    const an = up.clone().addScaledVector(atn, -up.dot(atn)).normalize();
    const anchor = ap.addScaledVector(an, rMax * prof(at) * 1.07 + 0.005);
    return { geo, anchor };
  };

  const bunchSpecs = [
    { n: 5, tint: 0xe7c246, spread: 0.84, yaw: 0.1, seed: 1 },
    { n: 4, tint: 0xddbe3c, spread: 0.62, yaw: -0.16, seed: 2 },
    { n: 6, tint: 0xe2c144, spread: 0.96, yaw: 0.06, seed: 3 },
    { n: 4, tint: 0xd9bb3d, spread: 0.7, yaw: 0.18, seed: 4 },
    { n: 5, tint: 0xebc74c, spread: 0.88, yaw: -0.08, seed: 5 }
  ];
  const picked = [];
  for (let k = 0; k < 5; k++) {
    const spec = bunchSpecs[k];
    const a = armAngles[k];
    const bunch = new THREE.Group();
    bunch.name = 'bunch-' + (k + 1);
    bunch.position.set(Math.cos(a) * armR, 1.04, Math.sin(a) * armR);
    bunch.rotation.y = -a + spec.yaw;
    turntable.add(bunch);

    const eye = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.0045, 6, 16), brass);
    eye.position.y = -0.002;
    eye.castShadow = true;
    bunch.add(eye);
    const bunchStem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.018, 0.062, 8), stemMat);
    bunchStem.position.y = -0.033;
    bunchStem.castShadow = true;
    bunch.add(bunchStem);
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.027, 12, 8), crownMat);
    crown.scale.set(1.2, 0.8, 1.9);
    crown.position.y = -0.062;
    crown.castShadow = true;
    bunch.add(crown);

    let chosen = null;
    for (let j = 0; j < spec.n; j++) {
      const u = j / (spec.n - 1) - 0.5;
      const bg = new THREE.Group();
      bg.position.set(0.01 * Math.cos(u * 2.4), -0.062, 0.01 * Math.sin(u * 2.4) + u * 0.02);
      bg.rotation.set((j % 2 ? 1 : -1) * 0.075, u * spec.spread, (j % 2 ? 1 : -1) * 0.055 - u * 0.05);
      bg.scale.setScalar(0.94 + (((j * 29 + k * 17) % 11) / 11) * 0.12);
      const reach = 0.21 * (1 + u * 0.05);
      const drop = 0.385 + 0.012 * Math.cos(k * 1.7 + j);
      const ban = makeBanana(reach, drop, 0.033, spec.tint, spec.seed + j);
      const bm = new THREE.Mesh(ban.geo, peelMat);
      bm.castShadow = true;
      bm.receiveShadow = true;
      bg.add(bm);
      bunch.add(bg);
      if (!chosen || Math.abs(u) < Math.abs(chosen.u)) chosen = { u, bg, anchor: ban.anchor };
    }
    picked.push(chosen);
  }

  scene.updateMatrixWorld(true);
  const anchors = [];
  for (const c of picked) {
    const wp = c.bg.localToWorld(c.anchor.clone());
    const skinRoot = c.bg.parent || c.bg;
    const skins = [];
    skinRoot.traverse((o) => {
      if (o !== c.bg && o.isMesh && o.geometry && o.geometry.getAttribute('color')) skins.push(o);
    });
    const downRay = new THREE.Raycaster(new THREE.Vector3(wp.x, wp.y + 1, wp.z), new THREE.Vector3(0, -1, 0), 0, 2);
    const skinHit = downRay.intersectObjects(skins, false)[0];
    const anchorWorld = skinHit ? skinHit.point.clone().setY(skinHit.point.y + 0.0001) : wp;
    anchors.push(turntable.worldToLocal(anchorWorld));
  }

  return { turntable, anchors };
};
