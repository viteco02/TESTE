import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {loadFonts} from './fonts';
import P from './plan.json';

export const FPS = 30, W = 1080, H = 1920;
export const TOTAL = P.dur + P.title + P.outro;
// identidade da igreja: branco predominante, azul-marinho nos detalhes
const NAVY = '#0F2A5C', NAVY2 = '#0A1E45', BLUE = '#2D6BF0', SKY = '#9FC0FF', SOFT = '#F3F6FC';
const SANS = "'Inter Tight', sans-serif", SERIF = "'Instrument Serif', serif", MONT = "'Montserrat', sans-serif", OPEN = "'Open Sans', sans-serif";
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const eo = Easing.bezier(0.16, 1, 0.3, 1), eio = Easing.bezier(0.65, 0, 0.35, 1), ei = Easing.bezier(0.5, 0, 0.75, 0), eb = Easing.bezier(0.34, 1.56, 0.64, 1);
const pa = (T: number, s: number, d: number, e = eo) => e(clamp((T - s) / d));
const win = (T: number, a: number, b: number, fi = 0.3, fo = 0.3) => Math.min(pa(T, a, fi), 1 - pa(T, b - fo, fo, ei));
const rand = (s: number) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
type Wd = {w: string; t: number; seg: number};
const WORDS = P.words as Wd[];

/* ── câmera: zoom no rosto, "punch" nos momentos fortes */
const interp = (ts: number[], vs: number[], t: number) => { if (t <= ts[0]) return vs[0]; for (let i = 1; i < ts.length; i++) if (t < ts[i]) return lerp(vs[i - 1], vs[i], (t - ts[i - 1]) / (ts[i] - ts[i - 1])); return vs[vs.length - 1]; };
const camZ = (T: number) => { let z = 1.0, prev = 1.0, t0 = 0; for (const s of P.shots) { if (T >= s.t) { prev = z; z = s.z; t0 = s.t; } } return lerp(prev, z, pa(T, t0, 0.28, eio)) * (1 + 0.012 * Math.sin(T * 0.4)); };
const Video: React.FC<{T: number}> = ({T}) => {
  const fx = interp(P.face.t, P.face.x, T), fy = interp(P.face.t, P.face.y, T); const z = camZ(T);
  const ox = clamp(fx, 0.2, 0.8) * 100, oy = clamp(fy + 0.05, 0.12, 0.6) * 100;
  return <AbsoluteFill style={{overflow: 'hidden'}}><OffthreadVideo src={staticFile('video/graded.mp4')} muted style={{width: W, height: H, transform: `scale(${z})`, transformOrigin: `${ox}% ${oy}%`}} /></AbsoluteFill>;
};

/* ── legendas: linhas curtas, palavra por palavra */
type Line = {ws: Wd[]; t0: number; t1: number};
const LINES: Line[] = (() => {
  const out: Line[] = []; let cur: Wd[] = []; let len = 0;
  WORDS.forEach((w, i) => {
    const nx = WORDS[i + 1]; cur.push(w); len += w.w.length + 1;
    const end = !nx || nx.seg !== w.seg && /[.,?!:”]$/.test(w.w) || len > 17 || /[.?!:”]$/.test(w.w) || (/,$/.test(w.w) && len > 9);
    if (end) { out.push({ws: cur, t0: cur[0].t, t1: nx ? nx.t : P.dur}); cur = []; len = 0; }
  });
  return out;
})();
const isKey = (w: string) => P.keys.includes(w.toLowerCase().replace(/[^\wÀ-ú]/g, ''));
const isUnder = (w: string) => P.under.includes(w.toLowerCase().replace(/[^\wÀ-ú]/g, ''));
const Captions: React.FC<{T: number}> = ({T}) => {
  if (T > P.dur || P.cards.some((c) => T >= c.t && T < c.t + 1.83)) return null;
  const L = LINES.find((l) => T >= l.t0 - 0.05 && T < l.t1 + 0.05); if (!L) return null;
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1290, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'baseline', gap: '0 22px'}}>
      {L.ws.map((w, i) => {
        const p = pa(T, w.t - 0.06, 0.22); const key = isKey(w.w), under = isUnder(w.w); const plate = pa(T, w.t, 0.25, eio);
        const sz = key ? 118 : 84;
        return (<span key={i} style={{position: 'relative', display: 'inline-block', opacity: lerp(0.0, 1, clamp(p * 1.4)), transform: `translateY(${(1 - p) * 26}px) scale(${lerp(0.92, 1, p)})`}}>
          {under && <span style={{position: 'absolute', left: -14, right: -14, top: '6%', bottom: '0%', background: NAVY, borderRadius: 10, transform: `scaleX(${plate})`, transformOrigin: 'left', boxShadow: '0 8px 24px rgba(0,0,0,0.35)'}} />}
          <span style={{position: 'relative', fontFamily: key ? SERIF : SANS, fontStyle: key ? 'italic' : 'normal', fontWeight: key ? 400 : 800, fontSize: sz, lineHeight: 1.1, letterSpacing: key ? -1 : -1.8,
            color: key ? SKY : '#FFFFFF', textShadow: under ? 'none' : '0 4px 26px rgba(0,0,0,0.85), 0 0 2px rgba(0,0,0,0.6)'}}>{w.w}</span></span>);
      })}
    </div>
  );
};

/* ── selo pequeno da igreja (canto) */
const Selo: React.FC<{T: number}> = ({T}) => {
  const k = win(T, 0.3, P.dur - 0.2, 0.6, 0.3); if (k <= 0) return null;
  return <div style={{position: 'absolute', left: 48, top: 64, display: 'flex', alignItems: 'center', gap: 14, opacity: 0.92 * k}}>
    <Img src={staticFile('images/logo_branco.png')} style={{height: 86, filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.6))'}} /></div>;
};

/* ── GANCHO: GUERRA ✕ · CRISE ✕ · JESUS CRISTO */
const Struck: React.FC<{T: number; t: number; t1: number; word: string; y: number}> = ({T, t, t1, word, y}) => {
  const k = win(T, t - 0.05, t1, 0.15, 0.3); if (k <= 0) return null; const p = pa(T, t - 0.05, 0.45, eb); const s = pa(T, t + 0.45, 0.3, eio);
  return <div style={{position: 'absolute', left: 0, right: 0, top: y, textAlign: 'center', opacity: k}}>
    <div style={{position: 'relative', display: 'inline-block', transform: `scale(${lerp(1.5, 1, p)})`, filter: `blur(${(1 - clamp(p * 1.3)) * 10}px)`}}>
      <span style={{fontFamily: SANS, fontWeight: 900, fontSize: 210, letterSpacing: -8, color: s > 0.5 ? 'rgba(255,255,255,0.55)' : '#fff', textShadow: '0 12px 50px rgba(0,0,0,0.55)'}}>{word}</span>
      <div style={{position: 'absolute', left: -20, right: -20, top: '52%', height: 22, background: BLUE, borderRadius: 11, transform: `rotate(-4deg) scaleX(${s})`, transformOrigin: 'left', boxShadow: '0 6px 20px rgba(0,0,0,0.4)'}} />
    </div></div>;
};
const JesusCristo: React.FC<{T: number}> = ({T}) => {
  const t = P.jesus, t1 = P.segs[2][1]; const k = win(T, t - 0.1, t1 + 0.1, 0.12, 0.25); if (k <= 0) return null;
  const p = pa(T, t - 0.1, 0.7); const g = Math.exp(-3 * Math.max(0, T - t));
  return <AbsoluteFill style={{opacity: k}}>
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 30%, rgba(159,192,255,${0.45 * g + 0.15}) 0%, transparent 55%)`}} />
    {Array.from({length: 14}).map((_, i) => { const a = (i / 14) * Math.PI * 2 + T * 0.15; const r0 = 220, r1 = 220 + 380 * pa(T, t, 0.9);
      return <div key={i} style={{position: 'absolute', left: 540 + Math.cos(a) * r0, top: 560 + Math.sin(a) * r0 * 0.6, width: r1 - r0, height: 3, background: 'linear-gradient(90deg, rgba(255,255,255,0.7), transparent)', transform: `rotate(${a}rad)`, transformOrigin: 'left', opacity: 0.6 * (1 - pa(T, t + 0.5, 1.2))}} />; })}
    <div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', transform: `translateY(${(1 - p) * 30}px)`}}>
      <div style={{fontFamily: MONT, fontWeight: 800, fontSize: 34, letterSpacing: 14, color: '#fff', opacity: pa(T, t + 0.1, 0.4)}}>COMEÇA FALANDO DE</div>
      <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 210, lineHeight: 1, color: '#fff', letterSpacing: -4, textShadow: '0 0 60px rgba(159,192,255,0.9), 0 10px 40px rgba(0,0,0,0.5)', opacity: clamp(p * 1.5)}}>Jesus Cristo</div>
    </div></AbsoluteFill>;
};
const HookTag: React.FC<{T: number}> = ({T}) => {
  const k = win(T, 0.15, P.segs[2][1], 0.4, 0.3); if (k <= 0) return null;
  return <div style={{position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', opacity: k, transform: `translateY(${(1 - pa(T, 0.15, 0.5)) * -20}px)`}}>
    <span style={{display: 'inline-block', padding: '12px 28px', background: '#fff', borderRadius: 8, fontFamily: MONT, fontWeight: 800, fontSize: 30, letterSpacing: 8, color: NAVY, boxShadow: '0 10px 30px rgba(0,0,0,0.35)'}}>O APOCALIPSE</span></div>;
};

/* ── versículo digitado num cartão branco */
const TypeBox: React.FC<{T: number; b: {t0: number; t1: number; ref: string; text: string}}> = ({T, b}) => {
  const k = win(T, b.t0, b.t1, 0.35, 0.3); if (k <= 0) return null; const p = pa(T, b.t0, 0.5, eb);
  const n = Math.floor(b.text.length * clamp((T - b.t0 - 0.35) / Math.min(2.6, (b.t1 - b.t0) * 0.55)));
  return <div style={{position: 'absolute', left: 70, right: 70, top: 300, opacity: k, transform: `translateY(${(1 - p) * 40}px) rotate(${lerp(-3, -1, p)}deg)`}}>
    <div style={{background: 'rgba(250,251,255,0.96)', borderRadius: 22, padding: '34px 40px 38px', boxShadow: '0 30px 80px rgba(0,0,0,0.45)', borderLeft: `14px solid ${NAVY}`}}>
      <div style={{fontFamily: MONT, fontWeight: 800, fontSize: 30, letterSpacing: 6, color: NAVY}}>{b.ref}</div>
      <div style={{fontFamily: SERIF, fontSize: 56, lineHeight: 1.12, color: NAVY2, marginTop: 14}}>{b.text.slice(0, n)}<span style={{opacity: n < b.text.length && Math.floor(T * 3) % 2 ? 1 : 0}}>|</span></div>
    </div></div>;
};

/* ── cartão de capítulo */
const ChapterCard: React.FC<{T: number; c: {t: number; n: string; lbl: string; word: string}}> = ({T, c}) => {
  const d = 1.83; if (T < c.t - 0.02 || T > c.t + d) return null;
  const p = pa(T, c.t, 0.4), q = pa(T, c.t + 0.15, 0.45), o = pa(T, c.t + d - 0.2, 0.2, ei);
  return <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, #1D4489 0%, ${NAVY2} 70%)`, opacity: 1 - o, justifyContent: 'center', alignItems: 'center'}}>
    <div style={{textAlign: 'center', transform: `scale(${lerp(1.08, 1, p)})`}}>
      <div style={{fontFamily: MONT, fontWeight: 800, fontSize: 28, color: SKY, letterSpacing: 12, opacity: p}}>{c.lbl}</div>
      <div style={{width: 300, height: 300, margin: '30px auto 0', borderRadius: 150, border: '5px solid #fff', display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 220, color: '#fff', lineHeight: 1, opacity: p}}>{c.n}</div>
      <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 104, color: '#fff', marginTop: 30, letterSpacing: -1.5, opacity: q, transform: `translateY(${(1 - q) * 20}px)`}}>{c.word}</div>
    </div></AbsoluteFill>;
};

/* ── lista: os nomes de Jesus no Apocalipse */
const Names: React.FC<{T: number}> = ({T}) => {
  const l = P.list; const k = win(T, l.t0, l.t1, 0.4, 0.35); if (k <= 0) return null;
  const shown = l.items.filter((it) => T >= it.t - 0.1);
  return <><AbsoluteFill style={{opacity: k, background: 'linear-gradient(90deg, rgba(5,14,35,0.72) 0%, rgba(5,14,35,0.35) 45%, rgba(5,14,35,0) 70%)'}} /><div style={{position: 'absolute', left: 60, top: 260, opacity: k}}>
    <div style={{display: 'inline-block', padding: '10px 22px', background: '#fff', borderRadius: 8, fontFamily: MONT, fontWeight: 800, fontSize: 26, letterSpacing: 6, color: NAVY, transform: `translateX(${(1 - pa(T, l.t0, 0.5)) * -40}px)`}}>{l.title}</div>
    <div style={{marginTop: 22}}>
      {shown.map((it, i) => { const p = pa(T, it.t - 0.1, 0.45, eb); const cur = i === shown.length - 1;
        return <div key={i} style={{display: 'flex', alignItems: 'center', gap: 20, height: 104, opacity: clamp(p * 1.4) * (cur ? 1 : 0.72), transform: `translateX(${(1 - p) * -60}px)`}}>
          <div style={{width: 74, height: 74, borderRadius: 37, background: cur ? '#fff' : 'rgba(255,255,255,0.18)', border: '3px solid #fff', display: 'flex', justifyContent: 'center', alignItems: 'center', fontFamily: MONT, fontWeight: 800, fontSize: 30, color: cur ? NAVY : '#fff'}}>{i + 1}</div>
          <div>
            <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: cur ? 78 : 62, color: '#fff', lineHeight: 0.95, textShadow: '0 4px 24px rgba(0,0,0,0.75)'}}>{it.text}</div>
            <div style={{fontFamily: MONT, fontWeight: 700, fontSize: 22, letterSpacing: 4, color: SKY, marginTop: 4, textShadow: '0 2px 10px rgba(0,0,0,0.8)'}}>{it.ref}</div>
          </div></div>; })}
    </div></div></>;
};

/* ── palavra grande */
const Big: React.FC<{T: number; b: {t0: number; t1: number; text: string; y: number; size: number; serif?: boolean}}> = ({T, b}) => {
  const k = win(T, b.t0, b.t1, 0.15, 0.3); if (k <= 0) return null; const p = pa(T, b.t0, 0.55, eb);
  return <div style={{position: 'absolute', left: 0, right: 0, top: b.y, textAlign: 'center', opacity: k}}>
    <span style={{display: 'inline-block', transform: `scale(${lerp(1.4, 1, p)})`, filter: `blur(${(1 - clamp(p * 1.3)) * 8}px)`, fontFamily: b.serif ? SERIF : SANS, fontStyle: b.serif ? 'italic' : 'normal', fontWeight: b.serif ? 400 : 900, fontSize: b.size, letterSpacing: b.serif ? -3 : -7, color: '#fff', textShadow: '0 12px 50px rgba(0,0,0,0.6)'}}>{b.text}</span></div>;
};

/* ── título final: levante a cabeça */
const TitleCard: React.FC<{T: number}> = ({T}) => {
  const t0 = P.dur; if (T < t0 - 0.35 || T > t0 + P.title + 0.05) return null;
  const k = pa(T, t0 - 0.35, 0.45, eio), out = pa(T, t0 + P.title - 0.35, 0.35, ei);
  const lines = ['LEVANTE', 'A CABEÇA.'];
  return <AbsoluteFill style={{opacity: k * (1 - out), background: `radial-gradient(ellipse at 50% 38%, #24509C 0%, ${NAVY} 45%, ${NAVY2} 100%)`}}>
    {Array.from({length: 30}).map((_, i) => { const x = rand(i * 7.1) * W, y0 = rand(i * 3.3) * H; const y = (y0 - (T - t0) * (30 + 50 * rand(i))) % H;
      return <div key={i} style={{position: 'absolute', left: x, top: y < 0 ? y + H : y, width: 3 + 4 * rand(i * 1.7), height: 3 + 4 * rand(i * 1.7), borderRadius: 6, background: '#fff', opacity: 0.15 + 0.4 * rand(i * 9)}} />; })}
    <div style={{position: 'absolute', left: 0, right: 0, top: 640, textAlign: 'center'}}>
      <div style={{fontFamily: MONT, fontWeight: 800, fontSize: 30, letterSpacing: 12, color: SKY, opacity: pa(T, t0 + 0.1, 0.5)}}>LUCAS 21:28</div>
      {lines.map((ln, li) => <div key={li} style={{fontFamily: SANS, fontWeight: 900, fontSize: 150, letterSpacing: -5, color: '#fff', lineHeight: 0.98, marginTop: li ? 0 : 26}}>
        {[...ln].map((ch, i) => { const q = pa(T, t0 + 0.25 + li * 0.25 + i * 0.035, 0.5); return <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', opacity: q, transform: `translateY(${(1 - q) * 36}px)`}}>{ch}</span>; })}</div>)}
      <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 84, color: SKY, marginTop: 24, opacity: pa(T, t0 + 1.0, 0.6), transform: `translateY(${(1 - pa(T, t0 + 1.0, 0.6)) * 20}px)`}}>a nossa redenção está perto</div>
      <div style={{width: 180 * pa(T, t0 + 1.3, 0.6, eio), height: 6, borderRadius: 3, background: '#fff', margin: '40px auto 0'}} />
    </div></AbsoluteFill>;
};

/* ── ENCERRAMENTO: Adventistas Parque Vitória (logo em proporção menor) */
const Outro: React.FC<{T: number}> = ({T}) => {
  const t0 = P.dur + P.title; if (T < t0 - 0.4) return null; const u = T - t0;
  const k = pa(T, t0 - 0.4, 0.5, eio);
  const draw = pa(u, 0.5, 1.4, eio);               // o traço do logo aparece
  const circ = pa(u, 1.9, 0.9, eb);                  // círculo azul entra
  const txt = pa(u, 2.5, 0.7);                       // texto e @ abaixo
  const sheen = clamp((u - 2.8) / 1.0);
  const D = 500, cy = 860;
  const ribbon = (j: number) => { let d = ''; for (let i = 0; i <= 60; i++) { const x = -100 + (i / 60) * 1300; const y = 960 + Math.sin(i / 60 * 6.0 + j * 0.25 + u * 1.6) * (260 - j * 6) + (i / 60 - 0.5) * -900; d += (i ? 'L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1); } return d; };
  const rib = clamp(u / 0.8) * (1 - pa(u, 2.0, 1.2));
  return <AbsoluteFill style={{opacity: k, background: 'linear-gradient(160deg, #F5F7FA 0%, #E6EBF2 60%, #DCE3EC 100%)', overflow: 'hidden'}}>
    {[0, 1, 2].map((i) => <div key={i} style={{position: 'absolute', top: -400, bottom: -400, left: 120 + i * 300 + u * 12, width: 140 - i * 30, background: 'rgba(255,255,255,0.55)', transform: 'rotate(28deg)', filter: 'blur(30px)'}} />)}
    <svg width={W} height={H} style={{position: 'absolute', inset: 0, opacity: rib}}>
      {Array.from({length: 22}).map((_, j) => <path key={j} d={ribbon(j)} fill="none" stroke={j % 3 ? '#2F5FB3' : NAVY} strokeWidth={1.4} opacity={0.18 + 0.03 * (j % 5)} />)}
    </svg>
    <div style={{position: 'absolute', left: 540 - D * 0.62, top: cy + D * 0.5 + 40, width: D * 1.24, height: 40, borderRadius: '50%', background: 'rgba(15,42,92,0.22)', filter: 'blur(18px)', opacity: circ}} />
    <div style={{position: 'absolute', left: 540 - D / 2, top: cy - D / 2, width: D, height: D, borderRadius: D / 2, background: `radial-gradient(circle at 40% 35%, #23498F 0%, ${NAVY} 70%)`, transform: `scale(${lerp(0.4, 1, circ)})`, opacity: clamp(circ * 2), boxShadow: '0 30px 70px rgba(15,42,92,0.35)', overflow: 'hidden'}}>
      <div style={{position: 'absolute', top: -100, bottom: -100, width: 120, left: lerp(-200, D + 200, sheen), background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)', transform: 'rotate(20deg)'}} />
    </div>
    <div style={{position: 'absolute', left: 540 - 170, top: cy - 160, width: 340, height: 292, clipPath: `inset(0 ${(1 - draw) * 100}% 0 0)`}}>
      <Img src={staticFile('images/logo_navy.png')} style={{position: 'absolute', width: 340, opacity: 1 - circ}} />
      <Img src={staticFile('images/logo_branco.png')} style={{position: 'absolute', width: 340, opacity: circ}} />
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: cy + D / 2 + 110, textAlign: 'center', opacity: txt, transform: `translateY(${(1 - txt) * 16}px)`}}>
      <div style={{fontFamily: OPEN, fontWeight: 600, fontSize: 34, letterSpacing: 3, color: NAVY}}>@adventistasparquevitoria</div>
    </div>
  </AbsoluteFill>;
};

export const Corte: React.FC<{muted?: boolean}> = ({muted}) => {
  loadFonts();
  const f = useCurrentFrame(); const T = f / FPS;
  const fl = Math.max(...P.flashes.map((t: number) => (T >= t ? Math.exp(-9 * (T - t)) : 0)));
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {T < P.dur + 0.1 && <Video T={T} />}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(5,14,35,0.55) 0%, rgba(5,14,35,0.0) 26%, rgba(5,14,35,0.0) 55%, rgba(5,14,35,0.78) 100%)'}} />
      {(P.hookDim && T < P.segs[2][1]) && <AbsoluteFill style={{background: 'rgba(8,20,48,0.35)', opacity: win(T, 0, P.segs[2][1], 0.2, 0.3)}} />}
      <Selo T={T} />
      <HookTag T={T} />
      {P.struck.map((s, i) => <Struck key={i} T={T} t={s.t} t1={s.t1} word={s.word} y={s.y} />)}
      <JesusCristo T={T} />
      {P.boxes.map((b, i) => <TypeBox key={i} T={T} b={b} />)}
      <Names T={T} />
      {P.big.map((b, i) => <Big key={i} T={T} b={b} />)}
      <Captions T={T} />
      {P.cards.map((c, i) => <ChapterCard key={i} T={T} c={c} />)}
      {fl > 0.01 && <AbsoluteFill style={{background: '#fff', opacity: fl * 0.7}} />}
      <TitleCard T={T} />
      <Outro T={T} />
      <AbsoluteFill style={{opacity: 0.07, mixBlendMode: 'overlay', backgroundImage: `url(${staticFile('images/grain.png')})`, backgroundSize: '420px', backgroundPosition: `${rand(Math.floor(f / 2)) * 400}px ${rand(Math.floor(f / 2) + 5) * 400}px`}} />
      {!muted && <Audio src={staticFile('audio/mix.wav')} />}
    </AbsoluteFill>
  );
};
