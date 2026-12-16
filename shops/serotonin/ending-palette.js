/* AI-assisted adaptation: read the existing Serotonin CSS palette once per visit.
   Independent colour randomness never resets TASTE's pattern random generator. */
window.SerotoninEndingPalette = (() => {
  const names = ['pink', 'purple', 'blue'];
  function colours() {
    const css = getComputedStyle(document.documentElement), read = name => css.getPropertyValue(name).trim();
    return { yellow: read('--yellow'), pink: read('--pink'), green: read('--lime'), blue: read('--blue'), purple: read('--purple'), cream: read('--cream'), ink: read('--ink') };
  }
  function treatment(name, c = colours()) {
    return { name, base: c[name], inks: Array(5).fill('#ffffff'), reverse: c[name] };
  }
  function choose(seed) {
    const requested = new URLSearchParams(location.search).get('palette');
    if (names.includes(requested)) return requested;
    let previous; try { previous = sessionStorage.getItem('serotonin-ending-palette'); } catch {}
    const options = names.filter(n => n !== previous), rnd = makeSerotoninRandom(seed ^ 0x71dba4);
    const name = options[Math.floor(rnd() * options.length)];
    try { sessionStorage.setItem('serotonin-ending-palette', name); } catch {}
    return name;
  }
  return { names, colours, treatment, choose };
})();
