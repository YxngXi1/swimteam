export type AttendanceStatus = 'P' | 'U' | 'E';

export interface Swimmer {
  id: string;
  name: string;
}

export interface AttendanceRecord {
  id: string;
  swimmerId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
}