export type NewsSentiment = 'positive' | 'negative' | 'neutral';
export type NewsImpact = 'low' | 'medium' | 'high';

export interface NewsEvent {
  id: string;
  timestamp: number;
  headline: string;
  description: string;
  sentiment: NewsSentiment;
  impact: NewsImpact;
  affectedSymbols: string[];
  affectedSectors: string[];
  driftModifier: number;
  duration: number;
  expiresAt: number;
}

export interface NewsTemplate {
  headline: string;
  description: string;
  sentiment: NewsSentiment;
  impact: NewsImpact;
  targetType: 'stock' | 'sector' | 'market';
}

