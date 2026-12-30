// Quien ya tiene su DNIA completo entra por el panel. A quien le falta algo, la portada se lo pide
export const alPanel = g => !!(g?.j && g.k && !g.sitio)

// Lo mismo, al abrir la web. Va en línea y antes que la página, porque solo este navegador sabe quién eres: si no, se vería la portada un momento
// Con algo detrás de la dirección se queda: es la vuelta de X, y ahí se sella el DNIA
export const SALTA = `try{var g=location.pathname==='/'&&!location.hash&&!location.search&&JSON.parse(localStorage.lista||'null');if(g&&g.j&&g.k&&!g.sitio)location.replace('/panel')}catch(e){}`
