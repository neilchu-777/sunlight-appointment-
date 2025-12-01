import React from 'react';
import { Calendar, BarChart2, Settings, Users, Activity } from 'lucide-react';

interface SidebarProps {
  currentView: 'calendar' | 'analytics' | 'settings';
  setCurrentView: (view: 'calendar' | 'analytics' | 'settings') => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setCurrentView }) => {
  const menuItems = [
    { id: 'calendar', label: '約診日曆', icon: Calendar },
    { id: 'analytics', label: '營運分析', icon: BarChart2 },
    { id: 'settings', label: '日曆連結設定', icon: Settings },
  ];

  return (
    <div className="h-screen w-20 md:w-64 bg-white border-r border-slate-200 flex flex-col fixed left-0 top-0 z-20 transition-all duration-300">
      <div className="h-16 flex items-center justify-center md:justify-start md:px-6 border-b border-slate-100">
        <Activity className="w-8 h-8 text-indigo-600" />
        <span className="ml-3 font-bold text-xl text-slate-800 hidden md:block">DentalSync</span>
      </div>

      <nav className="flex-1 py-6 space-y-2 px-3">
        {menuItems.map((item) => {
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id as any)}
              className={`w-full flex items-center justify-center md:justify-start px-3 py-3 rounded-xl transition-colors duration-200 ${
                isActive
                  ? 'bg-indigo-50 text-indigo-600'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700'
              }`}
            >
              <item.icon className={`w-6 h-6 ${isActive ? 'stroke-2' : 'stroke-1.5'}`} />
              <span className={`ml-3 font-medium hidden md:block ${isActive ? 'font-semibold' : ''}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-100">
        <div className="flex items-center justify-center md:justify-start p-2 rounded-lg bg-slate-50">
          <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs">
            Admin
          </div>
          <div className="ml-3 hidden md:block">
            <p className="text-sm font-medium text-slate-700">診所管理員</p>
            <p className="text-xs text-slate-500">admin@dentalsync.ai</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
