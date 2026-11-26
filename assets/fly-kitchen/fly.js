(function () {
  'use strict';

  var PI = Math.PI;
  var TAU = PI * 2;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ss(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }

  function makeFly() {
    var root = new THREE.Group();
    var body = new THREE.Group();
    body.position.y = 0.30;
    root.add(body);

    var gS = new THREE.SphereGeometry(1, 16, 12);
    var gT = new THREE.SphereGeometry(1, 9, 7);
    var gC = new THREE.CylinderGeometry(1, 0.7, 1, 6, 1);
    var gB = new THREE.CylinderGeometry(1, 1, 1, 14, 1, true);
    gB.rotateZ(PI / 2);

    var mThorax = new THREE.MeshStandardMaterial({ color: 0x6d4726, roughness: 0.55, metalness: 0.18 });
    var mHead = new THREE.MeshStandardMaterial({ color: 0x7a522c, roughness: 0.60, metalness: 0.10 });
    var mAbd = new THREE.MeshStandardMaterial({ color: 0xd9a452, roughness: 0.32, metalness: 0.0, transparent: true, opacity: 0.90, emissive: 0x2b1504, emissiveIntensity: 0.40 });
    var mBand = new THREE.MeshStandardMaterial({ color: 0x2a190c, roughness: 0.50, metalness: 0.10 });
    var mLeg = new THREE.MeshStandardMaterial({ color: 0x4c3018, roughness: 0.62, metalness: 0.08 });
    var mEye = new THREE.MeshStandardMaterial({ color: 0xa8142c, roughness: 0.22, metalness: 0.05, emissive: 0x220006, emissiveIntensity: 0.50, flatShading: true });
    var mDark = new THREE.MeshStandardMaterial({ color: 0x1c120a, roughness: 0.55 });
    var mWing = new THREE.MeshStandardMaterial({ color: 0xf2e7cf, transparent: true, opacity: 0.28, side: THREE.DoubleSide, roughness: 0.25, metalness: 0.0, depthWrite: false });
    var mVein = new THREE.LineBasicMaterial({ color: 0x7d5b32, transparent: true, opacity: 0.70 });

    function blob(parent, geo, mat, x, y, z, sx, sy, sz) {
      var m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.scale.set(sx, sy, sz);
      parent.add(m);
      return m;
    }

    blob(body, gS, mThorax, 0.05, 0.02, 0, 0.160, 0.145, 0.135);
    blob(body, gS, mThorax, -0.02, 0.07, 0, 0.100, 0.100, 0.090);
    blob(body, gS, mThorax, -0.08, 0.055, 0, 0.055, 0.060, 0.075);
    blob(body, gT, mDark, 0.175, 0.02, 0, 0.050, 0.055, 0.055);

    var abd = blob(body, gS, mAbd, -0.24, 0.005, 0, 0.280, 0.155, 0.140);

    var bdx = [-0.170, -0.080, 0.010, 0.100];
    for (var i = 0; i < bdx.length; i++) {
      var bf = Math.sqrt(Math.max(0, 1 - (bdx[i] / 0.28) * (bdx[i] / 0.28)));
      var bm = new THREE.Mesh(gB, mBand);
      bm.position.set(-0.24 + bdx[i], 0.005, 0);
      bm.scale.set(0.011, 0.155 * bf + 0.002, 0.140 * bf + 0.002);
      body.add(bm);
    }

    var head = new THREE.Group();
    head.position.set(0.245, 0.030, 0);
    body.add(head);
    blob(head, gS, mHead, 0, 0, 0, 0.105, 0.100, 0.102);
    blob(head, gS, mEye, 0.028, 0.012, 0.073, 0.082, 0.095, 0.072);
    blob(head, gS, mEye, 0.028, 0.012, -0.073, 0.082, 0.095, 0.072);
    blob(head, gT, mDark, -0.028, 0.093, 0, 0.011, 0.011, 0.011);
    blob(head, gT, mDark, -0.012, 0.091, 0.021, 0.009, 0.009, 0.009);
    blob(head, gT, mDark, -0.012, 0.091, -0.021, 0.009, 0.009, 0.009);

    var ants = [];
    for (var a1 = -1; a1 <= 1; a1 += 2) {
      var ag = new THREE.Group();
      ag.position.set(0.075, 0.042, 0.032 * a1);
      ag.rotation.z = -0.55;
      head.add(ag);
      var st = new THREE.Mesh(gC, mLeg);
      st.scale.set(0.010, 0.045, 0.010);
      st.position.y = 0.0225;
      ag.add(st);
      blob(ag, gT, mHead, 0, 0.050, 0, 0.020, 0.017, 0.020);
      var arg = new THREE.Group();
      arg.rotation.z = -0.35;
      arg.position.y = 0.052;
      ag.add(arg);
      var ar = new THREE.Mesh(gC, mDark);
      ar.scale.set(0.0025, 0.120, 0.0025);
      ar.position.y = 0.060;
      arg.add(ar);
      ants.push(ag);
    }

    var mouth = new THREE.Group();
    mouth.position.set(0.055, -0.062, 0);
    head.add(mouth);
    var pr = new THREE.Mesh(gC, mHead);
    pr.scale.set(0.020, 0.075, 0.020);
    pr.position.y = -0.0375;
    mouth.add(pr);
    blob(mouth, gT, mDark, 0, -0.078, 0, 0.023, 0.016, 0.026);
    blob(mouth, gT, mHead, 0, -0.070, 0.012, 0.014, 0.012, 0.014);
    blob(mouth, gT, mHead, 0, -0.070, -0.012, 0.014, 0.012, 0.014);

    var shp = new THREE.Shape();
    shp.moveTo(0.0, 0.0);
    shp.bezierCurveTo(0.09, 0.070, 0.32, 0.105, 0.49, 0.050);
    shp.bezierCurveTo(0.55, 0.026, 0.53, -0.050, 0.44, -0.085);
    shp.bezierCurveTo(0.28, -0.125, 0.09, -0.075, 0.0, 0.0);
    var gW = new THREE.ShapeGeometry(shp, 10);

    var vp = [];
    function vein(pts) {
      for (var q = 0; q < pts.length - 1; q++) {
        vp.push(pts[q][0], pts[q][1], 0.001, pts[q + 1][0], pts[q + 1][1], 0.001);
      }
    }
    vein([[0.01, 0.005], [0.16, 0.050], [0.36, 0.075], [0.49, 0.045]]);
    vein([[0.01, 0.000], [0.20, 0.020], [0.42, 0.010]]);
    vein([[0.01, -0.005], [0.18, -0.020], [0.45, -0.050]]);
    vein([[0.01, -0.010], [0.15, -0.050], [0.32, -0.095]]);
    vein([[0.16, 0.050], [0.19, 0.010], [0.22, -0.020]]);
    vein([[0.33, 0.060], [0.35, 0.020], [0.36, -0.030]]);
    var gV = new THREE.BufferGeometry();
    gV.setAttribute('position', new THREE.Float32BufferAttribute(vp, 3));

    var wings = [];
    for (var s2 = -1; s2 <= 1; s2 += 2) {
      var pv = new THREE.Group();
      pv.position.set(0.035, 0.105, 0.072 * s2);
      body.add(pv);
      var fl = new THREE.Group();
      pv.add(fl);
      var inn = new THREE.Group();
      inn.rotation.x = -PI / 2;
      if (s2 < 0) inn.scale.z = -1;
      fl.add(inn);
      var wm = new THREE.Mesh(gW, mWing);
      wm.renderOrder = 1;
      inn.add(wm);
      var vl = new THREE.LineSegments(gV, mVein);
      vl.renderOrder = 2;
      inn.add(vl);
      wings.push([pv, fl, s2]);
    }

    var hal = [];
    for (var s3 = -1; s3 <= 1; s3 += 2) {
      var hg = new THREE.Group();
      hg.position.set(-0.070, -0.030, 0.075 * s3);
      hg.rotation.z = -0.50;
      hg.rotation.x = 0.35 * s3;
      body.add(hg);
      var hs = new THREE.Mesh(gC, mLeg);
      hs.scale.set(0.007, 0.055, 0.007);
      hs.position.y = -0.0275;
      hg.add(hs);
      blob(hg, gT, mBand, 0, -0.058, 0, 0.020, 0.017, 0.020);
      hal.push(hg);
    }

    var legs = [];
    function buildLeg(row, hx, hy, hz) {
      var hip = new THREE.Group();
      hip.position.set(hx, hy, hz);
      body.add(hip);
      var parent = hip;
      var seg = [0.045, 0.120, 0.110, 0.035, 0.033, 0.032];
      var rad = [0.0125, 0.0110, 0.0080, 0.0055, 0.0048, 0.0042];
      var joints = [];
      for (var q = 0; q < seg.length; q++) {
        var m = new THREE.Mesh(gC, mLeg);
        m.scale.set(rad[q], seg[q], rad[q]);
        m.position.y = -seg[q] * 0.5;
        parent.add(m);
        var j = new THREE.Group();
        j.position.y = -seg[q];
        parent.add(j);
        joints.push(j);
        parent = j;
      }
      var tip = new THREE.Mesh(gT, mDark);
      tip.scale.set(0.008, 0.006, 0.008);
      tip.position.y = -0.004;
      parent.add(tip);
      legs.push({ hip: hip, j: joints, row: row, sd: hz > 0 ? 1 : -1 });
    }

    buildLeg(0, 0.135, -0.045, 0.088);
    buildLeg(0, 0.135, -0.045, -0.088);
    buildLeg(1, 0.025, -0.050, 0.095);
    buildLeg(1, 0.025, -0.050, -0.095);
    buildLeg(2, -0.085, -0.045, 0.088);
    buildLeg(2, -0.085, -0.045, -0.088);

    function pose(mode, time) {
      var t = time || 0;
      var p = t * TAU;
      var fly = mode === 'explore' || mode === 'approach' || mode === 'land' || mode === 'depart';
      var fed = mode === 'feed';
      var gro = mode === 'groom';
      var i, q;

      body.position.y = 0.30 + (fly ? Math.sin(p * 2.3) * 0.012 : Math.sin(p * 0.85) * 0.002);
      body.rotation.z = fly ? Math.sin(p * 1.4) * 0.05 : (fed ? -0.10 + Math.sin(p * 0.9) * 0.01 : (gro ? -0.05 : 0));
      body.rotation.x = fly ? Math.sin(p * 1.1) * 0.06 : 0;

      var pu = 1 + (fly ? Math.sin(p * 1.9) * 0.012 : Math.sin(p * 0.7) * 0.03);
      abd.scale.set(0.280 * pu, 0.155 * (2 - pu), 0.140 * pu);

      for (i = 0; i < wings.length; i++) {
        var wg = wings[i];
        var pv = wg[0], fl = wg[1], sd = wg[2];
        if (fly) {
          var fas = mode === 'land' ? 0.50 : 0.85;
          var fsw = mode === 'land' ? 2.30 : 2.16;
          var fp = p * 10.5 + (sd < 0 ? 1.6 : 0);
          pv.rotation.y = -sd * fsw + Math.sin(fp) * 0.09;
          pv.rotation.z = sd * 0.10;
          fl.rotation.x = -sd * Math.sin(fp) * fas;
          fl.rotation.z = sd * Math.cos(fp) * 0.10;
        } else {
          pv.rotation.y = -sd * 2.62;
          pv.rotation.z = sd * 0.16;
          fl.rotation.x = -sd * 0.19 + sd * Math.sin(p * 2.2) * 0.012;
          fl.rotation.z = sd * 0.05;
        }
      }

      for (i = 0; i < legs.length; i++) {
        var L = legs[i];
        var lsd = L.sd, row = L.row;
        var dip = Math.sin(p * (fly ? 1.6 : 0.9) + row * 2.0 + (lsd > 0 ? 0 : 1.7));
        var lhz, lhx, kx, kz, ax;
        if (fly) {
          lhz = -1.00 + row * 0.05 + dip * 0.04;
          lhx = -0.45 * lsd + dip * 0.03;
          kx = 1.20 * lsd;
          kz = 0.35;
          ax = -0.80 * lsd;
        } else {
          lhz = row === 0 ? 0.36 : (row === 2 ? -0.36 : 0);
          lhx = -1.16 * lsd;
          kx = 0.62 * lsd;
          kz = 0.0;
          ax = 0.34 * lsd;
          if (gro && row === 0) {
            var rub = Math.sin(p * 3.6 + (lsd > 0 ? 0 : PI));
            lhz = 0.95 + rub * 0.26;
            lhx = -0.55 * lsd;
            kx = 1.35 * lsd;
            kz = 0.55;
            ax = -0.55 * lsd + rub * 0.18;
          }
        }
        L.hip.rotation.z = lhz;
        L.hip.rotation.x = lhx;
        L.j[0].rotation.x = (fly ? 0.20 : 0.10) * lsd;
        L.j[1].rotation.x = kx;
        L.j[1].rotation.z = kz;
        L.j[2].rotation.x = ax;
        L.j[3].rotation.x = (fly ? -0.50 : 0.12) * lsd;
      }

      head.rotation.z = fly ? Math.sin(p * 1.2) * 0.03 : (fed ? -0.14 + Math.sin(p * 1.4) * 0.05 : (gro ? -0.18 + Math.sin(p * 3.2) * 0.06 : 0.02));
      mouth.rotation.z = fed ? 0.55 + Math.sin(p * 1.6) * 0.08 : (gro ? -0.65 : (fly ? -0.45 : 0.25));
      if (mode === 'land') mouth.rotation.z = 0.15;

      for (i = 0; i < ants.length; i++) {
        q = ants[i];
        q.rotation.z = -0.55 + (fly ? -0.18 : (fed ? 0.10 : 0));
        q.rotation.x = Math.sin(p * (fly ? 2.4 : 1.2) + i * 2.1) * 0.07;
      }

      for (i = 0; i < hal.length; i++) {
        hal[i].rotation.y = fly ? Math.sin(p * 10.5 + (i ? PI : 0)) * 0.55 : 0;
      }
    }

    return { root: root, pose: pose };
  }

  var ORDER = [0, 2, 4, 1, 3];
  var VISIT = 18;
  var CYCLE = 90;
  var T1 = 4.0, T2 = 7.6, T3 = 9.4, T4 = 12.6, T5 = 14.4;
  var JA = { a: 0, x: 0, y: 1.02, z: 0 };
  var JB = { a: 0, x: 0, y: 1.02, z: 0 };
  var JC = { a: 0, x: 0, y: 1.02, z: 0 };

  function joinOf(k, anchors, o) {
    var prev = ORDER[(k + 4) % 5];
    var cur = ORDER[k];
    var ap = anchors[prev];
    var ac = anchors[cur];
    var pa = Math.atan2(ap.z, ap.x);
    var ca = Math.atan2(ac.z, ac.x);
    var d = ca - pa;
    d -= Math.floor(d / TAU) * TAU;
    o.a = pa + d * 0.5;
    o.x = 0.80 * Math.cos(o.a);
    o.z = 0.80 * Math.sin(o.a);
    o.y = 1.02;
  }

  function sampleFly(t, anchors) {
    if (!(t >= 0)) t = 0;
    var cyc = t - Math.floor(t / CYCLE) * CYCLE;
    var k = Math.floor(cyc / VISIT);
    if (k > 4) k = 4;
    var u = cyc - k * VISIT;
    var target = ORDER[k];
    var A = anchors[target];

    joinOf(k, anchors, JA);
    joinOf((k + 1) % 5, anchors, JB);
    var j0 = JA, jn = JB;

    var rA = Math.sqrt(A.x * A.x + A.z * A.z);
    var aA = Math.atan2(A.z, A.x);
    var yH = Math.min(A.y + 0.14, 1.38);
    if (yH < A.y + 0.03) yH = Math.min(A.y + 0.03, 1.44);

    var dA = aA - j0.a;
    dA -= Math.floor(dA / TAU) * TAU;
    var dE = clamp(dA * 0.72, 0.35, 2.10);
    var aE = j0.a + dE;
    var rE = Math.min(Math.max(rA, 0.56) + 0.08, 0.90);

    var x, y, z, hx = 1, hz = 0, pitch = 0, mode, s, e, ang, r, w, q;

    if (u < T1) {
      s = u / T1;
      e = ss(s);
      w = Math.sin(PI * s);
      ang = j0.a + dE * e;
      r = lerp(0.80, rE, e) + 0.04 * w * Math.sin(2.6 * PI * s + 0.7);
      y = lerp(1.02, yH, e) + 0.04 * w * Math.sin(3.1 * PI * s + 1.3);
      x = r * Math.cos(ang);
      z = r * Math.sin(ang);
      hx = -Math.sin(ang) - 0.30 * Math.cos(ang) * w;
      hz = Math.cos(ang) - 0.30 * Math.sin(ang) * w;
      pitch = 0.07 * Math.sin(PI * 2 * s);
      mode = 'explore';
    } else if (u < T2) {
      s = (u - T1) / (T2 - T1);
      e = ss(s);
      var dd = Math.atan2(Math.sin(aA - aE), Math.cos(aA - aE));
      ang = aE + dd * e;
      r = lerp(rE, rA, e);
      y = yH + 0.03 * Math.sin(PI * s) * Math.sin(TAU * s + 0.6);
      x = r * Math.cos(ang);
      z = r * Math.sin(ang);
      var b = ss((s - 0.55) / 0.45);
      hx = -Math.sin(ang) * (1 - b) - Math.cos(ang) * b * 1.2;
      hz = Math.cos(ang) * (1 - b) - Math.sin(ang) * b * 1.2;
      pitch = -0.12 * e;
      mode = 'approach';
    } else if (u < T3) {
      s = (u - T2) / (T3 - T2);
      e = ss(s);
      x = A.x;
      z = A.z;
      y = lerp(yH, A.y, e);
      hx = -Math.cos(aA);
      hz = -Math.sin(aA);
      pitch = -0.12;
      mode = 'land';
    } else if (u < T4) {
      s = (u - T3) / (T4 - T3);
      w = Math.sin(PI * s);
      x = A.x;
      y = A.y;
      z = A.z;
      hx = -Math.cos(aA) + 0.05 * Math.sin(TAU * 0.5 * u) * w;
      hz = -Math.sin(aA) + 0.05 * Math.cos(TAU * 0.5 * u) * w;
      pitch = -0.12 + 0.04 * w;
      mode = 'feed';
    } else if (u < T5) {
      s = (u - T4) / (T5 - T4);
      w = Math.sin(PI * s);
      x = A.x;
      y = A.y;
      z = A.z;
      hx = -Math.cos(aA) + 0.07 * Math.sin(TAU * 1.1 * u) * w;
      hz = -Math.sin(aA) + 0.07 * Math.cos(TAU * 1.1 * u) * w;
      pitch = -0.12 + 0.10 * w;
      mode = 'groom';
    } else {
      s = (u - T5) / (VISIT - T5);
      var e1 = ss(clamp(s / 0.42, 0, 1));
      var e2 = ss(clamp((s - 0.15) / 0.85, 0, 1));
      var da = jn.a - aA;
      da -= Math.floor(da / TAU) * TAU;
      ang = aA + da * e2;
      r = lerp(rA, 0.80, e2);
      q = Math.sin(PI * s);
      y = lerp(A.y, 1.02, e1) + 0.10 * q * q;
      x = r * Math.cos(ang);
      z = r * Math.sin(ang);
      hx = -Math.cos(aA) * (1 - e2) - Math.sin(ang) * e2;
      hz = -Math.sin(aA) * (1 - e2) + Math.cos(ang) * e2;
      pitch = -0.12 * (1 - e1) + 0.20 * q * q;
      mode = 'depart';
    }

    var hl = Math.sqrt(hx * hx + hz * hz) || 1;
    return {
      position: new THREE.Vector3(x, y, z),
      yaw: Math.atan2(-hz / hl, hx / hl),
      pitch: pitch,
      mode: mode,
      target: target
    };
  }

  window.makeFly = makeFly;
  window.sampleFly = sampleFly;
})();
