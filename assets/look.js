// ของตกแต่งภาพในโมเดลงาน: ท้องฟ้า พุ่มใบไม้ กอหญ้า ผิวดิน (ภาพประกอบเท่านั้น ไม่ใช่ข้อมูลสำรวจ)
window.LOOK = T => {
  const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const card = (n, draw) => { const cv = document.createElement('canvas'); cv.width = cv.height = n; draw(cv.getContext('2d'), n); const t = new T.CanvasTexture(cv); t.anisotropy = 4; return t; };
  // ช่อใบไม้หนึ่งช่อ: สีเกือบขาว ให้สีของแต่ละต้นเป็นตัวกำหนด
  const leafTex = card(256, (g, n) => { const r = rng(5);
    for (let i = 0; i < 190; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * n * 0.41, x = n / 2 + Math.cos(a) * d, y = n / 2 + Math.sin(a) * d, l = 9 + r() * 9, v = 120 + r() * 135;
      g.save(); g.translate(x, y); g.rotate(r() * 6.283); g.fillStyle = `rgb(${v * 0.96},${v},${v * 0.72})`; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -l * 0.62, l, 0); g.quadraticCurveTo(0, l * 0.62, -l, 0); g.fill(); g.restore(); } });
  const grassTex = card(256, (g, n) => { const r = rng(9);
    for (let i = 0; i < 95; i++) { const x = n * (0.12 + r() * 0.76), h = n * (0.35 + r() * 0.6), b = (r() - 0.5) * n * 0.3, w = 2 + r() * 3, v = 130 + r() * 125;
      g.fillStyle = `rgb(${v},${v},${v * 0.7})`; g.beginPath(); g.moveTo(x - w, n); g.quadraticCurveTo(x, n - h * 0.6, x + b, n - h); g.quadraticCurveTo(x + w, n - h * 0.5, x + w, n); g.fill(); } });
  // พุ่มรัศมีราว 1: แผ่นช่อใบวางบนผิวก้อนกลมหลายก้อน เวกเตอร์ตั้งฉากชี้ออกจากพุ่ม แสงจึงไล่นุ่มทั้งต้น
  function crown(seed, cards) {
    const r = rng(seed), pos = [], nor = [], uv = [], col = [], idx = [], B = [[0, 0.1, 0, 0.62]];
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + r(), d = 0.35 + r() * 0.25; B.push([Math.cos(a) * d, (r() - 0.35) * 0.7, Math.sin(a) * d, 0.32 + r() * 0.16]); }
    const N = new T.Vector3(), U = new T.Vector3(), W = new T.Vector3(), C = new T.Vector3(), Q = new T.Vector3(), O = new T.Vector3();
    for (let k = 0; k < cards; k++) { const b = B[k % B.length], z = r() * 2 - 0.85, t = r() * 6.283, s = Math.sqrt(Math.max(0, 1 - z * z));
      N.set(s * Math.cos(t), Math.min(z, 1), s * Math.sin(t)).normalize(); C.set(b[0], b[1], b[2]).addScaledVector(N, b[3] * (0.72 + r() * 0.35));
      U.set(r() - 0.5, r() - 0.5, r() - 0.5).cross(N).normalize(); W.copy(N).cross(U).addScaledVector(N, (r() - 0.5) * 0.9).normalize();
      const h = (0.19 + r() * 0.13) * (cards < 60 ? 1.7 : 1.25), i0 = pos.length / 3;
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { Q.copy(C).addScaledVector(U, u * h).addScaledVector(W, v * h); pos.push(Q.x, Q.y, Q.z);
        O.copy(Q).setY(Q.y + 0.25).normalize().lerp(N, 0.35).normalize(); nor.push(O.x, O.y, O.z); uv.push((u + 1) / 2, (v + 1) / 2);
        const ao = Math.min(1, Math.max(0.28, 0.12 + 0.62 * Math.hypot(Q.x, Q.y * 0.8, Q.z) + 0.32 * Q.y)); col.push(ao, ao, ao); }
      idx.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3); }
    return geo(pos, nor, uv, col, idx);
  }
  function geo(pos, nor, uv, col, idx) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3));
    g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g; }
  const tuft = (() => { const pos = [], nor = [], uv = [], col = [], idx = [];
    for (let k = 0; k < 3; k++) { const a = k * 1.047, c = Math.cos(a) * 0.5, s = Math.sin(a) * 0.5, i0 = pos.length / 3;
      for (const [u, v] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { pos.push(u * c, v, u * s); nor.push(0, 1, 0); uv.push((u + 1) / 2, v); const q = 0.35 + 0.65 * v; col.push(q, q, q); } idx.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3); }
    return geo(pos, nor, uv, col, idx); })();
  const cutout = map => { const m = new T.MeshLambertMaterial({ map, vertexColors: true, alphaTest: 0.35, side: T.DoubleSide }); m.keep = true;   // แสงคิดที่จุดยอด เบากว่า Standard มาก
    // แผ่นใบสองหน้าใช้เวกเตอร์ตั้งฉากเดียวกัน ไม่กลับด้านตามหน้าแผ่น
    m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace(/\( gl_FrontFacing \)/g, '( true )'); };
    m.customProgramCacheKey = () => 'cutout'; return m; };
  const leaf = cutout(leafTex), leafCut = cutout(leafTex), grass = cutout(grassTex), leafDepth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: leafTex, alphaTest: 0.35 });
  const NOISE = 'float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p=p*2.03+7.1;a*=.52;}return s;}float f3(vec2 p){return .57*n2(p)+.29*n2(p*2.03+7.1)+.14*n2(p*4.1+3.);}';
  // ลายพื้นใช้สูตรเดียวกับ NOISE แต่อ่านค่าสุ่มจากภาพ 256x256 แทนการคำนวณ sin ทุกจุด (ลายซ้ำทุก 256 ช่อง)
  const cells = new Uint8Array(256 * 256 * 4); for (let i = 0; i < 65536; i++) { const s = Math.sin((i & 255) * 127.1 + (i >> 8) * 311.7) * 43758.5453; cells.fill((s - Math.floor(s)) * 255, i * 4, i * 4 + 4); }
  const noiseCells = new T.DataTexture(cells, 256, 256, T.RGBAFormat); noiseCells.wrapS = noiseCells.wrapT = T.RepeatWrapping; noiseCells.magFilter = noiseCells.minFilter = T.LinearFilter; noiseCells.needsUpdate = true;
  const NOISE_TEX = 'uniform sampler2D nCells;float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return texture2D(nCells,(i+f+.5)/256.).r;}' + NOISE.slice(NOISE.indexOf('float f3('));
  // ท้องฟ้ามีเมฆ แดดบ่ายคล้อย ล้อมกล้องเสมอ (ไม่ขึ้นกับระยะมองไกลสุด)
  const sky = new T.Mesh(new T.SphereGeometry(1, 48, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, fog: false,
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position.z=0.;}',
    fragmentShader: `varying vec3 d;${NOISE}void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec2 p=v.xz/(y+.28)*2.2;float q=fb(p+fb(p*1.3)*.7),k=smoothstep(.36,.62,fb(p*.8+9.))*smoothstep(.02,.16,y);
      vec3 c=mix(vec3(.83,.86,.875),vec3(.34,.53,.75),smoothstep(0.,.5,y));c=mix(c,mix(vec3(1.,.95,.88),vec3(.62,.66,.73),smoothstep(.4,.78,q)),k*.72);
      float s=max(dot(v,normalize(vec3(-.62,.42,.66))),0.);c+=vec3(1.,.72,.4)*(.28*pow(s,8.)+.5*pow(s,180.));gl_FragColor=vec4(c,1.);}` }));
  // เมฆไม่ขยับ: วาดเก็บเป็นภาพรอบทิศครั้งเดียว แล้วอ่านภาพนั้นทุกเฟรม
  sky.bake = renderer => { const rt = new T.WebGLCubeRenderTarget(1024), s = new T.Scene(), m = new T.Mesh(sky.geometry, sky.material), cam = new T.CubeCamera(0.1, 10, rt); m.frustumCulled = false; s.add(m); cam.update(renderer, s);
    sky.material = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: { c: { value: rt.texture } }, vertexShader: m.material.vertexShader,
      fragmentShader: 'varying vec3 d;uniform samplerCube c;void main(){gl_FragColor=vec4(textureCube(c,d).rgb,1.);}' }); m.material.dispose(); };
  sky.frustumCulled = false; sky.renderOrder = -10; sky.raycast = () => {};
  return { crown, tuft, leaf, leafCut, grass, leafDepth, sky, NOISE_TEX, noiseCells, rng };
};
