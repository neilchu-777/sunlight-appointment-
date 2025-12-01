import { Clinic, Doctor, Appointment, TreatmentType, CalendarProvider } from './types';
import React from 'react';

// Mock Clinics
export const MOCK_CLINICS: Clinic[] = [
  { id: 'c1', name: '卓越牙醫診所 (台北總院)', address: '台北市大安區信義路二段' },
  { id: 'c2', name: '卓越牙醫診所 (板橋分院)', address: '新北市板橋區文化路' }
];

// Mock Doctors
export const MOCK_DOCTORS: Doctor[] = [
  { 
    id: 'd1', 
    name: '林志豪 醫師', 
    clinicId: 'c1', 
    calendarId: 'lin.dr@gmail.com', 
    provider: CalendarProvider.GOOGLE, 
    color: 'bg-blue-100 border-blue-300 text-blue-700',
    avatar: 'https://picsum.photos/100/100?random=1',
    isConnected: true,
    lastSyncedAt: new Date().toISOString()
  },
  { 
    id: 'd2', 
    name: '陳怡君 醫師', 
    clinicId: 'c1', 
    calendarId: 'chen.dentist@gmail.com', 
    provider: CalendarProvider.GOOGLE, 
    color: 'bg-emerald-100 border-emerald-300 text-emerald-700',
    avatar: 'https://picsum.photos/100/100?random=2',
    isConnected: true,
    lastSyncedAt: new Date().toISOString()
  },
  { 
    id: 'd3', 
    name: '王大明 醫師', 
    clinicId: 'c2', 
    calendarId: 'wang.ortho@gmail.com', 
    provider: CalendarProvider.GOOGLE, 
    color: 'bg-purple-100 border-purple-300 text-purple-700',
    avatar: 'https://picsum.photos/100/100?random=3',
    isConnected: false
  },
  { 
    id: 'd4', 
    name: '張美玲 醫師', 
    clinicId: 'c2', 
    calendarId: 'chang.perio@gmail.com', 
    provider: CalendarProvider.GOOGLE, 
    color: 'bg-amber-100 border-amber-300 text-amber-700',
    avatar: 'https://picsum.photos/100/100?random=4',
    isConnected: true,
    lastSyncedAt: new Date().toISOString()
  }
];

// Helper to generate dates relative to today
const getTodayAt = (hour: number, minute: number = 0, addDays: number = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + addDays);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
};

// Mock Appointments
export const MOCK_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt1',
    doctorId: 'd1',
    patientName: '李小美',
    patientPhone: '0912345678',
    treatmentType: TreatmentType.IMPLANT,
    startTime: getTodayAt(9, 30),
    endTime: getTodayAt(11, 0),
    notes: '左下臼齒植牙一階手術',
    status: 'confirmed',
    source: 'local'
  },
  {
    id: 'apt2',
    doctorId: 'd1',
    patientName: '張志明',
    patientPhone: '0987654321',
    treatmentType: TreatmentType.CHECKUP,
    startTime: getTodayAt(11, 30),
    endTime: getTodayAt(12, 0),
    notes: '半年定期檢查',
    status: 'completed',
    source: 'local'
  },
  {
    id: 'apt3',
    doctorId: 'd2',
    patientName: '王曉華',
    patientPhone: '0911223344',
    treatmentType: TreatmentType.ROOT_CANAL,
    startTime: getTodayAt(10, 0),
    endTime: getTodayAt(11, 30),
    notes: '右上犬齒顯微根管',
    status: 'confirmed',
    source: 'local'
  },
  {
    id: 'apt4',
    doctorId: 'd2',
    patientName: '陳大文',
    patientPhone: '0922334455',
    treatmentType: TreatmentType.SCALING,
    startTime: getTodayAt(14, 0),
    endTime: getTodayAt(14, 30),
    notes: '洗牙與衛教',
    status: 'confirmed',
    source: 'local'
  },
  {
    id: 'apt5',
    doctorId: 'd4',
    patientName: '劉德華',
    patientPhone: '0933445566',
    treatmentType: TreatmentType.ORTHO,
    startTime: getTodayAt(15, 0, 1), // Tomorrow
    endTime: getTodayAt(16, 0, 1),
    notes: '隱適美回診',
    status: 'pending',
    source: 'local'
  }
];

export const TreatmentColors: Record<TreatmentType, string> = {
  [TreatmentType.CHECKUP]: '#3b82f6', // blue
  [TreatmentType.SCALING]: '#10b981', // emerald
  [TreatmentType.ROOT_CANAL]: '#ef4444', // red
  [TreatmentType.EXTRACTION]: '#f59e0b', // amber
  [TreatmentType.IMPLANT]: '#8b5cf6', // purple
  [TreatmentType.ORTHO]: '#ec4899', // pink
  [TreatmentType.FILLING]: '#6366f1', // indigo
  [TreatmentType.WHITENING]: '#06b6d4', // cyan
};