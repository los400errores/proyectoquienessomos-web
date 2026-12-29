// Reparte piezas (con su proporción en --r) en filas que cierran justo en el borde derecho,
// también la última, sin cambiar el orden. Elige los cortes para que cada fila quede lo más
// cerca posible del alto buscado (--alto del contenedor), castigando más las filas bajas.
export function filasParejas(g: HTMLElement, piezas: HTMLElement[]) {
  const r = piezas.map((e) => parseFloat(e.style.getPropertyValue('--r')) || 1);
  const ordenar = () => {
    const cs = getComputedStyle(g);
    const W = g.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    if (W <= 0) return;
    const gap = parseFloat(cs.columnGap) || 6;
    const sonda = document.createElement('div');
    sonda.style.cssText = 'position:absolute;visibility:hidden;height:var(--alto)';
    g.appendChild(sonda);
    const H = sonda.offsetHeight || 220;
    sonda.remove();
    const n = r.length, costo = Array(n + 1).fill(Infinity), corte = Array(n + 1).fill(0);
    costo[0] = 0;
    for (let j = 1; j <= n; j++) {
      let suma = 0;
      for (let i = j; i >= 1 && j - i < 7; i--) {
        suma += r[i - 1];
        const h = (W - gap * (j - i)) / suma;
        const c = costo[i - 1] + ((h - H) / H) ** 2 * (h < H ? 2 : 1) + (j - i === 0 && n > 1 ? 0.6 : 0);
        if (c < costo[j]) { costo[j] = c; corte[j] = i - 1; }
      }
    }
    const filas: [number, number][] = [];
    for (let j = n; j > 0; j = corte[j]) filas.unshift([corte[j], j]);
    for (const [i, j] of filas) {
      const suma = r.slice(i, j).reduce((a, b) => a + b, 0);
      const libre = `(100% - ${gap * (j - i - 1) + 0.5}px)`;
      for (let k = i; k < j; k++) piezas[k].style.width = `calc(${libre} * ${(r[k] / suma).toFixed(5)})`;
    }
    g.classList.add('justa');
  };
  ordenar();
  new ResizeObserver(ordenar).observe(g);
}
