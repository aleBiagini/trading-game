import type { Stock, PortfolioItem, DividendPayout } from '../types/game';

const DIVIDEND_INTERVAL = 90 * 24 * 3600000;

export function calculateDividendYield(): number {
  return 0.01 + Math.random() * 0.04;
}

export function getNextDividendDate(currentTime: number): number {
  return currentTime + DIVIDEND_INTERVAL;
}

export function calculateDividendAmount(stock: Stock, quantity: number): number {
  const annualDividend = stock.currentPrice * stock.dividendYield;
  const quarterlyDividend = annualDividend / 4;
  return quarterlyDividend * quantity;
}

export function shouldPayDividend(stock: Stock, gameTime: number): boolean {
  return gameTime >= stock.nextDividendDate;
}

export function processDividends(
  stocks: Stock[],
  portfolio: PortfolioItem[],
  gameTime: number,
  cash: number
): {
  newCash: number;
  newStocks: Stock[];
  payouts: DividendPayout[];
} {
  let newCash = cash;
  const payouts: DividendPayout[] = [];
  const newStocks = stocks.map(stock => {
    const portfolioItem = portfolio.find(p => p.symbol === stock.symbol);
    
    if (portfolioItem && shouldPayDividend(stock, gameTime)) {
      const dividendAmount = calculateDividendAmount(stock, portfolioItem.quantity);
      newCash += dividendAmount;
      
      payouts.push({
        id: `div-${Date.now()}-${stock.symbol}`,
        symbol: stock.symbol,
        amount: dividendAmount,
        timestamp: gameTime,
        sharesOwned: portfolioItem.quantity
      });
      
      return {
        ...stock,
        nextDividendDate: getNextDividendDate(gameTime)
      };
    }
    
    return stock;
  });
  
  return { newCash, newStocks, payouts };
}

export function formatDividendYield(dividendYield: number): string {
  return `${(dividendYield * 100).toFixed(2)}%`;
}

export function getTimeUntilDividend(nextDividendDate: number, gameTime: number): string {
  const timeUntil = nextDividendDate - gameTime;
  const daysUntil = Math.floor(timeUntil / (24 * 3600000));
  
  if (daysUntil < 1) {
    return 'Today';
  } else if (daysUntil === 1) {
    return 'Tomorrow';
  } else {
    return `${daysUntil} days`;
  }
}

