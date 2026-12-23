export const CHAVE_TEMA = "rumo-vestibulares:tema";

/** Script que roda antes da página pintar, para não piscar o tema errado. Também guarda o convite de instalar do Android, que pode chegar antes do site carregar. */
export const SCRIPT_TEMA = `try{var t=localStorage.getItem("${CHAVE_TEMA}");if(t==="claro"||t==="escuro")document.documentElement.dataset.tema=t}catch(e){}window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.rumoInstalar=e});`;
