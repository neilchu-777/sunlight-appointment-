import { GoogleGenAI, Type } from '@google/genai';
import { Appointment, Doctor, Clinic } from '../types';

// Helper to safely get API Key
const getApiKey = (): string => {
  return process.env.API_KEY || '';
};

// Analyze Schedule function
export const analyzeClinicSchedule = async (
  clinicId: string | 'all',
  doctors: Doctor[],
  appointments: Appointment[],
  clinics: Clinic[]
): Promise<string> => {
  const apiKey = getApiKey();
  if (!apiKey) {
    return "請設定 API Key 以啟用 AI 分析功能。";
  }

  const ai = new GoogleGenAI({ apiKey });

  // Filter data based on scope
  const targetAppointments = clinicId === 'all' 
    ? appointments 
    : appointments.filter(apt => {
        const doc = doctors.find(d => d.id === apt.doctorId);
        return doc && doc.clinicId === clinicId;
      });

  const targetDoctors = clinicId === 'all' 
    ? doctors 
    : doctors.filter(d => d.clinicId === clinicId);
  
  const clinicName = clinicId === 'all' ? "所有分院" : clinics.find(c => c.id === clinicId)?.name;

  // Prepare context for Gemini
  const dataContext = JSON.stringify({
    clinic: clinicName,
    doctorCount: targetDoctors.length,
    appointmentCount: targetAppointments.length,
    appointments: targetAppointments.map(a => ({
      type: a.treatmentType,
      durationMinutes: (new Date(a.endTime).getTime() - new Date(a.startTime).getTime()) / 60000,
      doctor: targetDoctors.find(d => d.id === a.doctorId)?.name
    }))
  });

  const prompt = `
    你是一位專業的牙科診所營運顧問。請分析以下 JSON 格式的約診數據。
    
    數據內容：
    ${dataContext}
    
    請以繁體中文 (台灣用語) 提供一份簡潔的分析報告 (不超過 250 字)，重點包含：
    1. 最熱門的診療項目 (Treatment Types)。
    2. 醫師工作量分配情形。
    3. 給診所管理者的營運建議 (例如：是否需要增加特定項目的設備或人力)。
    
    請使用專業、客觀的語氣。不要使用 Markdown 標題語法 (#)，直接分點敘述即可。
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 } // Flash model usually doesn't need high thinking budget for summaries
      }
    });

    return response.text || "無法產生分析報告。";
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return "AI 分析服務暫時無法使用，請稍後再試。";
  }
};
