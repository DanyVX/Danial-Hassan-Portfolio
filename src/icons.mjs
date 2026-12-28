const paths = {
  print:'<path d="M6 8V3h12v5M6 18H2V8h20v10h-4M6 14h12v7H6zM17 11h1"/>',
  find:'<circle cx="10.4" cy="10.4" r="6.9"/><path d="m15.3 15.3 5.4 5.4"/>',
  arrow: '<path d="M5 19 19 5M5 5h14v14"/>',
  down: '<path d="M12 3v17m-7-7 7 7 7-7"/>',
  right: '<path d="M3 12h17m-7-7 7 7-7 7"/>',
  plus: '<path d="M12 3v18M3 12h18"/>',
  up: '<path d="M12 21V3M5 10l7-7 7 7"/>',
  close: '<path d="m5 5 14 14M5 19 19 5"/>',
  pause:'<path d="M8 5v14M16 5v14" stroke-width="3.2" />',
  play:'<path d="M6 3.5v17L20 12Z" fill="currentColor" stroke="none"/>',
  step:'<path d="M4 5v14L15.5 12Z" fill="currentColor" stroke="none"/><path d="M19 5v14" stroke-width="2.4"/>',
  reset:'<path d="M4 10a8 8 0 1 1 1.7 7.3M4 3.6V10h6.4"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  mail:'<rect x="2" y="4.5" width="20" height="15" rx="2.4"/><path d="m2.5 6 9.5 7 9.5-7"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2"/>',
  linkedin:'<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M4.3 2H19.7A2.3 2.3 0 0 1 22 4.3v15.4a2.3 2.3 0 0 1-2.3 2.3H4.3A2.3 2.3 0 0 1 2 19.7V4.3A2.3 2.3 0 0 1 4.3 2ZM5.1 9.4h3v9.4h-3zM6.6 4.75a1.73 1.73 0 1 0 0 3.46 1.73 1.73 0 0 0 0-3.46Zm3.5 4.65h2.86v1.29h.04c.4-.76 1.36-1.56 2.8-1.56 3 0 3.53 1.98 3.53 4.55v5.12h-2.96v-4.55c0-1.09-.02-2.5-1.52-2.5-1.53 0-1.77 1.19-1.77 2.43v4.62H10.1Z"/>',
  github:'<path fill="currentColor" stroke="none" d="M12 .7a11.57 11.57 0 0 0-3.66 22.55c.58.11.8-.24.8-.56v-2.23c-3.24.71-3.92-1.37-3.92-1.37-.53-1.35-1.3-1.71-1.3-1.71-1.07-.72.08-.71.08-.71 1.18.08 1.8 1.21 1.8 1.21 1.03 1.79 2.71 1.27 3.38.98.1-.75.4-1.27.74-1.56-2.61-.3-5.36-1.31-5.36-5.79 0-1.28.46-2.33 1.2-3.14-.12-.3-.52-1.5.12-3.11 0 0 .98-.32 3.2 1.19a11.24 11.24 0 0 1 5.84 0c2.23-1.51 3.2-1.19 3.2-1.19.64 1.61.24 2.81.12 3.11.74.81 1.2 1.86 1.2 3.14 0 4.49-2.76 5.48-5.38 5.77.42.36.8 1.08.8 2.18v3.23c0 .32.2.68.8.56A11.57 11.57 0 0 0 12 .7Z"/>',
  map:'<path d="M2 5.7 8.5 3 15.5 6 22 3.3v15l-6.5 2.7-7-3L2 20.7zM8.5 3v15m7-12v15"/>',
  list:'<path d="M7 5h15M7 12h15M7 19h15M2 5h2M2 12h2M2 19h2"/>',
  warp:'<circle cx="12" cy="12" r="9.6"/><ellipse cx="12" cy="12" rx="4.5" ry="9.6"/><path d="M2.4 12h19.2M4 6.7q8 3.8 16 0M4 17.3q8-3.8 16 0"/>',
  iris:'<path d="M1.5 12Q12-4 22.5 12 12 28 1.5 12Z"/><circle cx="12" cy="12" r="3"/>',
  download:'<path d="M12 2v14m-6-6 6 6 6-6M3 16v5h18v-5"/>',
  cursor:'<path d="M4 3l6.7 18 2.7-7.6L21 10Z"/>',
}
export function icon(name, size = 20) {
  if (!paths[name]) throw new Error(`Unknown icon ${name}`)
  return `<svg class="ic ic-${name}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.72" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths[name]}</svg>`
}
// The crossbar and the clipped D share the same forward cut.
export const mark = `<svg class="mark" aria-hidden="true" viewBox="0 0 77 40" fill="currentColor">
  <path fill-rule="evenodd" d="M10 1H26C40 1 45 9 42 20.7 39 32.6 30.7 39 17.7 39H0L7.1 12H17.3L12.7 30H19C25.8 30 30.2 27.1 31.9 20.6 33.8 13.6 31 10 24.4 10H7.7Z"/>
  <path d="M47 1H57.2L53.3 15H63L66.8 1H77L66.9 39H56.6L60.5 24.3H50.8L47 39H36.8Z"/>
  <path class="nick" fill="#2345ed" d="M7.2 1H14L11.6 10H4.8Z"/>
</svg>`
