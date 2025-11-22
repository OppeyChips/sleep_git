export type AmPm = 'AM' | 'PM';

export interface TimeSelection {
  hour: string;
  minute: string;
  ampm: AmPm;
}

export interface SleepResult {
  timeString: string;
  cycles: number;
  suggested: boolean;
  dateObj: Date; // Used for sorting
}
