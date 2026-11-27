export function icon(name, className = '') {
  const paths = {
    spark: '<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/>',
    arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    upRight: '<path d="M6 18 18 6M6 6h12v12"/>',
    code: '<path d="m8 6-6 6 6 6m8-12 6 6-6 6m-2-14-4 16"/>',
    bolt: '<path d="m13 2-9 12h7l-1 8 10-13h-7z"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    github: '<path d="M9 19c-4 1-4-2-6-2m12 5v-4c0-1 .2-2-1-3 4-.5 6-2 6-6 0-1-.5-2-1-3 0-1 0-2-.5-3-2 0-3 1-3 1a13 13 0 0 0-7 0S7 3 5 3c-.5 1-.5 2-.5 3C4 7 3.5 8 3.5 9c0 4 2 5.5 6 6-1 1-1 2-1 3v4"/>',
    copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 8V3H3v13h5"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    moon: '<path d="M20 14A9 9 0 0 1 10 3a9 9 0 1 0 10 11Z"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    note: '<path d="M14 2H5v20h14V7zM14 2v6h5M8 12h8M8 16h6"/>',
    heart: '<path d="M20 5c-3-3-6-1-8 1-2-2-5-4-8-1-4 4 1 9 8 15 7-6 12-11 8-15Z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
    trash: '<path d="M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
    play: '<path d="m9 5 11 7-11 7z"/>',
  };
  return `<svg class="icon ${className}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.spark}</svg>`;
}
export function magicCircle() {
  return `<svg class="magic-circle" viewBox="0 0 600 600" aria-hidden="true"><g fill="none" stroke="currentColor"><circle cx="300" cy="300" r="268" stroke-width="1"/><circle cx="300" cy="300" r="255" stroke-dasharray="2 12" stroke-width="5"/><circle cx="300" cy="300" r="235"/><circle cx="300" cy="300" r="174"/><path d="m300 64 205 354H95zm0 472L95 182h410Z"/><path d="M64 300h472M300 64v472" stroke-dasharray="3 10"/><circle cx="300" cy="64" r="7"/><circle cx="300" cy="536" r="7"/><circle cx="64" cy="300" r="7"/><circle cx="536" cy="300" r="7"/></g></svg>`;
}
