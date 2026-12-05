# Corte 10 (Apocalipse): guerra/crise frias → luz em "Jesus Cristo"; Ap 1:1; os nomes de Jesus (cada um um toque de sino);
# "por que ter medo?" respira; Lucas 21:28 sobe; título "levante a cabeça" em dó maior; encerramento da igreja.
import json, subprocess, sys, numpy as np, soundfile as sf, soxr
sys.path.insert(0, '.'); import synth_lib as S
SR = 48000
P = json.load(open('src/plan.json')); D = P['dur']; TI = P['title']; TOT = D + TI + P['outro']; N = int(TOT * SR)
W = P['words']; SG = P['segs']
def at(word, after=0.0):
    for w in W:
        if w['t'] >= after and w['w'].strip('.,?!:“”').lower() == word.lower(): return w['t']
    raise Exception(word)
cache = {}
def sfx(id_, seed=1):
    k = (id_, seed)
    if k not in cache:
        out = f"work/sfx/{id_.replace('/', '_')}_{seed}.wav"
        subprocess.run(['earshot', 'sfx', 'render', id_, '-o', out, '--seed', str(seed)], check=True, capture_output=True)
        x, sr = sf.read(out); x = x if x.ndim == 2 else np.stack([x, x], 1)
        if sr != SR: x = soxr.resample(x, sr, SR)
        cache[k] = x
    return cache[k]
fx = np.zeros((N, 2)); mus = np.zeros((N, 2))
def put(buf, x, t, g=1.0, peak=False):
    x = np.asarray(x); x = x if x.ndim == 2 else np.stack([x, x], 1)
    if peak: t -= np.argmax(np.abs(x).sum(1)) / SR
    a = int(max(0, t) * SR); b = min(N, a + len(x))
    if b > a: buf[a:b] += x[:b - a] * g
def padc(ch, t0, d, g, bright=1100, atk=0.8, rel=1.0, oct_=0):
    put(mus, S.pad([S.nf(n + oct_) for n in S.CH[ch]], d, g, bright, atk, rel), t0)
def pl(n, t, g=0.1, d=1.2): put(mus, S.reverb(S.pluck(S.nf(n), d, 1.0), 0.35, 1.8), t, g)
def silence(t0, t1):
    a, b = int(t0 * SR), int(t1 * SR); f = int(0.08 * SR); env = np.ones(N); env[a:b] = 0
    env[max(0, a - f):a] = np.linspace(1, 0, min(f, a)); env[b:b + f] = np.linspace(0, 1, min(f, N - b)); mus[:] *= env[:, None]

# ── GANCHO: "não começa falando de guerra… de crise" — frio, pulso grave
h1 = SG[2][0]
padc('Am', 0, h1 + 0.4, 0.12, 500, 0.3, 0.6); put(mus, S.sub(S.nf(33), h1, 0.35), 0)
for t in np.arange(0.05, h1 - 0.2, 60 / 80): put(fx, S.lp(S.kick(1.0), 160), t, 0.35)
for s in P['struck']:
    put(fx, sfx('whoosh_big/thump', 2), s['t'], 0.5, True); put(fx, sfx('swish/blade', 3), s['t'] + 0.45, 0.45); put(fx, sfx('pro_impact/short', 2), s['t'] + 0.5, 0.35, True)
put(fx, sfx('riser/snatch'), P['jesus'] - 0.9, 0.4)
# ── "…de Jesus Cristo": luz
J = P['jesus']; silence(J - 0.55, J - 0.02)
put(fx, sfx('pro_logo_sting/swell_sting'), J, 0.5, True); put(fx, sfx('pro_shimmer/m1'), J + 0.05, 0.4); put(fx, sfx('pro_sub_drop/soft'), J, 0.4, True)
padc('C', J, SG[4][1] - J + 0.6, 0.17, 2200, 0.15, 0.8); padc('C', J, SG[4][1] - J + 0.6, 0.07, 2000, 0.15, 0.8, 12)
for i, n in enumerate([72, 76, 79, 84]): pl(n, J + 0.1 + i * 0.32, 0.08)
b0 = P['boxes'][0]; put(fx, sfx('whoosh_fast/sleeve', 2), b0['t0'] - 0.1, 0.3); put(fx, sfx('pro_typing_run/soft', 2), b0['t0'] + 0.35, 0.18)
# ── "vem de Jesus… nos conduz a Jesus": caminhada suave em F → C
t_ = SG[5][0]; padc('F', t_, SG[7][0] - t_ + 0.3, 0.12, 1500, 0.4, 0.5); put(mus, S.sub(S.nf(29), SG[7][0] - t_, 0.3), t_)
for t in np.arange(t_, SG[7][0] - 0.2, 60 / 92): put(mus, S.hat(0.6), t + 30 / 92, 0.05)
# ── cartão "os nomes de Jesus"
c = P['cards'][0]['t']; put(fx, sfx('whoosh_big/thump'), c, 0.55, True); put(fx, sfx('pro_shimmer/m2'), c + 0.1, 0.35); put(fx, sfx('whoosh_fast/tight', 3), c + 1.65, 0.3)
padc('Am', c, 1.9, 0.1, 900, 0.2, 0.3)
# ── a lista: groove que cresce; cada nome um sino
L = P['list']; a, b = SG[8][0], L['t1']
seq = ['C', 'G', 'Am', 'F']; step = 60 / 96 * 8
for i, t in enumerate(np.arange(a, b, step)):
    d = min(step, b - t); padc(seq[i % 4], t, d + 0.3, 0.1, 1500, 0.3, 0.4); put(mus, S.sub(S.nf(S.ROOT[seq[i % 4]] + 12), d, 0.25), t)
for k, t in enumerate(np.arange(a, b, 60 / 96)):
    put(mus, S.kick(1.0), t, 0.16 + 0.002 * k)
    if k % 2: put(mus, S.hat(0.8), t, 0.06)
for j, it in enumerate(L['items']):
    put(fx, sfx('swipe/glide', j + 2), it['t'] - 0.12, 0.3); put(fx, sfx('mallet/celesta', j + 1), it['t'], 0.35); put(fx, sfx('pro_impact/short', j + 4), it['t'] + 0.02, 0.25, True)
pp = at('principal'); put(fx, sfx('cut_hit/punch', 2), pp - 0.2, 0.6, True); put(fx, sfx('whoosh_big/thump', 4), pp - 0.2, 0.4, True)
# ── "por que temer? por que ter medo?" — respira
m0 = SG[20][0]; silence(m0 - 0.1, SG[21][1]); padc('Am', m0, SG[21][1] - m0 + 0.5, 0.08, 600, 0.3, 0.5)
put(fx, sfx('reverse_swell/dark'), at('medo') - 0.05, 0.35, True); put(fx, sfx('pro_sub_drop/low'), at('medo'), 0.45, True)
# ── Lucas 21:28: sobe até "redenção está muito perto"
l0 = SG[22][0]; padc('F', l0, SG[23][0] - l0, 0.1, 1200, 0.5, 0.2); padc('G', SG[23][0], SG[24][0] - SG[23][0], 0.11, 1600, 0.2, 0.2); padc('C', SG[24][0], D - SG[24][0] + 0.6, 0.15, 2200, 0.1, 0.6)
put(mus, S.riser(SG[24][0] - SG[23][0], 250, 5000, 0.22, tonal=False), SG[23][0])
for k, t in enumerate(np.arange(SG[23][0], D, 60 / 104)): put(mus, S.kick(1.0), t, 0.12 + 0.012 * min(k, 10))
b1 = P['boxes'][1]; put(fx, sfx('whoosh_fast/sleeve', 4), b1['t0'] - 0.1, 0.3); put(fx, sfx('pro_typing_run/soft', 4), b1['t0'] + 0.35, 0.18)
# ── título: levante a cabeça (dó maior, luz)
put(fx, sfx('whoosh_big/swell'), D, 0.5, True); put(fx, sfx('cut_hit/punch'), D + 0.25, 0.5, True); put(fx, sfx('pro_shimmer/m3'), D + 0.4, 0.4)
padc('C', D - 0.1, TI + 0.3, 0.2, 2400, 0.2, 0.5); padc('C', D - 0.1, TI + 0.3, 0.09, 2200, 0.2, 0.5, 12); put(mus, S.sub(S.nf(36), TI, 0.4), D)
for i, n in enumerate([72, 76, 79, 84, 88]): pl(n, D + 0.3 + i * 0.28, 0.08)
# ── cortes de câmera
for i, sh in enumerate(P['shots']):
    t = sh['t']
    if t < SG[3][0] or t > D - 0.5 or abs(t - c) < 0.4 or abs(t - c - 1.83) < 0.3: continue
    put(fx, sfx(['whoosh_fast/tight', 'swish/flick', 'whoosh_fast/sleeve', 'swipe/glide'][i % 4], i + 1), t - 0.1, 0.13)
# ── mix
voz, sr = sf.read('../work/voz_cut.wav'); voz = voz if voz.ndim == 2 else np.stack([voz, voz], 1)
vz = np.zeros((N, 2)); vz[:len(voz)] = voz[:N]
env = np.abs(vz).max(1); env = np.convolve(env, np.ones(int(0.25 * SR)) / int(0.25 * SR), 'same'); duck = 1 - 0.55 * np.clip(env / 0.08, 0, 1)
mus = np.tanh(mus * 1.2) * duck[:, None] * 0.9
oo = np.zeros((N, 2)); o_, osr = sf.read('../work/outro.wav'); o_ = o_ if o_.ndim == 2 else np.stack([o_, o_], 1); a = int((D + TI) * SR); oo[a:a + len(o_)] = o_[:N - a]
fd = np.ones(N); e0 = int((D + TI - 0.3) * SR); fd[e0:] = np.linspace(1, 0, N - e0) ** 2
mix = vz * 1.0 + mus * 0.55 * fd[:, None] + fx * 0.8 * fd[:, None] + oo
sf.write('work/pre.wav', mix, SR)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'work/pre.wav', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', 'public/audio/mix.wav'], check=True)
print('dur', round(TOT, 2))
