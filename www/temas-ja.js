/* Temas do Ministério Jovem (Divisão Sul-Americana), usados no Jogo da memória.
   Para trocar a carta pelo logo oficial: salvar a imagem em img/ja/ e preencher "logo" (ex.: logo: "img/ja/2022.png"). */
window.TEMAS_JA = {
  2010: { t: "Geração Esperança", ic: "sparkle", c: "#D9622B" },
  2011: { t: "Amigos da Esperança", ic: "handshake", c: "#2E7D5B" },
  2012: { t: "A Grande Esperança", ic: "book-open-text", c: "#1F5C94" },
  2013: { t: "Gente como Jesus", ic: "users-three", c: "#8A3FA0" },
  2014: { t: "A Única Esperança", ic: "star", c: "#B4341F" },
  2015: { t: "Eu sou a mensagem", ic: "megaphone", c: "#0F7F8C" },
  2016: { t: "+ que paixão", ic: "heart", c: "#C2255C" },
  2017: { t: "Eu creio", ic: "hands-praying", c: "#4B4FB8" },
  2018: { t: "Fé & Ação", ic: "lightning", c: "#A86400" },
  2019: { t: "Somos Tuas Mãos", ic: "hand-coins", c: "#3B7A2A" },
  2020: { t: "Tudo por Ele", ic: "crown", c: "#7A3B34" },
  2021: { t: "Chegou a hora", ic: "bell", c: "#22577A" },
  2022: { t: "Eu vou", ano: "2022/23", ic: "map-pin", c: "#D0442C" },
  2024: { t: "Maranata", ic: "fire", c: "#5B2A86" },
  2025: { t: "MRNT: juntos em movimento", ic: "arrows-clockwise", c: "#1B7F6B" },
  2026: { t: "Meu lugar no mundo", ic: "house-line", c: "#2B6CB0" },
  2027: { t: "Reconectados", ic: "", c: "#4A3024", logo: "img/reconectados.png" }
};
window.nomeTema = k => TEMAS_JA[k] ? `${TEMAS_JA[k].t} (${TEMAS_JA[k].ano || k})` : k;
window.cartaTema = k => { const m = TEMAS_JA[k]; if (!m) return `<span>${k}</span>`;
  const fig = m.logo ? `<img class="tj-logo" src="${m.logo}" alt="">` : `<i>${window.icone ? icone(m.ic) : ""}</i><b class="${m.t.length > 22 ? "p" : ""}"><span class="tt">${m.t.replace("+", '<em>+</em>')}</span></b>`;
  return `<span class="tj" style="--c:${m.c}">${fig}<small>${m.ano || k}</small></span>`; };
