import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Clock, MapPin, User, Plus, Cloud } from 'lucide-react';
import { Doctor, Appointment, Clinic } from '../types';
import { TreatmentColors } from '../constants';

interface CalendarViewProps {
  doctors: Doctor[];
  appointments: Appointment[];
  clinics: Clinic[];
  selectedClinicId: string | 'all';
  setSelectedClinicId: (id: string | 'all') => void;
}

const CalendarView: React.FC<CalendarViewProps> = ({
  doctors,
  appointments,
  clinics,
  selectedClinicId,
  setSelectedClinicId,
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  // Helper to format time
  const formatTime = (isoString: string) => {
    return new Date(isoString).toLocaleTimeString('zh-TW', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  };

  // Filter doctors based on clinic selection
  const visibleDoctors = selectedClinicId === 'all'
    ? doctors
    : doctors.filter(d => d.clinicId === selectedClinicId);

  // Filter appointments for the current day and visible doctors
  const dailyAppointments = appointments.filter(apt => {
    const aptDate = new Date(apt.startTime);
    return (
      aptDate.getDate() === currentDate.getDate() &&
      aptDate.getMonth() === currentDate.getMonth() &&
      aptDate.getFullYear() === currentDate.getFullYear() &&
      visibleDoctors.some(d => d.id === apt.doctorId)
    );
  });

  const handlePrevDay = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() - 1);
    setCurrentDate(newDate);
  };

  const handleNextDay = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + 1);
    setCurrentDate(newDate);
  };

  // Generate time slots (9:00 to 18:00)
  const timeSlots = Array.from({ length: 9 }, (_, i) => i + 9);

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Header Controls */}
      <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-4 bg-white sticky top-0 z-10">
        <div className="flex items-center space-x-4">
          <div className="flex items-center bg-slate-100 rounded-lg p-1">
            <button onClick={handlePrevDay} className="p-1 hover:bg-white rounded-md transition-all shadow-sm">
              <ChevronLeft className="w-5 h-5 text-slate-600" />
            </button>
            <span className="px-4 font-semibold text-slate-700">
              {currentDate.toLocaleDateString('zh-TW', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' })}
            </span>
            <button onClick={handleNextDay} className="p-1 hover:bg-white rounded-md transition-all shadow-sm">
              <ChevronRight className="w-5 h-5 text-slate-600" />
            </button>
          </div>
          <button 
            onClick={() => setCurrentDate(new Date())}
            className="text-sm text-indigo-600 font-medium hover:bg-indigo-50 px-3 py-1.5 rounded-md transition-colors"
          >
            回到今天
          </button>
        </div>

        <div className="flex items-center space-x-3">
          <div className="relative">
            <select
              value={selectedClinicId}
              onChange={(e) => setSelectedClinicId(e.target.value)}
              className="appearance-none bg-white border border-slate-300 text-slate-700 py-2 pl-4 pr-8 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 font-medium"
            >
              <option value="all">顯示所有分院</option>
              {clinics.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
              <MapPin className="w-4 h-4" />
            </div>
          </div>
          <button className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors flex items-center shadow-sm shadow-indigo-200">
            <Plus className="w-4 h-4 mr-1.5" />
            新增約診
          </button>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="flex-1 overflow-auto relative scrollbar-hide">
        <div className="flex min-w-[800px]">
          {/* Time Column */}
          <div className="w-16 flex-shrink-0 bg-slate-50 border-r border-slate-200 sticky left-0 z-20">
            <div className="h-16 border-b border-slate-200 bg-slate-50 sticky top-0 z-30"></div> {/* Corner spacer */}
            {timeSlots.map(hour => (
              <div key={hour} className="h-32 border-b border-slate-200 text-xs text-slate-400 font-medium text-center pt-2 relative">
                <span className="bg-slate-50 px-1 -mt-5 inline-block">{hour}:00</span>
              </div>
            ))}
          </div>

          {/* Doctor Columns */}
          <div className="flex flex-1">
            {visibleDoctors.map(doctor => (
              <div key={doctor.id} className="flex-1 min-w-[200px] border-r border-slate-200 relative bg-white">
                {/* Doctor Header */}
                <div className="h-16 sticky top-0 z-10 bg-white border-b border-slate-200 px-3 flex items-center justify-between shadow-sm">
                  <div className="flex items-center">
                    <img src={doctor.avatar} alt={doctor.name} className="w-8 h-8 rounded-full border border-slate-200" />
                    <div className="ml-2">
                      <p className="text-sm font-bold text-slate-800">{doctor.name}</p>
                      <div className="flex items-center mt-0.5">
                        <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${doctor.isConnected ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
                        <span className="text-[10px] text-slate-500">
                            {doctor.isConnected ? 'Google 連線中' : '未連線'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Time Grid Lines */}
                {timeSlots.map(hour => (
                  <div key={hour} className="h-32 border-b border-slate-100 box-border"></div>
                ))}

                {/* Appointments Overlay */}
                {dailyAppointments
                  .filter(apt => apt.doctorId === doctor.id)
                  .map(apt => {
                    const start = new Date(apt.startTime);
                    const end = new Date(apt.endTime);
                    const startHour = start.getHours();
                    const startMin = start.getMinutes();
                    const durationMins = (end.getTime() - start.getTime()) / 60000;
                    
                    // Calculate positioning (9:00 starts at 0px, 1 hour = 128px height)
                    const topOffset = ((startHour - 9) * 128) + (startMin * (128/60));
                    const height = durationMins * (128/60);

                    return (
                      <div
                        key={apt.id}
                        className="absolute left-1 right-1 rounded-md p-2 shadow-sm border-l-4 cursor-pointer hover:brightness-95 transition-all group overflow-hidden"
                        style={{
                          top: `${topOffset}px`,
                          height: `${height}px`,
                          backgroundColor: `${TreatmentColors[apt.treatmentType]}15`, // 15% opacity hex
                          borderLeftColor: TreatmentColors[apt.treatmentType]
                        }}
                      >
                        <div className="flex justify-between items-start">
                          <span className="text-xs font-bold text-slate-700 truncate">{apt.patientName}</span>
                          {apt.source === 'google' && (
                              <Cloud className="w-3 h-3 text-slate-400" />
                          )}
                        </div>
                        <div className="text-[10px] font-medium mt-0.5 truncate" style={{color: TreatmentColors[apt.treatmentType]}}>
                           {apt.treatmentType.split('(')[0]}
                        </div>
                        <div className="text-[10px] text-slate-500 mt-1 line-clamp-2 leading-tight group-hover:line-clamp-none">
                          {apt.notes}
                        </div>
                      </div>
                    );
                  })}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarView;