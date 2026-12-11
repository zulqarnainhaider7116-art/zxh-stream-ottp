export type MediaType = 'movie' | 'series' | 'live' | 'sports';

export interface EpisodeItem {
  id: string;
  season: number;
  episode: number;
  title: string;
  durationMinutes: number;
  synopsis: string;
  streamUrl: string;
}

export interface MediaItem {
  id: string;
  type: MediaType;
  title: string;
  subtitle: string;
  synopsis: string;
  year: number;
  rating: string;
  imdbScore: string;
  durationMinutes: number;
  genres: string[];
  poster: string;
  backdrop: string;
  accentGradient: string;
  cast: string[];
  director: string;
  streamUrl: string;
  fallbackMp4Url: string;
  isFeatured?: boolean;
  isTrending?: boolean;
  seasons?: number;
  episodes?: EpisodeItem[];
}

export interface LiveChannel {
  id: string;
  number: string;
  name: string;
  category: 'News' | 'Cinema' | 'Documentary' | 'Sports' | 'Music';
  currentProgram: string;
  nextProgram: string;
  viewers: string;
  thumbnail: string;
  accentGradient: string;
  streamUrl: string;
  fallbackMp4Url: string;
  isLive: true;
}

export interface SportsTeam {
  name: string;
  short: string;
  score: string;
  color: string;
}

export interface SportsMatch {
  id: string;
  league: string;
  category: 'Cricket' | 'Football' | 'Motorsport' | 'Basketball';
  status: 'LIVE' | 'UPCOMING' | 'FINAL';
  clock: string;
  venue: string;
  homeTeam: SportsTeam;
  awayTeam: SportsTeam;
  streamUrl: string;
}

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  album: string;
  genre: string;
  duration: number;
  cover: string;
  accentGradient: string;
  audioUrl: string;
  bpm: number;
  frequencies: number[];
}

export const GENERATED_IMAGES = {
  heroLastHorizon: '/src/assets/images/hero_last_horizon_1796966402710.jpg',
  posterNebulaOdyssey: '/src/assets/images/poster_nebula_odyssey_1796966402161.jpg',
  posterCrimsonHarbor: '/src/assets/images/poster_crimson_harbor_1796966402502.jpg',
  posterAlpineApex: '/src/assets/images/poster_alpine_apex_1796966400956.jpg',
  stillArchitectNexus: '/src/assets/images/still_architect_nexus_1796966402030.jpg',
  albumMidnightEchoes: '/src/assets/images/album_midnight_echoes_1796966403246.jpg',
};

const MUX_TEST_HLS = 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8';
const TEARS_OF_STEEL_MP4 =
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4';
const SINTEL_MP4 =
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4';
const BIG_BUCK_BUNNY_MP4 =
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

export const MOVIES_CATALOG: MediaItem[] = [
  {
    id: 'the-last-horizon',
    type: 'movie',
    title: 'The Last Horizon',
    subtitle: 'Beyond the seventh ring, every signal becomes memory.',
    synopsis:
      'Two deep-range orbital cartographers land on a tidal-locked moon to recover a dormant relay array before an approaching solar storm severs Earth from the outer colonies.',
    year: 2026,
    rating: 'PG-13',
    imdbScore: '8.9',
    durationMinutes: 138,
    genres: ['Sci-Fi', 'Adventure', 'IMAX'],
    poster: GENERATED_IMAGES.posterNebulaOdyssey,
    backdrop: GENERATED_IMAGES.heroLastHorizon,
    accentGradient: 'from-slate-900 via-amber-950 to-blue-950',
    cast: ['Elena Vance', 'Marcus Thorne', 'Sora Takahashi'],
    director: 'Julian Mercer',
    streamUrl: MUX_TEST_HLS,
    fallbackMp4Url: TEARS_OF_STEEL_MP4,
    isFeatured: true,
    isTrending: true,
  },
  {
    id: 'crimson-harbor',
    type: 'movie',
    title: 'Crimson Harbor',
    subtitle: 'Fog rolls in at midnight. Truth surfaces at dawn.',
    synopsis:
      'A maritime insurance investigator uncovers a decades-old smuggling syndicate after a ghost freighter drifts silently into a quiet North Atlantic fishing port.',
    year: 2026,
    rating: 'R',
    imdbScore: '8.6',
    durationMinutes: 114,
    genres: ['Thriller', 'Mystery', 'Neo-Noir'],
    poster: GENERATED_IMAGES.posterCrimsonHarbor,
    backdrop: GENERATED_IMAGES.posterCrimsonHarbor,
    accentGradient: 'from-slate-900 via-sky-950 to-amber-900',
    cast: ['Liam Gallagher', 'Claire Moreau', 'Devon Reed'],
    director: 'Hannah Lindqvist',
    streamUrl: MUX_TEST_HLS,
    fallbackMp4Url: SINTEL_MP4,
    isFeatured: true,
    isTrending: true,
  },
  {
    id: 'alpine-apex',
    type: 'movie',
    title: 'Alpine Apex',
    subtitle: 'Eight thousand meters up, gravity is the only judge.',
    synopsis:
      'Chronicling an unsupported winter ascent up the unclimbed north buttress of Karakoram Peak, where a sudden barometer drop turns triumph into survival.',
    year: 2025,
    rating: 'PG-13',
    imdbScore: '8.4',
    durationMinutes: 124,
    genres: ['Action', 'Documentary', 'Adventure'],
    poster: GENERATED_IMAGES.posterAlpineApex,
    backdrop: GENERATED_IMAGES.posterAlpineApex,
    accentGradient: 'from-sky-900 via-slate-800 to-orange-900',
    cast: ['Henrik Solberg', 'Nadia Karim', 'Tomas Novak'],
    director: 'Mateo Alvarez',
    streamUrl: MUX_TEST_HLS,
    fallbackMp4Url: BIG_BUCK_BUNNY_MP4,
    isFeatured: true,
    isTrending: true,
  },
  {
    id: 'solaris-atelier',
    type: 'movie',
    title: 'The Glass Meridian',
    subtitle: 'Every blueprint hides a fracture.',
    synopsis:
      'Inside a sun-drenched Zurich research pavilion, two acoustic engineers discover an architectural resonance anomaly capable of reshaping global transit networks.',
    year: 2026,
    rating: 'PG-13',
    imdbScore: '8.5',
    durationMinutes: 119,
    genres: ['Drama', 'Sci-Fi', 'Thriller'],
    poster: GENERATED_IMAGES.stillArchitectNexus,
    backdrop: GENERATED_IMAGES.stillArchitectNexus,
    accentGradient: 'from-stone-800 via-slate-800 to-blue-900',
    cast: ['Camille Laurent', 'Freya Lind', 'Victor Cho'],
    director: 'Oskar Bergman',
    streamUrl: MUX_TEST_HLS,
    fallbackMp4Url: TEARS_OF_STEEL_MP4,
    isFeatured: true,
    isTrending: true,
  },
  {
    id: 'velvet-velocity',
    type: 'movie',
    title: 'Apex Telemetry',
    subtitle: 'One hundredth of a second separates legacy from dust.',
    synopsis:
      'An underdog European endurance racing team bets their final season on an experimental kinetic recovery chassis at the 24-hour coastal circuit.',
    year: 2025,
    rating: 'PG',
    imdbScore: '8.2',
    durationMinutes: 131,
    genres: ['Sport', 'Drama', 'Action'],
    poster: '',
    backdrop: GENERATED_IMAGES.stillArchitectNexus,
    accentGradient: 'from-blue-700 via-indigo-800 to-slate-900',
    cast: ['Lucas Rossi', 'Maya Lin', 'Arthur Pendelton'],
    director: 'Sofia Moretti',
    streamUrl: MUX_TEST_HLS,
    fallbackMp4Url: SINTEL_MP4,
    isTrending: true,
  },
  {
    id: 'quiet-observatory',
    type: 'movie',
    title: 'Atacama Silence',
    subtitle: 'Listening to the oldest light in the universe.',
    synopsis:
      'Set high in the Chilean desert, a radio astronomer decodes a repeating narrow-band pulse that forces her to choose between scientific protocol and public disclosure.',
    year: 2026,
    rating: 'PG',
    imdbScore: '8.7',
    durationMinutes: 126,
    genres: ['Sci-Fi', 'Drama'],
    poster: '',
    backdrop: GENERATED_IMAGES.heroLastHorizon,
    accentGradient: 'from-indigo-900 via-blue-800 to-amber-700',
    cast: ['Isabela Vega', 'Jonas Becker', 'Priya Nair'],
    director: 'Rafael Mendoza',
    streamUrl: MUX_TEST_HLS,
    fallbackMp4Url: TEARS_OF_STEEL_MP4,
    isTrending: false,
  },
];

export const SERIES_CATALOG: MediaItem[] = [
  {
    id: 'meridian-protocol',
    type: 'series',
    title: 'Meridian Protocol',
    subtitle: 'Season 2 · Eight episodes of geopolitical intrigue.',
    synopsis:
      'When subsea fiber cables mysteriously go dark across the Pacific rim, a joint coastal response unit races to track an autonomous vessel operating off every radar.',
    year: 2026,
    rating: 'TV-14',
    imdbScore: '8.8',
    durationMinutes: 52,
    seasons: 2,
    genres: ['Thriller', 'Drama', 'Tech'],
    poster: GENERATED_IMAGES.stillArchitectNexus,
    backdrop: GENERATED_IMAGES.stillArchitectNexus,
    accentGradient: 'from-slate-800 via-blue-900 to-indigo-950',
    cast: ['Sienna Park', 'Daniel Cross', 'Amina Diallo'],
    director: 'Claire Vance',
    streamUrl: MUX_TEST_HLS,
    fallbackMp4Url: TEARS_OF_STEEL_MP4,
    isTrending: true,
    episodes: [
      {
        id: 'mp-s1e1',
        season: 1,
        episode: 1,
        title: 'Cold Cable',
        durationMinutes: 54,
        synopsis: 'A routine bathymetric sweep uncovers severed trunk lines 400 miles off Kyoto.',
        streamUrl: MUX_TEST_HLS,
      },
      {
        id: 'mp-s1e2',
        season: 1,
        episode: 2,
        title: 'White Wake',
        durationMinutes: 49,
        synopsis: 'Satellite telemetry reveals an unregistered trimaran shadowing shipping lanes.',
        streamUrl: MUX_TEST_HLS,
      },
      {
        id: 'mp-s1e3',
        season: 1,
        episode: 3,
        title: 'Relay Zero',
        durationMinutes: 52,
        synopsis: 'The response unit intercepts an encrypted acoustic burst beneath the trench.',
        streamUrl: MUX_TEST_HLS,
      },
    ],
  },
  {
    id: 'orbital-station-nine',
    type: 'series',
    title: 'Orbital Nine',
    subtitle: 'Season 1 · Humanity’s first civilian research ring.',
    synopsis:
      'Life aboard a rotating low-orbit laboratory where botanists, structural engineers, and medical crews navigate supply delays and quiet breakthroughs.',
    year: 2026,
    rating: 'TV-PG',
    imdbScore: '8.5',
    durationMinutes: 48,
    seasons: 1,
    genres: ['Sci-Fi', 'Drama'],
    poster: GENERATED_IMAGES.posterNebulaOdyssey,
    backdrop: GENERATED_IMAGES.heroLastHorizon,
    accentGradient: 'from-blue-900 via-slate-900 to-amber-800',
    cast: ['Tariq Mansour', 'Linnea Berg', 'Evan Sato'],
    director: 'Noah Sterling',
    streamUrl: MUX_TEST_HLS,
    fallbackMp4Url: SINTEL_MP4,
    isTrending: true,
    episodes: [
      {
        id: 'on-s1e1',
        season: 1,
        episode: 1,
        title: 'Spin-Up',
        durationMinutes: 50,
        synopsis: 'Crew Three docks with the newly pressurized agricultural ring.',
        streamUrl: MUX_TEST_HLS,
      },
      {
        id: 'on-s1e2',
        season: 1,
        episode: 2,
        title: 'Solar Flare',
        durationMinutes: 46,
        synopsis: 'A coronal mass ejection forces a 14-hour shelter lockdown inside the core.',
        streamUrl: MUX_TEST_HLS,
      },
    ],
  },
  {
    id: 'north-pier-chronicles',
    type: 'series',
    title: 'North Pier',
    subtitle: 'Limited Series · Six nights in a coastal town.',
    synopsis:
      'An acclaimed limited mystery following a harbor master and a rookie journalist reconstructing the disappearance of a research trawler.',
    year: 2025,
    rating: 'TV-MA',
    imdbScore: '8.3',
    durationMinutes: 56,
    seasons: 1,
    genres: ['Mystery', 'Crime', 'Drama'],
    poster: GENERATED_IMAGES.posterCrimsonHarbor,
    backdrop: GENERATED_IMAGES.posterCrimsonHarbor,
    accentGradient: 'from-slate-900 via-cyan-950 to-slate-800',
    cast: ['Callum Ward', 'Eva Lind', 'Rory Finch'],
    director: 'Jonas Lindholm',
    streamUrl: MUX_TEST_HLS,
    fallbackMp4Url: BIG_BUCK_BUNNY_MP4,
    isTrending: true,
    episodes: [
      {
        id: 'np-s1e1',
        season: 1,
        episode: 1,
        title: 'Low Tide',
        durationMinutes: 58,
        synopsis: 'An empty lifeboat washes ashore beneath the eastern breakwater.',
        streamUrl: MUX_TEST_HLS,
      },
      {
        id: 'np-s1e2',
        season: 1,
        episode: 2,
        title: 'Manifest 44',
        durationMinutes: 55,
        synopsis: 'Customs ledgers reveal cargo never logged at the port authority.',
        streamUrl: MUX_TEST_HLS,
      },
    ],
  },
  {
    id: 'summit-dispatch',
    type: 'series',
    title: 'Summit Dispatch',
    subtitle: 'Docuseries · Inside mountain rescue operations.',
    synopsis:
      'Follow elite alpine helicopter pilots and avalanche forecasters through an unpredictable winter season across the Dolomites and Swiss Alps.',
    year: 2025,
    rating: 'TV-G',
    imdbScore: '8.7',
    durationMinutes: 44,
    seasons: 3,
    genres: ['Documentary', 'Adventure'],
    poster: GENERATED_IMAGES.posterAlpineApex,
    backdrop: GENERATED_IMAGES.posterAlpineApex,
    accentGradient: 'from-sky-800 via-blue-900 to-slate-900',
    cast: ['Marco Bellini', 'Katrin Moser'],
    director: 'Lukas Meyer',
    streamUrl: MUX_TEST_HLS,
    fallbackMp4Url: BIG_BUCK_BUNNY_MP4,
    isTrending: false,
    episodes: [
      {
        id: 'sd-s1e1',
        season: 1,
        episode: 1,
        title: 'First Light Ridge',
        durationMinutes: 44,
        synopsis: 'Dawn patrol clears the high pass after a 60cm overnight snowpack.',
        streamUrl: MUX_TEST_HLS,
      },
    ],
  },
];

export const LIVE_CHANNELS_CATALOG: LiveChannel[] = [
  {
    id: 'ch-world-news-24',
    number: '101',
    name: 'Global Meridian News',
    category: 'News',
    currentProgram: 'Evening World Briefing & Markets',
    nextProgram: 'Pacific Trade Desk Live',
    viewers: '42.8K watching',
    thumbnail: GENERATED_IMAGES.stillArchitectNexus,
    accentGradient: 'from-blue-700 to-indigo-900',
    streamUrl: MUX_TEST_HLS,
    fallbackMp4Url: TEARS_OF_STEEL_MP4,
    isLive: true,
  },
  {
    id: 'ch-cinema-showcase',
    number: '104',
    name: 'Daylight Cinema HD',
    category: 'Cinema',
    currentProgram: 'Director’s Cut: The Last Horizon',
    nextProgram: 'Midnight Noir Retrospective',
    viewers: '28.1K watching',
    thumbnail: GENERATED_IMAGES.heroLastHorizon,
    accentGradient: 'from-slate-800 to-amber-900',
    streamUrl: MUX_TEST_HLS,
    fallbackMp4Url: SINTEL_MP4,
    isLive: true,
  },
  {
    id: 'ch-terra-docs',
    number: '108',
    name: 'Terra Explorer 4K',
    category: 'Documentary',
    currentProgram: 'Karakoram Winter Traverse',
    nextProgram: 'Deep Trench Hydrothermal',
    viewers: '19.4K watching',
    thumbnail: GENERATED_IMAGES.posterAlpineApex,
    accentGradient: 'from-sky-700 to-slate-900',
    streamUrl: MUX_TEST_HLS,
    fallbackMp4Url: BIG_BUCK_BUNNY_MP4,
    isLive: true,
  },
  {
    id: 'ch-arena-sports-one',
    number: '201',
    name: 'Arena Sports Prime',
    category: 'Sports',
    currentProgram: 'FC Champions Matchday Live',
    nextProgram: 'Cricket World Cup Highlights',
    viewers: '94.2K watching',
    thumbnail: GENERATED_IMAGES.stillArchitectNexus,
    accentGradient: 'from-orange-600 to-rose-800',
    streamUrl: MUX_TEST_HLS,
    fallbackMp4Url: TEARS_OF_STEEL_MP4,
    isLive: true,
  },
  {
    id: 'ch-acoustic-lounge',
    number: '305',
    name: 'Sonic Atelier TV',
    category: 'Music',
    currentProgram: 'Nora Vance: Coastal Sessions',
    nextProgram: 'Ambient Architecture Visuals',
    viewers: '15.6K watching',
    thumbnail: GENERATED_IMAGES.albumMidnightEchoes,
    accentGradient: 'from-indigo-700 to-slate-900',
    streamUrl: MUX_TEST_HLS,
    fallbackMp4Url: SINTEL_MP4,
    isLive: true,
  },
];

export const SPORTS_MATCHES_SEED: SportsMatch[] = [
  {
    id: 'sport-cricket-wc',
    league: 'Cricket World Cup',
    category: 'Cricket',
    status: 'LIVE',
    clock: '38.4 Ov',
    venue: 'Melbourne Cricket Ground',
    homeTeam: { name: 'Australia', short: 'AUS', score: '246/4', color: '#EAB308' },
    awayTeam: { name: 'India', short: 'IND', score: 'Target 284', color: '#2563EB' },
    streamUrl: MUX_TEST_HLS,
  },
  {
    id: 'sport-fc-champions',
    league: 'FC Champions',
    category: 'Football',
    status: 'LIVE',
    clock: '64:18',
    venue: 'Northbridge Arena',
    homeTeam: { name: 'Real Madrid', short: 'RMA', score: '2', color: '#1E293B' },
    awayTeam: { name: 'Man City', short: 'MCI', score: '1', color: '#0284C7' },
    streamUrl: MUX_TEST_HLS,
  },
  {
    id: 'sport-apex-gp',
    league: 'Apex Grand Prix',
    category: 'Motorsport',
    status: 'LIVE',
    clock: 'Lap 42/58',
    venue: 'Silverstone Circuit',
    homeTeam: { name: 'Veloce Racing', short: 'VEL', score: 'P1', color: '#DC2626' },
    awayTeam: { name: 'Aether Works', short: 'AET', score: '+1.42s', color: '#0F766E' },
    streamUrl: MUX_TEST_HLS,
  },
  {
    id: 'sport-hoops-finals',
    league: 'Pro Court Finals',
    category: 'Basketball',
    status: 'UPCOMING',
    clock: '20:30 UTC',
    venue: 'Pacific Dome',
    homeTeam: { name: 'Bay Condors', short: 'BAY', score: '0', color: '#2563EB' },
    awayTeam: { name: 'Metro Kings', short: 'MET', score: '0', color: '#7C3AED' },
    streamUrl: MUX_TEST_HLS,
  },
];

export const MUSIC_TRACKS_CATALOG: MusicTrack[] = [
  {
    id: 'trk-midnight-echoes',
    title: 'Midnight Echoes',
    artist: 'Nora Vance',
    album: 'Tidal Glass',
    genre: 'Ambient Electronic',
    duration: 214,
    cover: GENERATED_IMAGES.albumMidnightEchoes,
    accentGradient: 'from-slate-800 via-blue-900 to-amber-800',
    audioUrl: '',
    bpm: 92,
    frequencies: [220, 277.18, 329.63, 440],
  },
  {
    id: 'trk-solar-drift',
    title: 'Solar Drift',
    artist: 'Kaito & The Horizon Ensemble',
    album: 'Orbital Sessions',
    genre: 'Cinematic Synth',
    duration: 248,
    cover: GENERATED_IMAGES.heroLastHorizon,
    accentGradient: 'from-amber-700 via-slate-800 to-blue-900',
    audioUrl: '',
    bpm: 104,
    frequencies: [196, 246.94, 293.66, 392],
  },
  {
    id: 'trk-glass-atelier',
    title: 'Glass Atelier',
    artist: 'Clara Lind',
    album: 'Daylight Studies',
    genre: 'Modern Classical',
    duration: 196,
    cover: GENERATED_IMAGES.stillArchitectNexus,
    accentGradient: 'from-stone-700 via-slate-700 to-blue-800',
    audioUrl: '',
    bpm: 84,
    frequencies: [261.63, 329.63, 392, 493.88],
  },
  {
    id: 'trk-harbor-fog',
    title: 'Harbor Fog Nocturne',
    artist: 'Milo Reyes',
    album: 'Atlantic Pier',
    genre: 'Downtempo',
    duration: 232,
    cover: GENERATED_IMAGES.posterCrimsonHarbor,
    accentGradient: 'from-cyan-900 via-slate-900 to-amber-800',
    audioUrl: '',
    bpm: 88,
    frequencies: [174.61, 220, 261.63, 349.23],
  },
  {
    id: 'trk-ridge-sunrise',
    title: 'Ridge at First Light',
    artist: 'Soren & Aria',
    album: 'High Altitude',
    genre: 'Instrumental',
    duration: 205,
    cover: GENERATED_IMAGES.posterAlpineApex,
    accentGradient: 'from-sky-700 via-blue-800 to-orange-700',
    audioUrl: '',
    bpm: 96,
    frequencies: [246.94, 293.66, 369.99, 493.88],
  },
  {
    id: 'trk-nebula-lullaby',
    title: 'Observatory Window',
    artist: 'Nora Vance',
    album: 'Tidal Glass',
    genre: 'Ambient Electronic',
    duration: 262,
    cover: GENERATED_IMAGES.posterNebulaOdyssey,
    accentGradient: 'from-indigo-900 via-slate-900 to-amber-700',
    audioUrl: '',
    bpm: 78,
    frequencies: [220, 261.63, 329.63, 392],
  },
];

export interface InitialContinueWatchingItem {
  id: string;
  type: MediaType;
  title: string;
  subtitle: string;
  poster: string;
  backdrop: string;
  progressSeconds: number;
  durationSeconds: number;
  updatedAt: number;
}

export const INITIAL_CONTINUE_WATCHING: InitialContinueWatchingItem[] = [
  {
    id: 'crimson-harbor',
    type: 'movie',
    title: 'Crimson Harbor',
    subtitle: '48m remaining',
    poster: GENERATED_IMAGES.posterCrimsonHarbor,
    backdrop: GENERATED_IMAGES.stillArchitectNexus,
    progressSeconds: 3960,
    durationSeconds: 6840,
    updatedAt: Date.now() - 1000 * 60 * 25,
  },
  {
    id: 'meridian-protocol',
    type: 'series',
    title: 'Meridian Protocol',
    subtitle: 'S1 · E2 · White Wake',
    poster: GENERATED_IMAGES.stillArchitectNexus,
    backdrop: GENERATED_IMAGES.heroLastHorizon,
    progressSeconds: 1620,
    durationSeconds: 2940,
    updatedAt: Date.now() - 1000 * 60 * 90,
  },
  {
    id: 'alpine-apex',
    type: 'movie',
    title: 'Alpine Apex',
    subtitle: '32m remaining',
    poster: GENERATED_IMAGES.posterAlpineApex,
    backdrop: GENERATED_IMAGES.posterAlpineApex,
    progressSeconds: 5520,
    durationSeconds: 7440,
    updatedAt: Date.now() - 1000 * 60 * 240,
  },
];
