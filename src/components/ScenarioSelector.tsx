import { useGame } from '../contexts/GameContext';
import type { ScenarioType } from '../types/scenarios';
import { SCENARIOS } from '../utils/scenarioEngine';

export default function ScenarioSelector() {
  const { startScenario, scenarioProgress } = useGame();

  const scenarioTypes: ScenarioType[] = ['none', 'bull_market', 'bear_market', 'crash_recovery'];

  return (
    <div className="card bg-base-100 shadow-xl">
      <div className="card-body">
        <h2 className="card-title">Challenge Scenarios</h2>
        <p className="text-sm opacity-70">
          Test your trading skills in different market conditions
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
          {scenarioTypes.map(type => {
            const scenario = SCENARIOS[type];
            const isActive = scenarioProgress.active && scenarioProgress.scenario?.type === type;
            
            if (type === 'none') {
              return (
                <button
                  key={type}
                  onClick={() => startScenario('none')}
                  className={`btn btn-outline ${!scenarioProgress.active ? 'btn-active' : ''}`}
                >
                  Free Play
                </button>
              );
            }

            if (!scenario) return null;

            return (
              <button
                key={type}
                onClick={() => startScenario(type)}
                className={`btn btn-outline flex-col h-auto py-3 ${isActive ? 'btn-primary' : ''}`}
                disabled={scenarioProgress.active && !isActive}
              >
                <div className="font-semibold">{scenario.name}</div>
                <div className="text-xs opacity-70 normal-case">{scenario.description}</div>
                <div className="text-xs mt-1">
                  Goal: {scenario.goal.description}
                </div>
                {scenario.timeLimit && (
                  <div className="text-xs opacity-50">
                    Time Limit: {Math.floor(scenario.timeLimit / 60000)} min
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

