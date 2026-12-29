/** Device installation and the sandboxed game must use the same release. */
export function gameCatalogue(game: string) {
  if (process.env.NODE_ENV === 'development' && ['localhost', '127.0.0.1'].includes(location.hostname)) {
    const local = process.env.NEXT_PUBLIC_LOCAL_GAMES?.split(',').map(id => id.trim());
    if (local?.includes(game) || new URLSearchParams(location.search).get('localPreview') === game) {
      return 'http://127.0.0.1:4405/catalogue.json';
    }
  }
  return process.env.NEXT_PUBLIC_GAME_CATALOGUE_URL || 'https://pai45.github.io/statoz-next-games-web/game-library/catalogue.json';
}
