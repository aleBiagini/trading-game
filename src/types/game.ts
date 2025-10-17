export type Difficulty = 'easy' | 'medium' | 'hard';
export type OrderType = 'market' | 'limit' | 'stop_loss';
export type OrderStatus = 'pending' | 'executed' | 'cancelled' | 'expired';
export type MarketStatus = 'open' | 'closed';

export interface Stock {
  symbol: string;
  name: string;
  sector: string;
  currentPrice: number;
  priceHistory: number[];
  volumeHistory: number[];
  volatility: number;
  drift: number;
  dividendYield: number;
  nextDividendDate: number;
}

export interface PortfolioItem {
  symbol: string;
  quantity: number;
  averageCost: number;
}

export interface Transaction {
  id: string;
  type: 'buy' | 'sell' | 'dividend';
  symbol: string;
  quantity: number;
  price: number;
  timestamp: number;
  orderType?: OrderType;
}

export interface PendingOrder {
  id: string;
  orderType: OrderType;
  action: 'buy' | 'sell';
  symbol: string;
  quantity: number;
  targetPrice: number;
  status: OrderStatus;
  createdAt: number;
  expiresAt?: number;
}

export interface DividendPayout {
  id: string;
  symbol: string;
  amount: number;
  timestamp: number;
  sharesOwned: number;
}

export interface GameState {
  difficulty: Difficulty;
  cash: number;
  portfolio: PortfolioItem[];
  stocks: Stock[];
  transactions: Transaction[];
  pendingOrders: PendingOrder[];
  dividendPayouts: DividendPayout[];
  gameStartTime: number;
  initialCash: number;
  gameTime: number;
  timeSpeed: number;
  marketStatus: MarketStatus;
  marketOpenTime: number;
  marketCloseTime: number;
}

export interface DifficultyConfig {
  startingCash: number;
  volatilityMultiplier: number;
  timeLimit?: number;
  priceUpdateInterval: number;
}

