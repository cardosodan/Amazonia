/** Chuva de confete na tela (para quando você marca uma aprovação). Some sozinha. */
export function soltarConfete(quantidade = 110) {
  if (typeof document === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const cores = ["#1fc47c", "#257de0", "#f47230", "#f2a600", "#ee7fac", "#7442a8", "#ffffff"];
  const pedacos: HTMLElement[] = [];
  for (let i = 0; i < quantidade; i++) {
    const el = document.createElement("span");
    el.className = "confete";
    const largura = 6 + Math.random() * 6;
    el.style.left = `${Math.random() * 100}vw`;
    el.style.width = `${largura}px`;
    el.style.height = `${largura * (0.4 + Math.random() * 0.8)}px`;
    el.style.background = cores[i % cores.length];
    el.style.setProperty("--dx", `${(Math.random() - 0.5) * 260}px`);
    el.style.setProperty("--rot", `${(Math.random() - 0.5) * 1440}deg`);
    el.style.setProperty("--dur", `${2.2 + Math.random() * 1.6}s`);
    el.style.animationDelay = `${Math.random() * 0.5}s`;
    el.setAttribute("aria-hidden", "true");
    document.body.appendChild(el);
    pedacos.push(el);
  }
  window.setTimeout(() => pedacos.forEach((p) => p.remove()), 4600);
}
