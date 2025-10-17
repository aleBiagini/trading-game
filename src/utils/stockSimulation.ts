import type { Stock, Difficulty } from '../types/game';
import type { Scenario } from '../types/scenarios';
import type { NewsEvent } from '../types/news';
import { calculateDividendYield, getNextDividendDate } from './dividends';
import { generateVolume } from './technicalIndicators';
import { calculateNewsDriftModifier } from './newsGenerator';
import { applyScenarioModifiers } from './scenarioEngine';

const STOCK_DATA = [
  { symbol: 'TECH', name: 'TechCorp Inc.', sector: 'Technology', basePrice: 150, volatility: 0.02, drift: 0.0005, baseVolume: 1000000 },
  { symbol: 'FINX', name: 'FinanceX Group', sector: 'Finance', basePrice: 85, volatility: 0.015, drift: 0.0003, baseVolume: 800000 },
  { symbol: 'ENRG', name: 'Energy Solutions', sector: 'Energy', basePrice: 120, volatility: 0.025, drift: -0.0002, baseVolume: 1200000 },
  { symbol: 'HLTH', name: 'HealthPlus Med', sector: 'Healthcare', basePrice: 200, volatility: 0.018, drift: 0.0004, baseVolume: 600000 },
  { symbol: 'CONS', name: 'Consumer Goods Co', sector: 'Consumer', basePrice: 65, volatility: 0.012, drift: 0.0002, baseVolume: 900000 },
  { symbol: 'INDU', name: 'Industrial Systems', sector: 'Industrial', basePrice: 95, volatility: 0.02, drift: 0.0001, baseVolume: 700000 },
  { symbol: 'REAL', name: 'RealEstate Trust', sector: 'Real Estate', basePrice: 110, volatility: 0.015, drift: 0.0003, baseVolume: 500000 },
  { symbol: 'UTIL', name: 'Utilities Corp', sector: 'Utilities', basePrice: 75, volatility: 0.01, drift: 0.0001, baseVolume: 400000 },
];

export function initializeStocks(difficulty: Difficulty, gameTime: number): Stock[] {
  const volatilityMultiplier = difficulty === 'easy' ? 0.5 : difficulty === 'medium' ? 1 : 1.5;
  
  return STOCK_DATA.map(stock => {
    const initialPrice = stock.basePrice;
    const priceHistory = Array(50).fill(0).map(() => {
      return initialPrice * (1 + (Math.random() - 0.5) * 0.05);
    });
    
    const volumeHistory = Array(50).fill(0).map(() => {
      return generateVolume(stock.baseVolume, stock.volatility);
    });
    
    return {
      symbol: stock.symbol,
      name: stock.name,
      sector: stock.sector,
      currentPrice: initialPrice,
      priceHistory,
      volumeHistory,
      volatility: stock.volatility * volatilityMultiplier,
      drift: stock.drift,
      dividendYield: calculateDividendYield(),
      nextDividendDate: getNextDividendDate(gameTime),
    };
  });
}

export function updateStockPrice(
  stock: Stock,
  activeNews: NewsEvent[],
  scenario: Scenario | null
): Stock {
  const newsDriftMod = calculateNewsDriftModifier(stock.symbol, activeNews);
  
  const modifiers = applyScenarioModifiers(stock.drift, stock.volatility, scenario);
  const totalDrift = modifiers.drift + newsDriftMod;
  const totalVolatility = modifiers.volatility;
  
  const randomShock = (Math.random() - 0.5) * 2;
  const priceChange = totalDrift + totalVolatility * randomShock;
  const newPrice = stock.currentPrice * (1 + priceChange);
  
  const clampedPrice = Math.max(newPrice, stock.currentPrice * 0.5);
  
  const updatedHistory = [...stock.priceHistory.slice(1), clampedPrice];
  
  const baseVolume = STOCK_DATA.find(s => s.symbol === stock.symbol)?.baseVolume || 1000000;
  const newVolume = generateVolume(baseVolume, totalVolatility);
  const updatedVolumeHistory = [...stock.volumeHistory.slice(1), newVolume];
  
  return {
    ...stock,
    currentPrice: clampedPrice,
    priceHistory: updatedHistory,
    volumeHistory: updatedVolumeHistory,
  };
}

export function updateAllStocks(
  stocks: Stock[],
  activeNews: NewsEvent[],
  scenario: Scenario | null
): Stock[] {
  return stocks.map(stock => updateStockPrice(stock, activeNews, scenario));
}

export function getInitialCash(difficulty: Difficulty): number {
  switch (difficulty) {
    case 'easy':
      return 50000;
    case 'medium':
      return 25000;
    case 'hard':
      return 10000;
  }
}

