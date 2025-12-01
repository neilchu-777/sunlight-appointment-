import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Sparkles, Activity, TrendingUp, DollarSign } from 'lucide-react';
import { Doctor, Appointment, Clinic, TreatmentType } from '../types';
import { analyzeClinicSchedule } from '../services/geminiService';
import { TreatmentColors } from '../constants';

interface AnalyticsDashboardProps {
  doctors: Doctor[];
  appointments: Appointment[];
  clinics: Clinic[];
  selectedClinicId: string | 'all';
}

const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  doctors,
  appointments,
  clinics,
  selectedClinicId
}) => {
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [isLoadingAi, setIsLoadingAi] = useState<boolean>(false);

  // Filter Data
  const filteredAppointments = selectedClinicId === 'all'
    ? appointments
    : appointments.filter(apt => {
      const doc = doctors.find(d => d.id === apt.doctorId);
      return doc && doc.clinicId === selectedClinicId;
    });

  // Prepare Chart Data: Treatment Type Distribution
  const treatmentData = Object.values(TreatmentType).map(type => {
    return {
      name: type.split('(')[0],
      count: filteredAppointments.filter(a => a.treatmentType === type).length,
      fill: TreatmentColors[type]
    };
  }).filter(d => d.count > 0);

  // Prepare Chart Data: Appointments per Doctor
  const doctorData = (selectedClinicId === 'all' ? doctors : doctors.filter(d => d.clinicId === selectedClinicId))
    .map(doc => ({
      name: doc.name.split(' ')[0], // First part of name
      appointments: filteredAppointments.filter(a => a.doctorId === doc.id).length
    }));

  const handleRunAnalysis = async () => {
    setIsLoadingAi(true);
    const result = await analyzeClinicSchedule(selectedClinicId, doctors, appointments, clinics);
    setAiAnalysis(result);
    setIsLoadingAi(false);
  };

  useEffect(() => {
    // Optional: Auto-run on mount or manually trigger to save API calls
    // handleRunAnalysis();
  }, [selectedClinicId]);

  return (
    <div className="space-y-6 pb-10">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center">
          <div className="p-3 bg-indigo-100 rounded-full text-indigo-600">
            <Activity className="w-6 h-6" />
          </div>
          <div className="ml-4">
            <p className="text-sm text-slate-500 font-medium">本月總約診數</p>
            <p className="text-2xl font-bold text-slate-800">{filteredAppointments.length}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center">
          <div className="p-3 bg-emerald-100 rounded-full text-emerald-600">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div className="ml-4">
            <p className="text-sm text-slate-500 font-medium">完診率</p>
            <p className="text-2xl font-bold text-slate-800">92%</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center">
          <div className="p-3 bg-amber-100 rounded-full text-amber-600">
            <DollarSign className="w-6 h-6" />
          </div>
          <div className="ml-4">
            <p className="text-sm text-slate-500 font-medium">預估營收貢獻</p>
            <p className="text-2xl font-bold text-slate-800">NT$ {(filteredAppointments.length * 2500).toLocaleString()}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Charts Area */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Treatment Distribution */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-800 mb-6">診療項目分佈</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={treatmentData} layout="vertical" margin={{ left: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="name" width={100} tick={{fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    cursor={{fill: '#f1f5f9'}}
                  />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={20}>
                    {treatmentData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Doctor Workload */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
            <h3 className="text-lg font-bold text-slate-800 mb-6">醫師約診量統計</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={doctorData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip cursor={{fill: '#f1f5f9'}} contentStyle={{ borderRadius: '8px' }}/>
                  <Bar dataKey="appointments" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* AI Insight Column */}
        <div className="lg:col-span-1">
          <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl p-6 text-white h-full relative overflow-hidden">
             {/* Decorative background elements */}
             <div className="absolute top-0 right-0 -mt-4 -mr-4 w-24 h-24 bg-white opacity-10 rounded-full blur-2xl"></div>
             <div className="absolute bottom-0 left-0 -mb-4 -ml-4 w-32 h-32 bg-purple-400 opacity-20 rounded-full blur-2xl"></div>

            <div className="relative z-10 flex flex-col h-full">
              <div className="flex items-center mb-4">
                <Sparkles className="w-6 h-6 text-amber-300 mr-2" />
                <h3 className="text-xl font-bold">Gemini 智慧診務顧問</h3>
              </div>
              
              <div className="flex-1 bg-white/10 rounded-xl p-4 backdrop-blur-sm overflow-y-auto mb-4 border border-white/10 text-sm leading-relaxed text-indigo-50">
                {aiAnalysis ? (
                  <div className="whitespace-pre-wrap">{aiAnalysis}</div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-center opacity-80">
                    <p>點擊下方按鈕開始分析目前診所的約診數據趨勢。</p>
                  </div>
                )}
              </div>

              <button
                onClick={handleRunAnalysis}
                disabled={isLoadingAi}
                className={`w-full py-3 rounded-xl font-bold shadow-lg flex items-center justify-center transition-all ${
                  isLoadingAi 
                    ? 'bg-white/20 cursor-not-allowed' 
                    : 'bg-white text-indigo-600 hover:bg-indigo-50'
                }`}
              >
                {isLoadingAi ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-indigo-600 border-t-transparent mr-2"></div>
                    分析中...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    {aiAnalysis ? '重新分析' : '開始分析'}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
