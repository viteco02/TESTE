# Corte 10 — modelo azul da igreja (Adventistas Parque Vitória)
Pipeline: work/tr.py (transcrição Whisper turbo) → work/edl.py (trechos + texto corrigido) → work/prep.py (voz limpa com DeepFilterNet + cortes + tempo das palavras)
→ rastreio do rosto (face.json) → work/make_plan.py → src/plan.json → `python3 audio_corte.py` → `npx remotion render src/index.ts Corte10 out.mp4`.
Encerramento recriado em código (componente Outro em src/Corte.tsx): logo com círculo de 500 px (antes ~980 px).
Não versionados (pesados): public/video/graded.mp4, public/audio/mix.wav, work/outro.wav (som do encerramento, extraído do Corte 09).
