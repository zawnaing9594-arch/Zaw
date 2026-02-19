import { ContentItem, ContentType } from './types';

export const INITIAL_CONTENT: ContentItem[] = [
  {
    id: '1',
    title: 'Neon Nights',
    description: 'A cyberpunk thriller set in 2099.',
    posterUrl: 'https://picsum.photos/300/450?random=1',
    type: ContentType.MOVIE,
    vimeoId: '76979871', // Example Vimeo ID (The Mountain)
    isVip: false,
  },
  {
    id: '2',
    title: 'The Silent Sea',
    description: 'Deep ocean mysteries revealed. A team of divers discovers an ancient city.',
    posterUrl: 'https://picsum.photos/300/450?random=2',
    type: ContentType.SERIES,
    vimeoId: '76979871',
    isVip: true,
    vipPassword: '123',
    season: 1,
    episodes: [
      { id: 'e1', title: 'The Descent', vimeoId: '76979871', number: 1, season: 1 },
      { id: 'e2', title: 'Dark Waters', vimeoId: '76979871', number: 2, season: 1 },
      { id: 'e3', title: 'The Signal', vimeoId: '76979871', number: 3, season: 1 },
    ]
  },
  {
    id: '3',
    title: 'Urban Legends',
    description: 'Documentary about city myths and the truth behind them.',
    posterUrl: 'https://picsum.photos/300/450?random=3',
    type: ContentType.SERIES,
    vimeoId: '76979871',
    isVip: true,
    vipPassword: 'vip',
    season: 1,
    episodes: [
        { id: 'ul1', title: 'The Vanishing Bus', vimeoId: '76979871', number: 1, season: 1 }
    ]
  }
];

export const INITIAL_CONFIG = {
  siteName: 'SeriesPlus',
  logoUrl: '', // Empty means use text fallback
};