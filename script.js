(() => {
  const WA = "5586994840489";
  const waLink = (msg) => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
  const brl = (n) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

  // Liquid glass com refração só onde o navegador suporta filtro SVG no backdrop (Chrome, Edge, Android)
  const ua = navigator.userAgent;
  const chromium = /Chrome|Chromium|Edg/.test(ua) && !/Firefox|FxiOS|CriOS/.test(ua) && !/iPhone|iPad/.test(ua);
  if (chromium) document.documentElement.classList.add("lg");

  // Links de WhatsApp genéricos
  const generic = waLink("Oi, José! Vi o site e quero saber mais sobre os convites de formatura.");
  document.querySelectorAll("[data-wa]").forEach((a) => {
    a.href = generic;
    a.target = "_blank";
    a.rel = "noopener";
  });

  // Pacotes
  const PKG = {
    normal: {
      name: "Normal",
      desc: "O convite em arte digital, pronto para mandar no WhatsApp e postar nas redes.",
      list: ["Arte exclusiva com os dados de cada formando", "Formato vertical para celular e stories", "Arquivo em alta qualidade"],
      solo: 100,
      tiers: [95, 90, 85, 80],
    },
    interativo: {
      name: "Interativo",
      desc: "O convite com botões que funcionam: quem recebe toca e já chega onde precisa.",
      list: ["Tudo do Normal", "Botões clicáveis para localização, confirmação de presença e redes", "Convidado chega no local da festa com um toque"],
      solo: 130,
      tiers: [125, 120, 115, 110],
    },
    site: {
      name: "Site",
      desc: "O convite vira uma página na internet, com link próprio para mandar para todo mundo.",
      list: ["Tudo do Interativo", "Página com link exclusivo do formando", "Espaço para fotos, mensagem e detalhes do evento"],
      solo: 150,
      tiers: [140, 135, 130, 125],
    },
  };
  const STEPS = [5, 10, 15, 20];

  const tabs = [...document.querySelectorAll('[role="tab"]')];
  const pill = document.querySelector(".tab-pill");
  const panel = document.getElementById("painel");
  const pkgView = document.getElementById("pkgView");
  const persView = document.getElementById("persView");
  const qtd = document.getElementById("qtd");
  const out = document.getElementById("qtdOut");
  const ladder = document.getElementById("ladder");
  const $ = (id) => document.getElementById(id);
  let current = "normal";

  function priceFor(p, n) {
    let idx = -1;
    STEPS.forEach((s, i) => { if (n >= s) idx = i; });
    return { each: idx < 0 ? p.solo : p.tiers[idx], idx };
  }

  function buildLadder(p) {
    const vals = [p.solo, ...p.tiers];
    const max = Math.max(...vals);
    const labels = ["1 a 4", "5+", "10+", "15+", "20+"];
    const jump = [1, 5, 10, 15, 20];
    ladder.innerHTML = vals.map((v, i) => `
      <button class="rung" type="button" data-n="${jump[i]}" aria-label="${labels[i]} formandos, ${brl(v)} cada">
        <span class="bar" style="height:${30 + (v / max) * 60}%">${v}</span>
        <span>${labels[i]}</span>
      </button>`).join("");
    ladder.querySelectorAll(".rung").forEach((r) => r.addEventListener("click", () => {
      qtd.value = r.dataset.n;
      update();
    }));
  }

  function update() {
    const p = PKG[current];
    if (!p) return;
    const n = +qtd.value;
    const { each, idx } = priceFor(p, n);
    const total = each * n;
    out.textContent = n >= 40 ? "40+" : n;
    qtd.style.setProperty("--p", ((n - 1) / 39) * 100 + "%");
    $("rEach").textContent = brl(each);
    $("rTotal").textContent = brl(total);
    const save = (p.solo - each) * n;
    if (n < 5) {
      $("rSave").textContent = `Com ${5 - n} formando${5 - n > 1 ? "s" : ""} a mais, cada um paga ${brl(p.tiers[0])}.`;
    } else if (idx < 3) {
      const next = STEPS[idx + 1];
      $("rSave").textContent = `A turma economiza ${brl(save)}. Com ${next} formandos, cada um paga ${brl(p.tiers[idx + 1])}.`;
    } else {
      $("rSave").textContent = `A turma economiza ${brl(save)}. Esse é o menor preço por formando.`;
    }
    ladder.querySelectorAll(".rung").forEach((r, i) => r.classList.toggle("on", i === idx + 1));
    $("calcCta").href = waLink(
      `Oi, José! Quero o pacote ${p.name} de convite de formatura para ${n} formando${n > 1 ? "s" : ""} (${brl(each)} cada, total ${brl(total)}).`
    );
  }

  function movePill(btn) {
    pill.style.width = btn.offsetWidth + "px";
    pill.style.height = btn.offsetHeight + "px";
    pill.style.top = btn.offsetTop + "px";
    pill.style.transform = `translateX(${btn.offsetLeft - 6}px)`;
  }

  function select(btn, focus) {
    tabs.forEach((t) => {
      const on = t === btn;
      t.setAttribute("aria-selected", on);
      t.tabIndex = on ? 0 : -1;
    });
    if (focus) btn.focus();
    movePill(btn);
    panel.setAttribute("aria-labelledby", btn.id);
    current = btn.dataset.pkg;
    const isPers = current === "personalizado";
    pkgView.hidden = isPers;
    persView.hidden = !isPers;
    if (!isPers) {
      const p = PKG[current];
      $("pkgName").textContent = p.name;
      $("pkgDesc").textContent = p.desc;
      $("pkgList").innerHTML = p.list.map((l) => `<li>${l}</li>`).join("");
      $("pkgSolo").textContent = brl(p.solo);
      buildLadder(p);
      update();
    }
  }

  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(t));
    t.addEventListener("keydown", (e) => {
      const k = e.key;
      let j = null;
      if (k === "ArrowRight") j = (i + 1) % tabs.length;
      if (k === "ArrowLeft") j = (i - 1 + tabs.length) % tabs.length;
      if (k === "Home") j = 0;
      if (k === "End") j = tabs.length - 1;
      if (j !== null) { e.preventDefault(); select(tabs[j], true); }
    });
  });
  qtd.addEventListener("input", update);
  window.addEventListener("resize", () => movePill(tabs.find((t) => t.getAttribute("aria-selected") === "true")));
  select(tabs[0]);

  // Convite: inclina com o mouse e abre no toque
  const invite = document.getElementById("invite");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  invite.addEventListener("click", () => {
    invite.classList.toggle("open");
    invite.setAttribute("aria-label", invite.classList.contains("open") ? "Voltar" : "Ver quanto custa o convite por formando");
  });
  if (!reduce) {
    invite.addEventListener("pointermove", (e) => {
      const r = invite.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      invite.style.transform = `rotateY(${x * 18}deg) rotateX(${-y * 18}deg)`;
    });
    invite.addEventListener("pointerleave", () => (invite.style.transform = ""));

    // Formas do fundo reagem ao mouse
    const stage = document.querySelector(".stage");
    let tx = 0, ty = 0, cx = 0, cy = 0;
    window.addEventListener("pointermove", (e) => {
      tx = (e.clientX / innerWidth - 0.5) * 40;
      ty = (e.clientY / innerHeight - 0.5) * 40;
    });
    (function loop() {
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;
      stage.style.transform = `translate(${cx}px, ${cy + scrollY * -0.04}px)`;
      requestAnimationFrame(loop);
    })();
  }
})();
