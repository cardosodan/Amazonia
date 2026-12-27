/** Dentro de uma janela aberta, o Tab dá a volta nela em vez de ir para a página que está atrás. */
export function prenderFoco(e: { key: string; shiftKey: boolean; preventDefault(): void }, janela: HTMLElement | null) {
  if (e.key !== "Tab" || !janela) return;
  const itens = [...janela.querySelectorAll<HTMLElement>("a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex='0']")].filter((x) => x.getClientRects().length > 0);
  if (!itens.length) return e.preventDefault();
  const onde = itens.indexOf(document.activeElement as HTMLElement);
  if (e.shiftKey ? onde <= 0 : onde === -1 || onde === itens.length - 1) {
    e.preventDefault();
    itens[e.shiftKey ? itens.length - 1 : 0].focus();
  }
}
