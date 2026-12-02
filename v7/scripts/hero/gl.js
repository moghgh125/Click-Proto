/* The Modules: 640 pieces, five formations, one continuous object.
   Small WebGL2 renderer. All morphing runs on the GPU from one data texture. */
window.Modules = function (canvas, opts) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
  if (!gl) return null;
  const COLS = 32, ROWS = 20, N = COLS * ROWS, small = opts.small;

  /* ---------- tiny math ---------- */
  const persp = (f, a, n, r) => { const t = 1 / Math.tan(f / 2); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (r + n) / (n - r), -1, 0, 0, 2 * r * n / (n - r), 0]; };
  const ortho = (s, n, r) => [1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, -2 / (r - n), 0, 0, 0, -(r + n) / (r - n), 1];
  const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
  const look = (e, t) => { const z = norm(sub(e, t)), x = norm(cross([0, 1, 0], z)), y = cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]; };
  const mul = (a, b) => { const o = new Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
  const qAxis = (x, y, z, a) => { const s = Math.sin(a / 2); return [x * s, y * s, z * s, Math.cos(a / 2)]; };
  const qMul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
  const rnd = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

  /* ---------- formations ---------- */
  const F = 5, data = new Float32Array(N * F * 3 * 4);
  const put = (f, i, p, delay, q, s, mat) => { const b = k => (f * 3 + k) * N * 4 + i * 4; data.set([...p, delay], b(0)); data.set(q, b(1)); data.set([...s, mat], b(2)); };
  const FLAT = qAxis(1, 0, 0, -Math.PI / 2), UP = [0, 0, 0, 1], BACK = [0, 1, 0, 0];
  const CELL = .2, CY = 2.15;
  // Layout of the interface as an architect's model: height and material per cell
  const plan = (c, r) => {
    const en = opts.lang === 'en', x = en ? COLS - 1 - c : c; // x: 0 = art side
    if (r < 2) return [(x >= 28 && x <= 30) || (x >= 1 && x <= 3) ? .34 : (x >= 12 && x <= 20 ? .2 : .1), x >= 28 && x <= 30 ? 1 : 0];
    if (r < 13) {
      if (x >= 3 && x <= 11 && r >= 2 && r <= 10) return [.5 + .75 * Math.exp(-((x - 7) ** 2 + (r - 6.5) ** 2) / 14), 0];
      if (x >= 22 && x <= 30 && r >= 4 && r <= 5) return [.6, 1];
      if (x >= 22 && x <= 30 && r >= 6 && r <= 7) return [.46, 1];
      if (x >= 26 && x <= 30 && r >= 10 && r <= 11) return [.72, 2];
      if (x >= 22 && x <= 30 && r === 9) return [.16, 0];
      return [.05, 0];
    }
    const k = (x - 1) % 8, col = Math.floor((x - 1) / 8);
    if (x >= 1 && k < 7 && r >= 13 && r <= 17) return [[.36, .52, .44, .62][col] || .4, col === 2 && r === 17 ? 2 : 0];
    if (x >= 1 && k >= 3 && k < 7 && r === 19) return [.14, 0];
    return [.05, 0];
  };
  for (let i = 0; i < N; i++) {
    const c = i % COLS, r = Math.floor(i / COLS);
    // 0 sculpture: 64 fins, ten segments each, an open ring that twists through its length
    const fin = (c * 2 + (r >= 10 ? 1 : 0)), seg = r % 10, u = fin / 63;
    const ang = (48 + u * 264) * Math.PI / 180, R0 = .98, dr = .128, rad = R0 + dr * (seg + .5) + .05 * Math.sin(u * Math.PI * 2);
    const depth = .34 + .62 * Math.sin(Math.PI * Math.min(1, u * 1.06)) * (1 - Math.abs(seg - 4.5) / 9), twist = (u - .5) * 1.05;
    const q0 = qMul(qAxis(0, 0, 1, ang), qAxis(1, 0, 0, twist));
    put(0, i, [Math.cos(ang) * rad, CY + Math.sin(ang) * rad, .18 * Math.sin(u * Math.PI * 2 + seg * .16)], rnd(i), q0, [dr * .94, .042, depth], u > .84 ? 2 : seg === 0 ? 1 : 0);
    // 1 maquette
    const [h, m] = plan(c, r), px = (c - (COLS - 1) / 2) * .19, pz = (r - (ROWS - 1) / 2) * .19;
    put(1, i, [px, h / 2, pz], Math.min(1, (Math.hypot(px, pz) / 3.6) * .75 + rnd(i + 9) * .25), FLAT, [.172, .172, h], m);
    // 2 the interface
    const wx = (c - (COLS - 1) / 2) * CELL, wy = CY + ((ROWS - 1) / 2 - r) * CELL;
    put(2, i, [wx, wy, 0], Math.min(1, ((ROWS - 1 - r) / ROWS) * .62 + (opts.lang === 'en' ? c : COLS - c) / COLS * .28 + rnd(i + 3) * .1), UP, [CELL, CELL, .09], 0);
    // 3 turned over: the real business
    put(3, i, [wx, wy, 0], Math.min(1, (opts.lang === 'en' ? c : COLS - c) / COLS * .74 + (r / ROWS) * .18 + rnd(i + 5) * .08), BACK, [CELL, CELL, .09], 0);
    // 4 skyline: ground that rises
    const gx = (c - (COLS - 1) / 2) * .36, gz = (r - (ROWS - 1) / 2) * .36 - 1.2, s = opts.lang === 'en' ? 1 : -1, rise = Math.max(0, (gx * s + 5.6) / 11.2);
    const core = Math.exp(-((gz + 1.6 - 1.2 * rise) ** 2) / 3.4);
    let H = .1 + (.16 + 4.3 * Math.pow(rise, 2.2) * core) * (.42 + .95 * rnd(i + 21)); if (r > 15) H *= .3;
    const path = Math.abs(r - (13 - 8 * rise)) < .62;
    put(4, i, [gx, H / 2, gz], Math.min(1, (1 - rise) * .5 + rnd(i + 7) * .5), FLAT, [.27, .27, H], path ? 2 : rnd(i + 40) > .93 ? 1 : 0);
  }

  /* ---------- rounded box mesh ---------- */
  const SEG = small ? 1 : 2, st = []; for (let k = 0; k <= SEG; k++) st.push([-1, 1 - k / SEG]); for (let k = 0; k <= SEG; k++) st.push([1, k / SEG]);
  const A = [], IDX = [], axes = [[0, 1, 2, 1], [0, 1, 2, -1], [1, 2, 0, 1], [1, 2, 0, -1], [2, 0, 1, 1], [2, 0, 1, -1]];
  for (const [a, b, n, sg] of axes) {
    const base = A.length / 6, K = st.length;
    for (const [sb, tb] of st) for (const [sa, ta] of st) {
      const corner = [0, 0, 0], dir = [0, 0, 0]; corner[a] = sa; corner[b] = sb; corner[n] = sg;
      dir[a] = sa * ta; dir[b] = sb * tb; dir[n] = sg; const d = norm(dir); A.push(...corner, ...d);
    }
    for (let y = 0; y < K - 1; y++) for (let x = 0; x < K - 1; x++) { const p = base + y * K + x, q = p + 1, w = p + K, z = w + 1; sg > 0 ? IDX.push(p, q, z, p, z, w) : IDX.push(p, z, q, p, w, z); }
  }
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(A), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(IDX), gl.STATIC_DRAW);
  gl.bindVertexArray(null); const empty = gl.createVertexArray();

  /* ---------- shaders ---------- */
  const COMMON = `#version 300 es
precision highp float;precision highp int;
uniform sampler2D uData;uniform float uT,uGrow,uRad,uSpin,uTime;
layout(location=0) in vec3 aCorner;layout(location=1) in vec3 aDir;
vec4 td(int f,int k){return texelFetch(uData,ivec2(gl_InstanceID,f*3+k),0);}
vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec4 qm(vec4 a,vec4 b){return vec4(a.w*b.xyz+b.w*a.xyz+cross(a.xyz,b.xyz),a.w*b.w-dot(a.xyz,b.xyz));}
float hash(float n){return fract(sin(n*127.1+311.7)*43758.5453);}
void piece(out vec3 wp,out vec3 wn,out vec3 lp,out vec3 sz,out vec2 mats,out float mixm,out float ti){
 int a=int(min(floor(uT),3.));float fr=uT-float(a);
 vec4 A0=td(a,0),A1=td(a,1),A2=td(a,2),B0=td(a+1,0),B1=td(a+1,1),B2=td(a+1,2);
 float s=a==2?.9:.7;float p=clamp(fr*(1.+s)-B0.w*s,0.,1.);p=p*p*p*(p*(p*6.-15.)+10.);ti=float(a)+p;
 vec3 pos=mix(A0.xyz,B0.xyz,p);float arc=sin(3.14159265*p),id=float(gl_InstanceID);
 vec3 R=vec3(hash(id)-.5,hash(id+71.)-.5,hash(id+13.)-.5);
 if(a==0)pos+=arc*(R*vec3(1.3,.5,1.3)+vec3(0.,.55,0.));
 if(a==1)pos+=arc*(R*vec3(.15,.25,.5)+vec3(0.,.1,.35));
 if(a==2)pos.z+=arc*.34;
 if(a==3)pos+=arc*(R*vec3(1.6,.9,2.6)+vec3(0.,.5,1.2));
 vec4 q=normalize(mix(A1,B1*(dot(A1,B1)<0.?-1.:1.),p));
 if(a==1&&p>0.&&p<1.){float w=arc*.5*R.x;q=normalize(qm(vec4(0.,sin(w),0.,cos(w)),q));}
 sz=mix(A2.xyz,B2.xyz,p);
 if(a==3){float g=mix(1.,mix(.18,1.,smoothstep(0.,1.,clamp(uGrow*1.5-hash(id+3.)*.5,0.,1.))),p);sz.z*=mix(1.,g,step(.0001,p));pos.y=mix(A0.y,sz.z*.5,p)+arc*(R.y*.9+.5);}
 float w0=1.-clamp(uT,0.,1.);
 if(uT<1.){float an=uSpin*(1.-p);float cs=cos(an),sn=sin(an);pos.xz=mat2(cs,-sn,sn,cs)*pos.xz;q=qm(vec4(0.,sin(an*.5),0.,cos(an*.5)),q);}
 float r=min(uRad,.42*min(sz.x,min(sz.y,sz.z)));
 lp=aCorner*(sz*.5-r)+aDir*r;wn=qr(q,aDir);wp=pos+qr(q,lp);mats=vec2(A2.w,B2.w);mixm=p;}`;
  const VS = COMMON + `
uniform mat4 uVP,uLVP;uniform vec2 uShift;
out vec3 vP,vN,vL,vS;flat out vec2 vM;flat out float vMix,vTi;flat out int vId;out vec4 vSh;
void main(){vec3 l,s;piece(vP,vN,l,s,vM,vMix,vTi);vL=l;vS=s;vId=gl_InstanceID;vSh=uLVP*vec4(vP+vN*.018,1.);gl_Position=uVP*vec4(vP,1.);gl_Position.xy+=uShift*gl_Position.w;}`;
  const SVS = COMMON + `uniform mat4 uLVP;void main(){vec3 p,n,l,s;vec2 m;float x,t;piece(p,n,l,s,m,x,t);gl_Position=uLVP*vec4(p,1.);}`;
  const SFS = `#version 300 es
precision highp float;void main(){}`;
  const LIGHT = `
uniform highp sampler2DShadow uShadow;
float shade(vec4 s){vec3 c=s.xyz/s.w*.5+.5;if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.)return 1.;float v=0.;float a=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*6.2832;
 for(int i=0;i<${small ? 8 : 14};i++){float r=sqrt((float(i)+.5)/${small ? '8.' : '14.'})*.0052,t=float(i)*2.39996+a;v+=texture(uShadow,vec3(c.xy+r*vec2(cos(t),sin(t)),c.z-.0011));}return v/${small ? '8.' : '14.'};}
vec3 tone(vec3 c){c=max(c,0.);vec3 x=c/(1.+max(c-.82,0.)*1.1);return pow(min(x,1.),vec3(1./2.2));}`;
  const FS = `#version 300 es
precision highp float;precision highp int;
in vec3 vP,vN,vL,vS;flat in vec2 vM;flat in float vMix,vTi;flat in int vId;in vec4 vSh;out vec4 o;
uniform sampler2D uUI,uPhoto;uniform vec3 uEye,uSun,uBg;uniform float uFog,uT,uReadyUI,uReadyPhoto,uFull;${LIGHT}
vec3 pal(float m){return m<.5?vec3(.80,.80,.785):m<1.5?vec3(.0203,.0273,.0685):vec3(.275,.485,.091);}
vec3 env(vec3 r,float ro){float u=r.y*.5+.5;vec3 c=mix(vec3(.42,.44,.47),vec3(.98,.99,1.),smoothstep(.05,.95,u));
 float k=.16+ro*.4;float b=(1.-smoothstep(0.,k,abs(r.x*.8+.35-r.z*.2)))*smoothstep(-.1,.35,r.y);float t=smoothstep(.72-ro*.3,.95,r.y);return c+b*.9+t*.8;}
void main(){vec3 n=normalize(vN),v=normalize(uEye-vP);float sh=shade(vSh);
 vec3 alb=mix(pal(vM.x),pal(vM.y),vMix);float metal=max(0.,1.-abs(dot(alb,vec3(.4))-.1)*9.);
 float ro=mix(.5,.32,step(dot(alb,vec3(.333)),.4));
 float nl=max(dot(n,uSun),0.);float hemi=n.y*.5+.5;
 float ao=mix(.5,1.,smoothstep(0.,.6,vP.y))*mix(.8,1.,hemi);
 ao=mix(ao,1.,smoothstep(1.5,1.95,vTi)*(1.-smoothstep(3.05,3.4,vTi)));
 vec3 amb=mix(vec3(.33,.325,.315),vec3(.50,.54,.60),hemi)*ao;
 vec3 col=alb*(amb+vec3(1.,.965,.905)*nl*sh*.92);
 vec3 h=normalize(uSun+v);float sp=pow(max(dot(n,h),0.),mix(90.,26.,ro))*sh;float fr=.035+.5*pow(1.-max(dot(n,v),0.),5.);
 col+=env(reflect(-v,n),ro)*fr*(.35+.65*ao)*.55+sp*.16*vec3(1.,.97,.92);
 // faces that carry the interface and the photograph
 float face=abs(vL.z)>vS.z*.5-.004?1.:0.;vec2 f=vL.xy/vS.xy+.5;float c=float(vId%${COLS}),r=float(vId/${COLS});
 if(face>.5&&vTi>1.4&&vTi<3.5){
  bool front=vL.z>0.;float inn=front?smoothstep(1.55,1.92,vTi)*uReadyUI*(1.-smoothstep(2.96,3.,vTi)):smoothstep(2.02,2.1,vTi)*(1.-smoothstep(3.06,3.42,vTi))*uReadyPhoto;
  vec2 uv=vec2((c+(front?f.x:f.x))/${COLS}.,1.-(r+1.-f.y)/${ROWS}.);
  if(!front)uv.x=(c+1.-f.x)/${COLS}.;
  vec3 tx;if(front)tx=texture(uUI,vec2(uv.x,uv.y)).rgb;else{vec2 p=vec2(${opts.lang === 'en' ? '1.-uv.x' : 'uv.x'},(uv.y-.5)*(1.5/1.6)+.5);tx=texture(uPhoto,p).rgb;}
  tx=pow(tx,vec3(2.2));float lit=mix(.72+.28*min(1.,nl*1.4)*sh+.06,1.,uFull);
  vec3 e=tx*lit+env(reflect(-v,n),.2)*pow(1.-max(dot(n,v),0.),4.)*.25*(1.-uFull);
  col=mix(col,e,inn);
 }
 float d=length(uEye-vP);col=mix(tone(col),uBg,clamp((d-12.5)/24.,0.,.75)*uFog);
 o=vec4(col,1.);}`;
  const FVS = `#version 300 es
precision highp float;uniform mat4 uVP,uLVP;uniform vec2 uShift;out vec3 vP;out vec4 vSh;
void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vP=vec3(q.x*30.,-.002,q.y*30.);vSh=uLVP*vec4(vP,1.);gl_Position=uVP*vec4(vP,1.);gl_Position.xy+=uShift*gl_Position.w;}`;
  const FFS = `#version 300 es
precision highp float;in vec3 vP;in vec4 vSh;out vec4 o;uniform vec3 uBg;uniform float uFloor;${LIGHT}
void main(){float d=length(vP.xz);float f=1.-smoothstep(3.,11.,d);float s=(1.-shade(vSh))*f*uFloor;float g=exp(-d*d*.06)*.05*uFloor;o=vec4(uBg*(1.-s*.36-g),1.);}`;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return { p, u }; };
  const PM = prog(VS, FS), PS = prog(SVS, SFS), PF = prog(FVS, FFS);

  /* ---------- textures ---------- */
  const dt = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, dt);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, N, F * 3, 0, gl.RGBA, gl.FLOAT, data); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
  const ready = [0, 0], aniso = gl.getExtension('EXT_texture_filter_anisotropic');
  const tex = (unit, src, k) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([240, 240, 238, 255])); const im = new Image(); im.onload = () => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); ready[k] = 1; api.dirty = true; }; im.src = src; };
  const SM = small ? 1024 : 2048, st2 = gl.createTexture(); gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, st2); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SM, SM, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, st2, 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  const api = { dirty: true, dpr: Math.min(devicePixelRatio || 1, small ? 2.5 : 1.75) /* V7: phones were capped at 1.6, so a 3x screen showed the interface texture and its text at about half resolution. hero.js still lowers this by itself on a slow phone. */, w: 0, h: 0 };
  tex(1, opts.ui, 0); tex(2, opts.photo, 1);
  api.resize = () => { const w = canvas.clientWidth, h = canvas.clientHeight; api.w = w; api.h = h; canvas.width = Math.max(1, Math.round(w * api.dpr)); canvas.height = Math.max(1, Math.round(h * api.dpr)); api.dirty = true; };
  const mesh = (P, inst) => { gl.bindVertexArray(vao); gl.drawElementsInstanced(gl.TRIANGLES, IDX.length, gl.UNSIGNED_SHORT, 0, inst); };
  /* s: {t, grow, rad, spin, eye, target, fov, shift, bg, fog, floor, full} */
  api.render = s => {
    const sun = norm(s.sun || [.55, .95, .62]), c = s.lightAt || [0, 1.2, 0], le = c.map((v, i) => v + sun[i] * 14);
    const LVP = mul(ortho(s.lightSize || 5.4, 1, 30), look(le, c)), VP = mul(persp(s.fov * Math.PI / 180, api.w / api.h, .1, 80), look(s.eye, s.target));
    const common = P => { gl.useProgram(P.p); gl.uniform1i(P.u.uData, 0); gl.uniform1f(P.u.uT, s.t); gl.uniform1f(P.u.uGrow, s.grow); gl.uniform1f(P.u.uRad, s.rad); gl.uniform1f(P.u.uSpin, s.spin); gl.uniformMatrix4fv(P.u.uLVP, false, LVP); };
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE);
    if (s.floor > .01 || s.full < .99) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); common(PS); mesh(PS, N); gl.disable(gl.POLYGON_OFFSET_FILL);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(...s.bg, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    if (s.floor > .01) { gl.useProgram(PF.p); gl.uniformMatrix4fv(PF.u.uVP, false, VP); gl.uniformMatrix4fv(PF.u.uLVP, false, LVP); gl.uniform2f(PF.u.uShift, ...s.shift); gl.uniform3f(PF.u.uBg, ...s.bg); gl.uniform1f(PF.u.uFloor, s.floor); gl.uniform1i(PF.u.uShadow, 3); gl.bindVertexArray(empty); gl.disable(gl.CULL_FACE); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.enable(gl.CULL_FACE); }
    common(PM); const u = PM.u; gl.uniformMatrix4fv(u.uVP, false, VP); gl.uniform2f(u.uShift, ...s.shift); gl.uniform1i(u.uUI, 1); gl.uniform1i(u.uPhoto, 2); gl.uniform1i(u.uShadow, 3); gl.uniform3f(u.uEye, ...s.eye); gl.uniform3f(u.uSun, ...sun); gl.uniform3f(u.uBg, ...s.bg); gl.uniform1f(u.uFog, s.fog); gl.uniform1f(u.uReadyUI, ready[0]); gl.uniform1f(u.uReadyPhoto, ready[1]); gl.uniform1f(u.uFull, s.full);
    mesh(PM, N);
  };
  api.wall = { w: COLS * CELL, h: ROWS * CELL, y: CY };
  return api;
};
