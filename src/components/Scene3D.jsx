import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

const BAR = { "": 0x4f7cff, active: 0xffb020, done: 0x2fd09a, found: 0xff4f8b, dim: 0x2a3550 };
const CELL = { "": 0x2a3550, a: 0xffb020, b: 0x3d63d6, g: 0x2fd09a, r: 0xd9486f };
const NODE = { "": 0x5b6a8a, a: 0xffb020, b: 0x4f7cff, g: 0x2fd09a, k0: 0xff4f8b, k1: 0x4f7cff, k2: 0xffb020 };
const EDGE = { "": 0x44506b, a: 0xffb020, b: 0x4f7cff, g: 0x2fd09a, r: 0xd9486f };
const UP = new THREE.Vector3(0, 1, 0);
const BOX = new THREE.BoxGeometry(1, 1, 1), CYL = new THREE.CylinderGeometry(1, 1, 1, 10);
const SPH = new THREE.SphereGeometry(1, 24, 16), CONE = new THREE.ConeGeometry(1, 1, 12);
const mats = {}, texs = {};
const mat = (c) => (mats[c] ??= new THREE.MeshStandardMaterial({ color: c, roughness: 0.45, metalness: 0.15 }));

function label(text, color = "#ffffff", s = 1) {
  const key = text + color;
  if (!texs[key]) {
    const cv = document.createElement("canvas"); cv.width = 256; cv.height = 128;
    const x = cv.getContext("2d"); let fs = 72; x.font = `700 ${fs}px sans-serif`;
    while (x.measureText(text).width > 236 && fs > 16) { fs -= 4; x.font = `700 ${fs}px sans-serif`; }
    x.fillStyle = color; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(text, 128, 64);
    texs[key] = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthTest: false });
  }
  const sp = new THREE.Sprite(texs[key]); sp.scale.set(1.6 * s, 0.8 * s, 1); sp.renderOrder = 10; return sp;
}
const box = (x, z, w, h, d, c) => { const m = new THREE.Mesh(BOX, mat(c)); m.scale.set(w, h, d); m.position.set(x, h / 2, z); return m; };
const rod = (A, B, c, r) => {
  const d = new THREE.Vector3().subVectors(B, A), len = d.length(), m = new THREE.Mesh(CYL, mat(c));
  m.scale.set(r, len, r); m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UP, d.normalize()); return m;
};

function build(g, view, inst) {
  while (g.children.length) g.remove(g.children[0]);
  if (view.kind === "bars") {
    const { arr, hl, sorted, found, lo, hi } = view, n = arr.length;
    arr.forEach((v, i) => {
      const h = Math.max(0.3, (v / 100) * 10), x = (i - (n - 1) / 2) * 1.1;
      let c = BAR[""];
      if (lo !== undefined && (i < lo || i > hi)) c = BAR.dim;
      if (sorted) c = BAR.done;
      if (hl.includes(i)) c = BAR.active;
      if (found === i) c = BAR.found;
      g.add(box(x, 0, 0.9, h, 0.9, c));
      if (n <= 30) { const l = label(String(v), "#e8ecf4", 0.7); l.position.set(x, h + 0.6, 0); g.add(l); }
    });
  } else if (view.kind === "grid") {
    const { g: T, rows = [], cols = [], hl = [] } = view, R = T.length, C = T[0].length, cl = {}, S = 1.2;
    hl.forEach(([r, c, k]) => { cl[r + "," + c] = k; });
    const mx = Math.max(1, ...T.flat().filter((v) => typeof v === "number" && isFinite(v)).map(Math.abs));
    T.forEach((row, r) => row.forEach((v, c) => {
      const num = typeof v === "number" && isFinite(v), h = num ? 0.25 + (Math.abs(v) / mx) * 2.5 : 0.25;
      const x = (c - (C - 1) / 2) * S, z = (r - (R - 1) / 2) * S;
      g.add(box(x, z, 1, h, 1, CELL[cl[r + "," + c] || ""]));
      if (v !== "") { const l = label(v === Infinity ? "∞" : String(v), "#fff", 0.8); l.position.set(x, h + 0.5, z); g.add(l); }
    }));
    rows.forEach((t, r) => { const l = label(String(t), "#8b96ab", 0.8); l.position.set(-(C / 2 + 0.8) * S, 0.3, (r - (R - 1) / 2) * S); g.add(l); });
    cols.forEach((t, c) => { const l = label(String(t), "#8b96ab", 0.8); l.position.set((c - (C - 1) / 2) * S, 0.3, -(R / 2 + 0.8) * S); g.add(l); });
  } else {
    const ring = inst.edges.length > 0;
    const P = inst.nodes.map((p) => new THREE.Vector3((p.x - 240) / 36, 0.5, (p.y - 130) / 36));
    inst.edges.forEach(([a, b, w], k) => {
      const c = view.es[k] || "";
      g.add(rod(P[a], P[b], EDGE[c], c === "g" ? 0.11 : 0.06));
      const m = P[a].clone().lerp(P[b], 0.5), l = label(String(w), "#8b96ab", 0.6); l.position.set(m.x, 1.1, m.z); g.add(l);
      if (inst.directed) {
        const d = new THREE.Vector3().subVectors(P[b], P[a]).normalize(), cn = new THREE.Mesh(CONE, mat(EDGE[c]));
        cn.scale.set(0.18, 0.45, 0.18); cn.position.copy(P[b]).addScaledVector(d, -0.8); cn.quaternion.setFromUnitVectors(UP, d); g.add(cn);
      }
    });
    (view.lines || []).forEach(([a, b, c]) => g.add(rod(P[a], P[b], EDGE[c], 0.08)));
    P.forEach((p, i) => {
      const s = new THREE.Mesh(SPH, mat(NODE[view.ns[i] || ""])); s.scale.setScalar(ring ? 0.5 : 0.22); s.position.copy(p); g.add(s);
      const l = label(String(i), "#fff", 0.6); l.position.set(p.x, ring ? p.y : p.y + 0.6, p.z); g.add(l);
      if (view.lab[i] !== undefined) { const t = label(String(view.lab[i]), "#ffb020", 0.8); t.position.set(p.x, p.y + 1.4, p.z); g.add(t); }
    });
  }
}

export default function Scene3D({ view, inst }) {
  const host = useRef(), st = useRef({});
  useEffect(() => {
    const el = host.current, scene = new THREE.Scene();
    scene.background = new THREE.Color(0x141a26);
    const cam = new THREE.PerspectiveCamera(45, 1, 0.1, 500), ren = new THREE.WebGLRenderer({ antialias: true });
    ren.setPixelRatio(Math.min(window.devicePixelRatio, 2)); el.appendChild(ren.domElement);
    const ctl = new OrbitControls(cam, ren.domElement); ctl.enableDamping = true;
    scene.add(new THREE.AmbientLight(0xffffff, 0.8));
    const d = new THREE.DirectionalLight(0xffffff, 1.1); d.position.set(6, 14, 8); scene.add(d);
    scene.add(new THREE.GridHelper(80, 80, 0x2a3550, 0x1d2535));
    const g = new THREE.Group(); scene.add(g);
    const size = () => { const w = el.clientWidth, h = el.clientHeight; ren.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    size(); const ro = new ResizeObserver(size); ro.observe(el);
    let raf; const loop = () => { raf = requestAnimationFrame(loop); ctl.update(); ren.render(scene, cam); }; loop();
    st.current = { g, cam, ctl, key: "" };
    return () => { cancelAnimationFrame(raf); ro.disconnect(); ctl.dispose(); ren.dispose(); el.removeChild(ren.domElement); };
  }, []);

  useEffect(() => {
    const { g, cam, ctl } = st.current;
    build(g, view, inst);
    const key = view.kind + (view.arr ? view.arr.length : view.g ? view.g.length + "x" + view.g[0].length : inst.nodes.length);
    if (st.current.key !== key) {
      st.current.key = key;
      const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3());
      const r = Math.max(s.x, s.y, s.z) * 0.9 + 6;
      cam.position.set(c.x + r * 0.15, c.y + r * 0.8, c.z + r * 0.9); ctl.target.copy(c); ctl.update();
    }
  }, [view, inst]);

  return <div ref={host} className="scene" />;
}
