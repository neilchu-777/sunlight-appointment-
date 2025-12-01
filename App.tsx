import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import CalendarView from './components/CalendarView';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import SettingsView from './components/SettingsView';
import { MOCK_CLINICS, MOCK_DOCTORS, MOCK_APPOINTMENTS } from './constants';
import { Clinic, Doctor, Appointment } from './types';
import { fetchGoogleCalendarEvents, mockConnectClinicAccount } from './services/mockCalendarService';
import { RefreshCw } from 'lucide-react';

const App: React.FC = () => {
  // Global State
  const [currentView, setCurrentView] = useState<'calendar' | 'analytics' | 'settings'>('calendar');
  const [clinics] = useState<Clinic[]>(MOCK_CLINICS);
  const [doctors, setDoctors] = useState<Doctor[]>(MOCK_DOCTORS);
  const [appointments, setAppointments] = useState<Appointment[]>(MOCK_APPOINTMENTS);
  const [selectedClinicId, setSelectedClinicId] = useState<string | 'all'>('all');
  const [isSyncing, setIsSyncing] = useState(false);

  // Toggle Doctor Google Connection status
  const toggleDoctorConnection = (doctorId: string) => {
    setDoctors(prev => prev.map(d => {
        if (d.id === doctorId) {
            return { 
                ...d, 
                isConnected: !d.isConnected,
                lastSyncedAt: !d.isConnected ? new Date().toISOString() : d.lastSyncedAt
            };
        }
        return d;
    }));
  };

  // Remove a doctor/calendar
  const handleRemoveDoctor = (doctorId: string) => {
      setDoctors(prev => prev.filter(d => d.id !== doctorId));
      // Optionally remove appointments for this doctor too
      setAppointments(prev => prev.filter(a => a.doctorId !== doctorId));
  };

  // Handle adding a new Clinic Google Account
  const handleAddClinicAccount = async (email: string) => {
      try {
          setIsSyncing(true);
          
          // Pass the email to the mock service to simulate finding calendars for that account
          const newDoctors = await mockConnectClinicAccount('c1', email);
          
          setDoctors(prev => [...prev, ...newDoctors]);

          // Automatically fetch appointments for the new doctors immediately
          const promises = newDoctors.map(doc => fetchGoogleCalendarEvents(doc));
          const results = await Promise.all(promises);
          const newGoogleAppointments = results.flat();
          
          setAppointments(prev => [...prev, ...newGoogleAppointments]);
          
          setIsSyncing(false);
          
          // Notify and switch view
          setTimeout(() => {
            alert(`成功連結帳號 ${email}！\n已自動匯入 ${newDoctors.length} 個醫師日曆並同步 ${newGoogleAppointments.length} 筆約診。`);
            setCurrentView('calendar');
          }, 100);
          
      } catch (error) {
          console.error("Failed to connect account", error);
          alert("連結失敗，請重試");
          setIsSyncing(false);
      }
  };

  // Simulate syncing all connected calendars
  const handleSync = async () => {
    setIsSyncing(true);
    
    // Find connected doctors
    const connectedDoctors = doctors.filter(d => d.isConnected);
    
    try {
        const promises = connectedDoctors.map(doc => fetchGoogleCalendarEvents(doc));
        const results = await Promise.all(promises);
        
        // Flatten results
        const newGoogleAppointments = results.flat();
        
        setAppointments(prev => {
            // Remove old google appointments to prevent duplicates, keep local ones
            const localApps = prev.filter(a => a.source !== 'google');
            return [...localApps, ...newGoogleAppointments];
        });

        // Update last synced timestamps
        setDoctors(prev => prev.map(d => 
            d.isConnected ? { ...d, lastSyncedAt: new Date().toISOString() } : d
        ));

    } catch (error) {
        console.error("Sync failed", error);
        alert("同步失敗，請檢查網路連線");
    } finally {
        setIsSyncing(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Sidebar Navigation */}
      <Sidebar currentView={currentView} setCurrentView={setCurrentView} />

      {/* Main Content Area */}
      <main className="flex-1 md:ml-64 p-4 md:p-8 transition-all duration-300">
        
        {/* Top Header - Context Info */}
        <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
            <div>
                <h1 className="text-2xl md:text-3xl font-bold text-slate-900 flex items-center">
                    {currentView === 'calendar' && '約診日曆'}
                    {currentView === 'analytics' && '營運分析'}
                    {currentView === 'settings' && '系統設定'}
                    {isSyncing && <RefreshCw className="ml-3 w-5 h-5 text-indigo-500 animate-spin" />}
                </h1>
                <p className="text-slate-500 mt-2">
                    {currentView === 'calendar' && '管理診所醫師行程與病患預約'}
                    {currentView === 'analytics' && 'AI 輔助診所營運數據洞察'}
                    {currentView === 'settings' && '連結 Google Calendar 與醫師帳號管理'}
                </p>
            </div>
            {/* Show Clinic filter on Analytics view as well via props, but can duplicate here for general context if needed */}
            {currentView === 'analytics' && (
                <div className="flex items-center gap-3 w-full md:w-auto">
                    <span className="text-sm font-medium text-slate-500 whitespace-nowrap hidden md:inline">分析範圍:</span>
                    <select
                        value={selectedClinicId}
                        onChange={(e) => setSelectedClinicId(e.target.value)}
                        className="flex-1 md:flex-none appearance-none bg-white border border-slate-300 text-slate-700 py-2 px-4 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm min-w-[200px]"
                    >
                        <option value="all">所有分院數據</option>
                        {clinics.map(c => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                    </select>
                </div>
            )}
        </div>

        {/* View Content */}
        <div className="h-[calc(100vh-12rem)] min-h-[500px]">
            {currentView === 'calendar' && (
                <CalendarView
                    doctors={doctors}
                    appointments={appointments}
                    clinics={clinics}
                    selectedClinicId={selectedClinicId}
                    setSelectedClinicId={setSelectedClinicId}
                />
            )}
            
            {currentView === 'analytics' && (
                <AnalyticsDashboard
                    doctors={doctors}
                    appointments={appointments}
                    clinics={clinics}
                    selectedClinicId={selectedClinicId}
                />
            )}

            {currentView === 'settings' && (
                <SettingsView 
                    doctors={doctors} 
                    onToggleConnection={toggleDoctorConnection}
                    onSync={handleSync}
                    onAddClinicAccount={handleAddClinicAccount}
                    onRemoveDoctor={handleRemoveDoctor}
                    isSyncing={isSyncing}
                />
            )}
        </div>
      </main>
    </div>
  );
};

export default App;