import type { Scenario, ScenarioType } from '../types/scenarios';

export const SCENARIOS: { [key in ScenarioType]: Scenario | null } = {
  none: null,
  bull_market: {
    type: 'bull_market',
    name: 'Bull Market Rally',
    description: 'Markets are trending upward with strong momentum. Can you ride the wave and maximize your gains?',
    driftMultiplier: 2.5,
    volatilityMultiplier: 0.8,
    duration: 180000,
    goal: {
      type: 'profit_percentage',
      targetPercentage: 50,
      description: 'Achieve 50% profit from starting capital'
    },
    timeLimit: 180000
  },
  bear_market: {
    type: 'bear_market',
    name: 'Bear Market Survival',
    description: 'Markets are in decline. Protect your capital and look for opportunities to profit from the downturn.',
    driftMultiplier: -2,
    volatilityMultiplier: 1.3,
    duration: 180000,
    goal: {
      type: 'survive',
      targetPercentage: -10,
      description: 'Limit losses to less than 10%'
    },
    timeLimit: 180000
  },
  crash_recovery: {
    type: 'crash_recovery',
    name: 'Market Crash Recovery',
    description: 'Markets just crashed! Buy the dip and profit from the recovery.',
    driftMultiplier: 1.5,
    volatilityMultiplier: 2.0,
    duration: 120000,
    goal: {
      type: 'profit_percentage',
      targetPercentage: 30,
      description: 'Achieve 30% profit by buying the dip'
    },
    timeLimit: 120000
  }
};

export function getScenario(type: ScenarioType): Scenario | null {
  return SCENARIOS[type];
}

export function applyScenarioModifiers(
  drift: number,
  volatility: number,
  scenario: Scenario | null
): { drift: number; volatility: number } {
  if (!scenario) {
    return { drift, volatility };
  }
  
  return {
    drift: drift * scenario.driftMultiplier,
    volatility: volatility * scenario.volatilityMultiplier
  };
}

export function checkScenarioGoal(
  scenario: Scenario,
  currentValue: number,
  initialCash: number
): boolean {
  const profitPercentage = ((currentValue - initialCash) / initialCash) * 100;
  
  switch (scenario.goal.type) {
    case 'reach_value':
      return scenario.goal.targetValue ? currentValue >= scenario.goal.targetValue : false;
    case 'profit_percentage':
      return scenario.goal.targetPercentage ? profitPercentage >= scenario.goal.targetPercentage : false;
    case 'survive':
      return scenario.goal.targetPercentage ? profitPercentage >= scenario.goal.targetPercentage : false;
    default:
      return false;
  }
}

