export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ');
}

export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${minutes}:${rest.toString().padStart(2, '0')}`;
}

export function categoryLabel(id: string): string {
  switch (id) {
    case 'xr':
      return 'XR / VR';
    case 'simulation':
      return 'Simulation';
    case 'game':
      return 'Game';
    case '2d':
      return '2D';
    case 'showreel':
      return 'Showreel';
    case 'interactive':
      return 'Interactive';
    default:
      return id;
  }
}

export function vimeoEmbed(vimeoId: string, hash: string, autoplay: boolean): string {
  const query = new URLSearchParams({
    title: '0',
    byline: '0',
    portrait: '0',
    autopause: '0',
    playsinline: '1',
    transparent: '0',
    background: '0',
    autoplay: autoplay ? '1' : '0',
  });
  if (hash) query.set('h', hash);
  return `https://player.vimeo.com/video/${vimeoId}?${query.toString()}`;
}

export function youtubeEmbed(youtubeId: string, autoplay: boolean): string {
  const query = new URLSearchParams({
    rel: '0',
    modestbranding: '1',
    playsinline: '1',
    autoplay: autoplay ? '1' : '0',
  });
  return `https://www.youtube.com/embed/${youtubeId}?${query.toString()}`;
}

export function vimeoWatch(vimeoId: string, hash: string): string {
  return hash ? `https://vimeo.com/${vimeoId}/${hash}` : `https://vimeo.com/${vimeoId}`;
}

export const externalLink = {
  target: '_blank',
  rel: 'noreferrer',
} as const;
