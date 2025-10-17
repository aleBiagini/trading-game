import type { MarketStatus } from '../types/game';

const MARKET_OPEN_HOUR = 9.5;
const MARKET_CLOSE_HOUR = 16;
const HOURS_IN_DAY = 24;
const MILLISECONDS_IN_HOUR = 3600000;

export function getGameTimeOfDay(gameTime: number): number {
  const millisInDay = HOURS_IN_DAY * MILLISECONDS_IN_HOUR;
  return (gameTime % millisInDay) / MILLISECONDS_IN_HOUR;
}

export function isMarketOpen(gameTime: number): boolean {
  const timeOfDay = getGameTimeOfDay(gameTime);
  return timeOfDay >= MARKET_OPEN_HOUR && timeOfDay < MARKET_CLOSE_HOUR;
}

export function getMarketStatus(gameTime: number): MarketStatus {
  return isMarketOpen(gameTime) ? 'open' : 'closed';
}

export function getNextMarketEvent(gameTime: number): { event: 'open' | 'close'; timeUntil: number } {
  const timeOfDay = getGameTimeOfDay(gameTime);
  
  if (timeOfDay < MARKET_OPEN_HOUR) {
    const hoursUntil = MARKET_OPEN_HOUR - timeOfDay;
    return { event: 'open', timeUntil: hoursUntil * MILLISECONDS_IN_HOUR };
  } else if (timeOfDay < MARKET_CLOSE_HOUR) {
    const hoursUntil = MARKET_CLOSE_HOUR - timeOfDay;
    return { event: 'close', timeUntil: hoursUntil * MILLISECONDS_IN_HOUR };
  } else {
    const hoursUntil = (HOURS_IN_DAY - timeOfDay) + MARKET_OPEN_HOUR;
    return { event: 'open', timeUntil: hoursUntil * MILLISECONDS_IN_HOUR };
  }
}

export function formatGameTime(gameTime: number): string {
  const timeOfDay = getGameTimeOfDay(gameTime);
  const hours = Math.floor(timeOfDay);
  const minutes = Math.floor((timeOfDay - hours) * 60);
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const displayHours = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
  
  return `${displayHours}:${minutes.toString().padStart(2, '0')} ${ampm}`;
}

export function getTimeSpeedMultiplier(speed: number): number {
  return speed;
}

