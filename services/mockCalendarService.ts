import { Appointment, Doctor, TreatmentType, CalendarProvider } from '../types';

// Dental specific keywords for generating realistic random data
const PATIENT_NAMES = ['陳', '林', '黃', '張', '李', '王', '吳', '劉', '蔡', '楊'];
const FIRST_NAMES = ['怡君', '雅婷', '冠宇', '豪', '淑芬', '志明', '家豪', '雅雯', '承恩', '欣怡'];

const DENTAL_PROCEDURES = [
  { type: TreatmentType.CHECKUP, title: '定期回診', duration: 30 },
  { type: TreatmentType.SCALING, title: '全口洗牙', duration: 30 },
  { type: TreatmentType.ROOT_CANAL, title: '根管治療(顯微)', duration: 60 },
  { type: TreatmentType.EXTRACTION, title: '智齒拔除手術', duration: 45 },
  { type: TreatmentType.IMPLANT, title: '植牙二階手術', duration: 90 },
  { type: TreatmentType.ORTHO, title: '隱適美評估', duration: 60 },
  { type: TreatmentType.WHITENING, title: '冷光美白', duration: 60 },
  { type: TreatmentType.FILLING, title: '樹脂補牙', duration: 30 },
];

const getRandomItem = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

// Generate a random phone number
const getRandomPhone = () => `09${Math.floor(Math.random() * 90000000 + 10000000)}`;

// Simulate fetching events from Google Calendar API
export const fetchGoogleCalendarEvents = async (doctor: Doctor): Promise<Appointment[]> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 1000));

  const newAppointments: Appointment[] = [];
  const numberOfEvents = Math.floor(Math.random() * 5) + 2; // Generate 2-6 events per doctor

  const today = new Date();
  
  for (let i = 0; i < numberOfEvents; i++) {
    const procedure = getRandomItem(DENTAL_PROCEDURES);
    const patientName = `${getRandomItem(PATIENT_NAMES)}${getRandomItem(FIRST_NAMES)}`;
    
    // Randomize time between 9 AM and 5 PM
    const hour = 9 + Math.floor(Math.random() * 8); 
    const start = new Date(today);
    start.setHours(hour, procedure.duration === 30 && Math.random() > 0.5 ? 30 : 0, 0, 0);
    
    // If it's already past today, maybe schedule for tomorrow or yesterday for variety
    const dayOffset = Math.floor(Math.random() * 3) - 1; // -1, 0, 1
    start.setDate(start.getDate() + dayOffset);

    const end = new Date(start.getTime() + procedure.duration * 60000);

    newAppointments.push({
      id: `google-${doctor.id}-${Date.now()}-${i}`,
      doctorId: doctor.id,
      patientName: patientName,
      patientPhone: getRandomPhone(),
      treatmentType: procedure.type,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      notes: `[Google Calendar] ${procedure.title} - ${patientName}`,
      status: 'confirmed',
      source: 'google',
      googleEventId: `evt_${Math.random().toString(36).substr(2, 9)}`
    });
  }

  return newAppointments;
};

// Simulate connecting a Clinic Google Account and discovering calendars
export const mockConnectClinicAccount = async (clinicId: string, emailPrefix: string = 'clinic'): Promise<Doctor[]> => {
  // Simulate OAuth popup and API latency
  await new Promise(resolve => setTimeout(resolve, 2000));

  const emailDomain = emailPrefix.split('@')[1] || 'gmail.com';
  const prefix = emailPrefix.split('@')[0];

  const NEW_DETECTED_CALENDARS = [
    { name: '吳佩慈 醫師 (兒童牙科)', id: `${prefix}.pediatric`, color: 'bg-pink-100 border-pink-300 text-pink-700' },
    { name: '楊宗翰 醫師 (口腔外科)', id: `${prefix}.surgery`, color: 'bg-slate-100 border-slate-300 text-slate-700' },
    { name: '趙敏 醫師 (牙周病科)', id: `${prefix}.perio`, color: 'bg-teal-100 border-teal-300 text-teal-700' }
  ];

  // Return new doctor objects derived from "calendars" found in the account
  return NEW_DETECTED_CALENDARS.map((cal, index) => ({
    id: `new_doc_${Date.now()}_${index}`,
    name: cal.name,
    clinicId: clinicId,
    calendarId: `${cal.id}@${emailDomain}`,
    provider: CalendarProvider.GOOGLE,
    color: cal.color,
    avatar: `https://picsum.photos/100/100?random=${Date.now() + index}`,
    isConnected: true,
    lastSyncedAt: new Date().toISOString()
  }));
};