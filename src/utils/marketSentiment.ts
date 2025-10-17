import type { Stock } from '../types/game';

export type SentimentLevel = 'extreme_fear' | 'fear' | 'neutral' | 'greed' | 'extreme_greed';

export interface MarketSentiment {
  level: SentimentLevel;
  score: number;
  description: string;
}

function calculateAveragePriceChange(stocks: Stock[]): number {
  const changes = stocks.map(stock => {
    const history = stock.priceHistory;
    if (history.length < 10) return 0;
    const recent = history.slice(-10);
    const oldest = recent[0];
    const newest = recent[recent.length - 1];
    return ((newest - oldest) / oldest) * 100;
  });
  
  return changes.reduce((sum, change) => sum + change, 0) / changes.length;
}

function calculateVolatilityIndex(stocks: Stock[]): number {
  const avgVolatility = stocks.reduce((sum, stock) => sum + stock.volatility, 0) / stocks.length;
  return avgVolatility * 100;
}

export function calculateMarketSentiment(stocks: Stock[]): MarketSentiment {
  const priceChange = calculateAveragePriceChange(stocks);
  const volatility = calculateVolatilityIndex(stocks);
  
  let score = 50;
  
  score += priceChange * 5;
  
  score -= volatility * 2;
  
  score = Math.max(0, Math.min(100, score));
  
  let level: SentimentLevel;
  let description: string;
  
  if (score < 20) {
    level = 'extreme_fear';
    description = 'Extreme Fear: Markets are in panic mode. This might present buying opportunities for brave investors.';
  } else if (score < 40) {
    level = 'fear';
    description = 'Fear: Investors are nervous. Look for undervalued stocks that may rebound.';
  } else if (score < 60) {
    level = 'neutral';
    description = 'Neutral: Markets are balanced. Normal trading conditions with moderate volatility.';
  } else if (score < 80) {
    level = 'greed';
    description = 'Greed: Markets are optimistic. Be cautious of overvalued stocks.';
  } else {
    level = 'extreme_greed';
    description = 'Extreme Greed: Markets may be overheated. Consider taking profits and managing risk.';
  }
  
  return { level, score, description };
}

export function getSentimentColor(level: SentimentLevel): string {
  switch (level) {
    case 'extreme_fear':
      return 'error';
    case 'fear':
      return 'warning';
    case 'neutral':
      return 'info';
    case 'greed':
      return 'success';
    case 'extreme_greed':
      return 'success';
  }
}

export function getSentimentLabel(level: SentimentLevel): string {
  return level.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

