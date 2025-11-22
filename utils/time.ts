import { TimeSelection, SleepResult } from '../types';

const FALL_ASLEEP_MINUTES = 15;
const CYCLE_MINUTES = 90;
const MIN_CYCLES = 1;
const MAX_CYCLES = 6;

export const hours = Array.from({ length: 12 }, (_, i) => (i + 1).toString());
export const minutes = Array.from({ length: 12 }, (_, i) => (i * 5).toString().padStart(2, '0'));

/**
 * Converts a TimeSelection object to a Date object (using today/tomorrow logic).
 */
export const convertSelectionToDate = (selection: TimeSelection): Date => {
  const now = new Date();
  let date = new Date();
  
  let hour = parseInt(selection.hour);
  const minute = parseInt(selection.minute);
  
  if (selection.ampm === 'PM' && hour !== 12) hour += 12;
  if (selection.ampm === 'AM' && hour === 12) hour = 0;
  
  date.setHours(hour, minute, 0, 0);

  // If the time selected has already passed today by more than a few hours, assume tomorrow
  // Simple heuristic: if selected time is more than 12 hours ago, it's probably tomorrow. 
  // Or simpler: For wake up time, usually it's in the future.
  if (date.getTime() < now.getTime() - 1000 * 60 * 60 * 12) {
      date.setDate(date.getDate() + 1);
  }
  
  return date;
};

/**
 * Formats a Date object to h:mm A string.
 */
export const formatTime = (date: Date): string => {
  let hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  
  hours = hours % 12;
  hours = hours ? hours : 12; // the hour '0' should be '12'
  
  const strMinutes = minutes < 10 ? '0' + minutes : minutes;
  
  return `${hours}:${strMinutes} ${ampm}`;
};

/**
 * Calculates Bedtimes counting BACKWARDS from a Wake Up time.
 */
export const calculateBedtimes = (wakeUpDate: Date): SleepResult[] => {
  // We need to fall asleep by: wakeUpDate - cycleTime
  // But we actually go to bed at: (wakeUpDate - cycleTime) - fallAsleepTime
  
  const results: SleepResult[] = [];
  
  // Base time to be asleep by
  const sleepTargetTimestamp = wakeUpDate.getTime();

  for (let cycle = MIN_CYCLES; cycle <= MAX_CYCLES; cycle++) {
    const sleepDurationMs = cycle * CYCLE_MINUTES * 60 * 1000;
    const fallAsleepMs = FALL_ASLEEP_MINUTES * 60 * 1000;
    
    // Time to physically get into bed
    const bedTimeMs = sleepTargetTimestamp - sleepDurationMs - fallAsleepMs;
    const bedTimeDate = new Date(bedTimeMs);
    
    results.push({
      timeString: formatTime(bedTimeDate),
      cycles: cycle,
      suggested: cycle === 5 || cycle === 6,
      dateObj: bedTimeDate
    });
  }

  // Sort earliest to latest
  return results.sort((a, b) => a.dateObj.getTime() - b.dateObj.getTime());
};

/**
 * Calculates Wake Up times counting FORWARDS from Now.
 */
export const calculateWakeTimes = (now: Date): SleepResult[] => {
  // We fall asleep at: now + 15 mins
  // We wake up at: (now + 15 mins) + cycleTime
  
  const results: SleepResult[] = [];
  const sleepStartMs = now.getTime() + (FALL_ASLEEP_MINUTES * 60 * 1000);
  
  for (let cycle = MIN_CYCLES; cycle <= MAX_CYCLES; cycle++) {
    const sleepDurationMs = cycle * CYCLE_MINUTES * 60 * 1000;
    const wakeTimeMs = sleepStartMs + sleepDurationMs;
    const wakeTimeDate = new Date(wakeTimeMs);
    
    results.push({
      timeString: formatTime(wakeTimeDate),
      cycles: cycle,
      suggested: cycle === 5 || cycle === 6,
      dateObj: wakeTimeDate
    });
  }
  
  // Sort earliest to latest
  return results.sort((a, b) => a.dateObj.getTime() - b.dateObj.getTime());
};
