export enum TreatmentType {
  CHECKUP = '定期檢查 (Checkup)',
  SCALING = '全口洗牙 (Scaling)',
  ROOT_CANAL = '根管治療 (Endodontic)',
  EXTRACTION = '拔牙手術 (Extraction)',
  IMPLANT = '人工植牙 (Implant)',
  ORTHO = '齒顎矯正 (Orthodontics)',
  FILLING = '蛀牙填補 (Restorative)',
  WHITENING = '牙齒美白 (Whitening)'
}

export enum CalendarProvider {
  GOOGLE = 'Google Calendar',
  OUTLOOK = 'Outlook',
  LOCAL = 'Local System'
}

export interface Clinic {
  id: string;
  name: string;
  address: string;
}

export interface Doctor {
  id: string;
  name: string;
  clinicId: string;
  calendarId: string; // ID for the connected Google Calendar
  provider: CalendarProvider;
  color: string; // Display color in UI
  avatar: string;
  isConnected: boolean;
  lastSyncedAt?: string; // ISO String
}

export interface Appointment {
  id: string;
  doctorId: string;
  patientName: string;
  patientPhone: string;
  treatmentType: TreatmentType;
  startTime: string; // ISO String
  endTime: string; // ISO String
  notes: string;
  status: 'confirmed' | 'pending' | 'cancelled' | 'completed';
  source?: 'local' | 'google';
  googleEventId?: string;
}

export interface AnalyticsSummary {
  totalAppointments: number;
  busiestDoctorName: string;
  topTreatment: string;
  revenueEstimate: number;
  aiAnalysis: string;
}