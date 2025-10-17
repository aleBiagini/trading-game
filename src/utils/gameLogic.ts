import type { PortfolioItem, Stock, PendingOrder, OrderStatus } from '../types/game';

export function calculatePortfolioValue(
  portfolio: PortfolioItem[],
  stocks: Stock[]
): number {
  return portfolio.reduce((total, item) => {
    const stock = stocks.find(s => s.symbol === item.symbol);
    if (!stock) return total;
    return total + stock.currentPrice * item.quantity;
  }, 0);
}

export function calculateTotalValue(cash: number, portfolioValue: number): number {
  return cash + portfolioValue;
}

export function calculateProfitLoss(
  totalValue: number,
  initialCash: number
): { amount: number; percentage: number } {
  const amount = totalValue - initialCash;
  const percentage = (amount / initialCash) * 100;
  return { amount, percentage };
}

export function canBuyStock(
  cash: number,
  stockPrice: number,
  quantity: number
): boolean {
  return cash >= stockPrice * quantity;
}

export function canSellStock(
  portfolio: PortfolioItem[],
  symbol: string,
  quantity: number
): boolean {
  const item = portfolio.find(p => p.symbol === symbol);
  return item ? item.quantity >= quantity : false;
}

export function executeBuy(
  cash: number,
  portfolio: PortfolioItem[],
  symbol: string,
  price: number,
  quantity: number
): { newCash: number; newPortfolio: PortfolioItem[] } {
  const cost = price * quantity;
  const newCash = cash - cost;
  
  const existingItem = portfolio.find(p => p.symbol === symbol);
  let newPortfolio: PortfolioItem[];
  
  if (existingItem) {
    const totalQuantity = existingItem.quantity + quantity;
    const totalCost = existingItem.averageCost * existingItem.quantity + cost;
    const newAverageCost = totalCost / totalQuantity;
    
    newPortfolio = portfolio.map(p =>
      p.symbol === symbol
        ? { ...p, quantity: totalQuantity, averageCost: newAverageCost }
        : p
    );
  } else {
    newPortfolio = [...portfolio, { symbol, quantity, averageCost: price }];
  }
  
  return { newCash, newPortfolio };
}

export function executeSell(
  cash: number,
  portfolio: PortfolioItem[],
  symbol: string,
  price: number,
  quantity: number
): { newCash: number; newPortfolio: PortfolioItem[] } {
  const revenue = price * quantity;
  const newCash = cash + revenue;
  
  const existingItem = portfolio.find(p => p.symbol === symbol);
  if (!existingItem) {
    return { newCash: cash, newPortfolio: portfolio };
  }
  
  const remainingQuantity = existingItem.quantity - quantity;
  let newPortfolio: PortfolioItem[];
  
  if (remainingQuantity > 0) {
    newPortfolio = portfolio.map(p =>
      p.symbol === symbol ? { ...p, quantity: remainingQuantity } : p
    );
  } else {
    newPortfolio = portfolio.filter(p => p.symbol !== symbol);
  }
  
  return { newCash, newPortfolio };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatPercentage(percentage: number): string {
  const sign = percentage >= 0 ? '+' : '';
  return `${sign}${percentage.toFixed(2)}%`;
}

export function canPlaceLimitOrder(
  cash: number,
  stockPrice: number,
  quantity: number,
  orderType: 'buy' | 'sell',
  portfolio: PortfolioItem[],
  symbol: string
): boolean {
  if (orderType === 'buy') {
    return cash >= stockPrice * quantity;
  } else {
    return canSellStock(portfolio, symbol, quantity);
  }
}

export function matchPendingOrders(
  pendingOrders: PendingOrder[],
  stocks: Stock[]
): { 
  matchedOrders: PendingOrder[]; 
  remainingOrders: PendingOrder[];
} {
  const matchedOrders: PendingOrder[] = [];
  const remainingOrders: PendingOrder[] = [];
  
  pendingOrders.forEach(order => {
    const stock = stocks.find(s => s.symbol === order.symbol);
    if (!stock) {
      remainingOrders.push(order);
      return;
    }
    
    let shouldExecute = false;
    
    if (order.orderType === 'limit') {
      if (order.action === 'buy' && stock.currentPrice <= order.targetPrice) {
        shouldExecute = true;
      } else if (order.action === 'sell' && stock.currentPrice >= order.targetPrice) {
        shouldExecute = true;
      }
    } else if (order.orderType === 'stop_loss') {
      if (stock.currentPrice <= order.targetPrice) {
        shouldExecute = true;
      }
    }
    
    if (shouldExecute) {
      matchedOrders.push({ ...order, status: 'executed' as OrderStatus });
    } else {
      if (order.expiresAt && Date.now() > order.expiresAt) {
        matchedOrders.push({ ...order, status: 'expired' as OrderStatus });
      } else {
        remainingOrders.push(order);
      }
    }
  });
  
  return { matchedOrders, remainingOrders };
}

