import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import type { GameState, Difficulty, Transaction, PendingOrder, OrderType } from '../types/game';
import type { NewsEvent } from '../types/news';
import type { ScenarioType, ScenarioProgress } from '../types/scenarios';
import { initializeStocks, updateAllStocks, getInitialCash } from '../utils/stockSimulation';
import { executeBuy, executeSell, canBuyStock, canSellStock, matchPendingOrders } from '../utils/gameLogic';
import { generateNewsEvent } from '../utils/newsGenerator';
import { getScenario, checkScenarioGoal } from '../utils/scenarioEngine';
import { getMarketStatus } from '../utils/marketHours';
import { processDividends } from '../utils/dividends';
import { calculatePortfolioValue, calculateTotalValue } from '../utils/gameLogic';

interface GameContextType {
  gameState: GameState;
  selectedStock: string | null;
  activeNews: NewsEvent[];
  scenarioProgress: ScenarioProgress;
  setSelectedStock: (symbol: string | null) => void;
  startGame: (difficulty: Difficulty) => void;
  buyStock: (symbol: string, quantity: number, orderType?: OrderType) => boolean;
  sellStock: (symbol: string, quantity: number, orderType?: OrderType) => boolean;
  placeLimitOrder: (action: 'buy' | 'sell', symbol: string, quantity: number, targetPrice: number, orderType: OrderType) => boolean;
  cancelOrder: (orderId: string) => void;
  setTimeSpeed: (speed: number) => void;
  startScenario: (scenarioType: ScenarioType) => void;
  resetGame: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

const MARKET_OPEN_TIME = 9.5 * 3600000;
const MARKET_CLOSE_TIME = 16 * 3600000;

export function GameProvider({ children }: { children: ReactNode }) {
  const [selectedStock, setSelectedStock] = useState<string | null>(null);
  const [activeNews, setActiveNews] = useState<NewsEvent[]>([]);
  const [scenarioProgress, setScenarioProgress] = useState<ScenarioProgress>({
    active: false,
    scenario: null,
    startTime: 0,
    completed: false,
    goalMet: false
  });
  
  const [gameState, setGameState] = useState<GameState>(() => {
    const initialTime = Date.now();
    const initialCash = getInitialCash('easy');
    return {
      difficulty: 'easy',
      cash: initialCash,
      portfolio: [],
      stocks: initializeStocks('easy', initialTime),
      transactions: [],
      pendingOrders: [],
      dividendPayouts: [],
      gameStartTime: initialTime,
      initialCash,
      gameTime: initialTime,
      timeSpeed: 1,
      marketStatus: getMarketStatus(initialTime),
      marketOpenTime: MARKET_OPEN_TIME,
      marketCloseTime: MARKET_CLOSE_TIME,
    };
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setGameState(prev => {
        const newGameTime = prev.gameTime + (1000 * prev.timeSpeed);
        const newMarketStatus = getMarketStatus(newGameTime);
        
        let updatedStocks = prev.stocks;
        let updatedOrders = prev.pendingOrders;
        let updatedCash = prev.cash;
        let updatedPortfolio = prev.portfolio;
        let newTransactions = prev.transactions;
        
        if (newMarketStatus === 'open') {
          updatedStocks = updateAllStocks(
            prev.stocks,
            activeNews,
            scenarioProgress.scenario
          );
          
          const { matchedOrders, remainingOrders } = matchPendingOrders(
            prev.pendingOrders,
            updatedStocks
          );
          
          matchedOrders.forEach(order => {
            const stock = updatedStocks.find(s => s.symbol === order.symbol);
            if (!stock || order.status !== 'executed') return;
            
            if (order.action === 'buy') {
              const { newCash, newPortfolio } = executeBuy(
                updatedCash,
                updatedPortfolio,
                order.symbol,
                stock.currentPrice,
                order.quantity
              );
              updatedCash = newCash;
              updatedPortfolio = newPortfolio;
              
              newTransactions = [{
                id: `${Date.now()}-${Math.random()}`,
                type: 'buy',
                symbol: order.symbol,
                quantity: order.quantity,
                price: stock.currentPrice,
                timestamp: newGameTime,
                orderType: order.orderType
              }, ...newTransactions];
            } else {
              const { newCash, newPortfolio } = executeSell(
                updatedCash,
                updatedPortfolio,
                order.symbol,
                stock.currentPrice,
                order.quantity
              );
              updatedCash = newCash;
              updatedPortfolio = newPortfolio;
              
              newTransactions = [{
                id: `${Date.now()}-${Math.random()}`,
                type: 'sell',
                symbol: order.symbol,
                quantity: order.quantity,
                price: stock.currentPrice,
                timestamp: newGameTime,
                orderType: order.orderType
              }, ...newTransactions];
            }
          });
          
          updatedOrders = remainingOrders;
        }
        
        const { newCash: cashAfterDividends, newStocks: stocksAfterDividends, payouts } = processDividends(
          updatedStocks,
          updatedPortfolio,
          newGameTime,
          updatedCash
        );
        
        if (payouts.length > 0) {
          updatedCash = cashAfterDividends;
          updatedStocks = stocksAfterDividends;
          
          payouts.forEach(payout => {
            newTransactions = [{
              id: `div-${Date.now()}-${Math.random()}`,
              type: 'dividend',
              symbol: payout.symbol,
              quantity: payout.sharesOwned,
              price: payout.amount / payout.sharesOwned,
              timestamp: newGameTime
            }, ...newTransactions];
          });
        }
        
        return {
          ...prev,
          gameTime: newGameTime,
          marketStatus: newMarketStatus,
          stocks: updatedStocks,
          cash: updatedCash,
          portfolio: updatedPortfolio,
          pendingOrders: updatedOrders,
          transactions: newTransactions.slice(0, 100),
        };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [activeNews, scenarioProgress.scenario]);

  useEffect(() => {
    const newsInterval = setInterval(() => {
      if (gameState.marketStatus === 'open' && Math.random() < 0.3) {
        const symbols = gameState.stocks.map(s => s.symbol);
        const newEvent = generateNewsEvent(symbols);
        setActiveNews(prev => [newEvent, ...prev].slice(0, 10));
      }
    }, 15000);

    return () => clearInterval(newsInterval);
  }, [gameState.marketStatus, gameState.stocks]);

  useEffect(() => {
    if (scenarioProgress.active && scenarioProgress.scenario) {
      const elapsed = gameState.gameTime - scenarioProgress.startTime;
      const portfolioValue = calculatePortfolioValue(gameState.portfolio, gameState.stocks);
      const totalValue = calculateTotalValue(gameState.cash, portfolioValue);
      
      const goalMet = checkScenarioGoal(
        scenarioProgress.scenario,
        totalValue,
        gameState.initialCash
      );
      
      if (goalMet && !scenarioProgress.completed) {
        setScenarioProgress(prev => ({
          ...prev,
          completed: true,
          goalMet: true
        }));
      }
      
      if (scenarioProgress.scenario.timeLimit && elapsed >= scenarioProgress.scenario.timeLimit) {
        if (!scenarioProgress.completed) {
          setScenarioProgress(prev => ({
            ...prev,
            completed: true,
            goalMet
          }));
        }
      }
    }
  }, [gameState, scenarioProgress]);

  const startGame = useCallback((difficulty: Difficulty) => {
    const initialTime = Date.now();
    const initialCash = getInitialCash(difficulty);
    setGameState({
      difficulty,
      cash: initialCash,
      portfolio: [],
      stocks: initializeStocks(difficulty, initialTime),
      transactions: [],
      pendingOrders: [],
      dividendPayouts: [],
      gameStartTime: initialTime,
      initialCash,
      gameTime: initialTime,
      timeSpeed: 1,
      marketStatus: getMarketStatus(initialTime),
      marketOpenTime: MARKET_OPEN_TIME,
      marketCloseTime: MARKET_CLOSE_TIME,
    });
    setSelectedStock(null);
    setActiveNews([]);
    setScenarioProgress({
      active: false,
      scenario: null,
      startTime: 0,
      completed: false,
      goalMet: false
    });
  }, []);

  const buyStock = (symbol: string, quantity: number, orderType: OrderType = 'market'): boolean => {
    if (gameState.marketStatus === 'closed') return false;
    if (orderType !== 'market') return false;
    
    const stock = gameState.stocks.find(s => s.symbol === symbol);
    if (!stock) return false;

    if (!canBuyStock(gameState.cash, stock.currentPrice, quantity)) {
      return false;
    }

    const { newCash, newPortfolio } = executeBuy(
      gameState.cash,
      gameState.portfolio,
      symbol,
      stock.currentPrice,
      quantity
    );

    const transaction: Transaction = {
      id: `${Date.now()}-${Math.random()}`,
      type: 'buy',
      symbol,
      quantity,
      price: stock.currentPrice,
      timestamp: gameState.gameTime,
      orderType: 'market'
    };

    setGameState(prev => ({
      ...prev,
      cash: newCash,
      portfolio: newPortfolio,
      transactions: [transaction, ...prev.transactions],
    }));

    return true;
  };

  const sellStock = (symbol: string, quantity: number, orderType: OrderType = 'market'): boolean => {
    if (gameState.marketStatus === 'closed') return false;
    if (orderType !== 'market') return false;
    
    const stock = gameState.stocks.find(s => s.symbol === symbol);
    if (!stock) return false;

    if (!canSellStock(gameState.portfolio, symbol, quantity)) {
      return false;
    }

    const { newCash, newPortfolio } = executeSell(
      gameState.cash,
      gameState.portfolio,
      symbol,
      stock.currentPrice,
      quantity
    );

    const transaction: Transaction = {
      id: `${Date.now()}-${Math.random()}`,
      type: 'sell',
      symbol,
      quantity,
      price: stock.currentPrice,
      timestamp: gameState.gameTime,
      orderType: 'market'
    };

    setGameState(prev => ({
      ...prev,
      cash: newCash,
      portfolio: newPortfolio,
      transactions: [transaction, ...prev.transactions],
    }));

    return true;
  };

  const placeLimitOrder = (
    action: 'buy' | 'sell',
    symbol: string,
    quantity: number,
    targetPrice: number,
    orderType: OrderType
  ): boolean => {
    const stock = gameState.stocks.find(s => s.symbol === symbol);
    if (!stock) return false;

    if (action === 'buy' && gameState.cash < targetPrice * quantity) {
      return false;
    }

    if (action === 'sell' && !canSellStock(gameState.portfolio, symbol, quantity)) {
      return false;
    }

    const order: PendingOrder = {
      id: `order-${Date.now()}-${Math.random()}`,
      orderType,
      action,
      symbol,
      quantity,
      targetPrice,
      status: 'pending',
      createdAt: gameState.gameTime,
      expiresAt: undefined
    };

    setGameState(prev => ({
      ...prev,
      pendingOrders: [...prev.pendingOrders, order]
    }));

    return true;
  };

  const cancelOrder = (orderId: string) => {
    setGameState(prev => ({
      ...prev,
      pendingOrders: prev.pendingOrders.filter(o => o.id !== orderId)
    }));
  };

  const setTimeSpeed = (speed: number) => {
    setGameState(prev => ({
      ...prev,
      timeSpeed: speed
    }));
  };

  const startScenario = (scenarioType: ScenarioType) => {
    const scenario = getScenario(scenarioType);
    if (scenario) {
      setScenarioProgress({
        active: true,
        scenario,
        startTime: gameState.gameTime,
        completed: false,
        goalMet: false
      });
    } else {
      setScenarioProgress({
        active: false,
        scenario: null,
        startTime: 0,
        completed: false,
        goalMet: false
      });
    }
  };

  const resetGame = () => {
    startGame(gameState.difficulty);
  };

  return (
    <GameContext.Provider
      value={{
        gameState,
        selectedStock,
        activeNews,
        scenarioProgress,
        setSelectedStock,
        startGame,
        buyStock,
        sellStock,
        placeLimitOrder,
        cancelOrder,
        setTimeSpeed,
        startScenario,
        resetGame,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within GameProvider');
  }
  return context;
}
