export interface Documentary {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  videoUrl: string;        // self-hosted .mp4 path, or a YouTube / Vimeo link
  poster: string;
  duration: string;
  publishedAt: string;
  category: string;
  credit: string;
  orientation: 'portrait' | 'landscape';
  relatedArticleId?: string;
  sources?: string[];
}

// Newest first. Add a new film by putting its file in /public/documentaries and a new entry at the top.
export const DOCUMENTARIES: Documentary[] = [
  {
    id: 'doc-claim-strike-questions',
    title: 'A Claim. A Strike. Then the Questions.',
    subtitle: 'Seven cases where the United States struck first and the claim was later disputed, contradicted or never shown',
    description:
      'One published list names 28 countries the United States has bombed or invaded since 1946. This film takes seven cases, Cuba, Sudan, Iraq, Afghanistan, Iran, Venezuela and Cuba again, and sets what was claimed beside what the record shows.',
    videoUrl: '/documentaries/a-claim-a-strike-then-the-questions.mp4',
    poster: '/documentaries/poster-claims.jpg',
    duration: '2:15',
    publishedAt: 'January 1, 2027',
    category: 'Explainer',
    credit: 'The Ceylon Review',
    orientation: 'portrait',
    sources: [
      'Iraq Survey Group final report, US Senate Armed Services Committee, 6 October 2004',
      'CIA history, The Bay of Pigs Invasion',
      'CBS News and George Mason University on the al-Shifa plant, Khartoum',
      'US Central Command briefing, 17 September 2021, via CBS News and Al Jazeera',
      'US Director of National Intelligence Senate testimony, 18 March 2026, via Al Jazeera and Al-Monitor',
      'Associated Press via PBS NewsHour, 24 January 2026, and AP timeline on Venezuela',
      'Reuters and the United Nations on Cuba, December 2026',
      'List of countries: Charles Maurer, The All-American Bombardier, based on William Blum, Rogue State',
    ],
  },
  {
    id: 'doc-colombo-embassy-2',
    title: 'Outside the US Embassy, Colombo: The Crowd',
    subtitle: 'Placards in Sinhala, Tamil and English on the road beside the embassy',
    description:
      'Footage of the protest outside the US Embassy in Colombo on 30 December 2026, led by the Socialist Peoples Front, demanding an end to the US attack on Cuba and to the blockade.',
    videoUrl: '/images/colombo-cuba-protest/colombo-protest-video-2.mp4',
    poster: '/documentaries/poster-colombo-2.jpg',
    duration: '2:33',
    publishedAt: 'December 30, 2026',
    category: 'On the ground',
    credit: 'Reported by Sameera Mahboobdeen',
    orientation: 'portrait',
    relatedArticleId: 'art-colombo-protest-us-embassy-cuba',
  },
  {
    id: 'doc-colombo-embassy-1',
    title: 'Outside the US Embassy, Colombo: The Gate',
    subtitle: 'Protesters, police and press at the embassy gate',
    description:
      'Footage from the gate of the US Embassy in Colombo during the 30 December 2026 protest against the US attack on Cuba.',
    videoUrl: '/images/colombo-cuba-protest/colombo-protest-video.mp4',
    poster: '/documentaries/poster-colombo-1.jpg',
    duration: '0:30',
    publishedAt: 'December 30, 2026',
    category: 'On the ground',
    credit: 'Reported by Sameera Mahboobdeen',
    orientation: 'portrait',
    relatedArticleId: 'art-colombo-protest-us-embassy-cuba',
  },
];
