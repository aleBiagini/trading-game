import type { NewsEvent, NewsTemplate, NewsSentiment, NewsImpact } from '../types/news';

const NEWS_TEMPLATES: NewsTemplate[] = [
  {
    headline: 'Tech Sector Surges on AI Breakthrough',
    description: 'Major advancements in artificial intelligence drive technology stocks higher. This positive sentiment often leads to increased buying pressure.',
    sentiment: 'positive',
    impact: 'high',
    targetType: 'sector'
  },
  {
    headline: 'Energy Prices Spike Amid Supply Concerns',
    description: 'Global supply chain disruptions push energy stocks up. Limited supply with steady demand typically increases prices.',
    sentiment: 'positive',
    impact: 'medium',
    targetType: 'sector'
  },
  {
    headline: 'Healthcare Stocks Rally on New Drug Approval',
    description: 'FDA approvals can significantly boost healthcare companies. Successful drug launches often lead to revenue growth.',
    sentiment: 'positive',
    impact: 'high',
    targetType: 'sector'
  },
  {
    headline: 'Financial Sector Under Pressure from Rate Concerns',
    description: 'Interest rate uncertainty affects financial institutions. Banks are sensitive to rate changes as they impact lending margins.',
    sentiment: 'negative',
    impact: 'medium',
    targetType: 'sector'
  },
  {
    headline: 'Consumer Spending Data Disappoints',
    description: 'Weak consumer spending signals economic concerns. Consumer goods companies rely heavily on strong consumer confidence.',
    sentiment: 'negative',
    impact: 'medium',
    targetType: 'sector'
  },
  {
    headline: 'Industrial Output Exceeds Expectations',
    description: 'Strong manufacturing data boosts industrial stocks. Higher production often indicates economic strength.',
    sentiment: 'positive',
    impact: 'medium',
    targetType: 'sector'
  },
  {
    headline: 'Real Estate Market Shows Signs of Cooling',
    description: 'Rising rates impact property valuations. Real estate investment trusts are sensitive to interest rate changes.',
    sentiment: 'negative',
    impact: 'low',
    targetType: 'sector'
  },
  {
    headline: 'Utilities Benefit from Stable Demand',
    description: 'Defensive sectors perform well in uncertain times. Utilities offer steady returns with lower volatility.',
    sentiment: 'positive',
    impact: 'low',
    targetType: 'sector'
  },
  {
    headline: 'Market Volatility Increases on Global Tensions',
    description: 'Geopolitical uncertainty creates market-wide selling pressure. Investors often move to safer assets during volatile periods.',
    sentiment: 'negative',
    impact: 'high',
    targetType: 'market'
  },
  {
    headline: 'Strong Economic Data Lifts Broad Market',
    description: 'Positive economic indicators boost investor confidence. Broad market rallies often reflect optimism about future growth.',
    sentiment: 'positive',
    impact: 'high',
    targetType: 'market'
  }
];

const SECTOR_MAP: { [key: string]: string[] } = {
  'Technology': ['TECH'],
  'Finance': ['FINX'],
  'Energy': ['ENRG'],
  'Healthcare': ['HLTH'],
  'Consumer': ['CONS'],
  'Industrial': ['INDU'],
  'Real Estate': ['REAL'],
  'Utilities': ['UTIL']
};

function getImpactModifier(impact: NewsImpact, sentiment: NewsSentiment): number {
  const impactMultiplier = impact === 'high' ? 0.003 : impact === 'medium' ? 0.002 : 0.001;
  const sentimentMultiplier = sentiment === 'positive' ? 1 : sentiment === 'negative' ? -1 : 0;
  return impactMultiplier * sentimentMultiplier;
}

function getNewsDuration(impact: NewsImpact): number {
  return impact === 'high' ? 60000 : impact === 'medium' ? 40000 : 20000;
}

export function generateNewsEvent(allSymbols: string[]): NewsEvent {
  const template = NEWS_TEMPLATES[Math.floor(Math.random() * NEWS_TEMPLATES.length)];
  const timestamp = Date.now();
  const duration = getNewsDuration(template.impact);
  
  let affectedSymbols: string[] = [];
  let affectedSectors: string[] = [];
  
  if (template.targetType === 'market') {
    affectedSymbols = allSymbols;
    affectedSectors = Object.keys(SECTOR_MAP);
  } else if (template.targetType === 'sector') {
    const sectors = Object.keys(SECTOR_MAP);
    const targetSector = sectors[Math.floor(Math.random() * sectors.length)];
    affectedSectors = [targetSector];
    affectedSymbols = SECTOR_MAP[targetSector];
  } else {
    const symbol = allSymbols[Math.floor(Math.random() * allSymbols.length)];
    affectedSymbols = [symbol];
  }
  
  return {
    id: `news-${timestamp}-${Math.random()}`,
    timestamp,
    headline: template.headline,
    description: template.description,
    sentiment: template.sentiment,
    impact: template.impact,
    affectedSymbols,
    affectedSectors,
    driftModifier: getImpactModifier(template.impact, template.sentiment),
    duration,
    expiresAt: timestamp + duration
  };
}

export function getActiveNewsForStock(symbol: string, activeNews: NewsEvent[]): NewsEvent[] {
  return activeNews.filter(news => 
    news.affectedSymbols.includes(symbol) && Date.now() < news.expiresAt
  );
}

export function calculateNewsDriftModifier(symbol: string, activeNews: NewsEvent[]): number {
  const relevantNews = getActiveNewsForStock(symbol, activeNews);
  return relevantNews.reduce((total, news) => total + news.driftModifier, 0);
}

