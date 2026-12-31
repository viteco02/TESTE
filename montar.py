#!/usr/bin/env python3
"""Monta o aplicativo (www) a partir do protótipo: tira o servidor simulado, os atalhos de teste e as imagens de demonstração."""
import re, shutil, os, sys
P = sys.argv[1] if len(sys.argv) > 1 else "/home/claude/proto"; W = os.path.join(os.path.dirname(os.path.abspath(__file__)), "www")
s = open(f"{P}/index.html").read()
def um(a, b):
    global s
    assert s.count(a) == 1, (a, s.count(a)); s = s.replace(a, b)
i = s.index("/* ===== MODO PROTÓTIPO: servidor simulado"); fim = 'sessao = null;\ndocument.addEventListener("DOMContentLoaded", () => iniciar());'
j = s.index(fim); s = s[:i] + 'document.addEventListener("DOMContentLoaded", () => iniciar());' + s[j + len(fim):]
um("let sessao = null;", "let sessao = lerSessao();"); um("<title>AgaBank — protótipo</title>", "<title>AgaBank</title>")
s, n = re.subn(r'\s*<details class="lg-demo">.*?</details>', "", s, flags=re.S); assert n == 1
s, n = re.subn(r'<script>\n// simulação do protótipo: no celular.*?</script>', '<script src="versao.js"></script>', s, flags=re.S); assert n == 1
um('<script type="module" src="games-demo.js"></script>\n', "")
for x in ("DEMO", "entrarDemo", "Simulação", "maria.souza','1234"): assert x not in s, x
fica = {"atualizacao", "versao.js", "manifest.webmanifest", "vendor", "fonts", "sons", "img"}
for f in os.listdir(W):
    if f not in fica: c = f"{W}/{f}"; shutil.rmtree(c) if os.path.isdir(c) else os.remove(c)
for d in ("vendor", "fonts", "sons", "img"): shutil.copytree(f"{P}/{d}", f"{W}/{d}", dirs_exist_ok=True)
usados = set(re.findall(r'src="([\w-]+\.js)"', s)) | {"cena3d.js"}
for f in usados - {"versao.js"}: shutil.copy(f"{P}/{f}", W)
open(f"{W}/index.html", "w").write(s)
print("montado:", len(usados), "scripts")
