import { GameProvider } from './contexts/GameContext';
import DifficultySelector from './components/DifficultySelector';
import PlayerStats from './components/PlayerStats';
import StockList from './components/StockList';
import Portfolio from './components/Portfolio';
import TradingPanel from './components/TradingPanel';
import StockChart from './components/StockChart';
import MarketStatus from './components/MarketStatus';
import NewsFeed from './components/NewsFeed';
import ScenarioSelector from './components/ScenarioSelector';
import MissionProgress from './components/MissionProgress';
import PendingOrders from './components/PendingOrders';
import DividendTracker from './components/DividendTracker';

function App() {
  return (
    <GameProvider>
      <div className="min-h-screen bg-base-200">
        <div className="container mx-auto px-4 py-6 max-w-[1600px]">
          <div className="mb-6">
            <h1 className="text-4xl font-bold mb-2">Stock Trading Simulator</h1>
            <p className="text-base-content opacity-70">
              Master the art of trading with real-time simulations, news events, and challenging scenarios
            </p>
          </div>

          <div className="mb-4">
            <DifficultySelector />
          </div>

          <div className="mb-4">
            <MarketStatus />
          </div>

          <div className="mb-4">
            <MissionProgress />
          </div>

          <div className="mb-6">
            <PlayerStats />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mb-6">
            <div className="xl:col-span-2 space-y-6">
              <StockChart />
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <StockList />
                <Portfolio />
              </div>
            </div>

            <div className="space-y-6">
              <TradingPanel />
              <PendingOrders />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            <NewsFeed />
            <DividendTracker />
          </div>

          <div className="mb-6">
            <ScenarioSelector />
          </div>
        </div>
      </div>
    </GameProvider>
  );
}

export default App;

