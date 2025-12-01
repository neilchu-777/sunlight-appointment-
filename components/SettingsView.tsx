import React, { useState } from 'react';
import { Doctor } from '../types';
import { Check, RefreshCw, Trash2, Calendar, Link, AlertCircle, CloudLightning, X, Shield } from 'lucide-react';

interface SettingsViewProps {
  doctors: Doctor[];
  onToggleConnection: (doctorId: string) => void;
  onSync: () => void;
  onAddClinicAccount: (email: string) => Promise<void>;
  onRemoveDoctor: (doctorId: string) => void;
  isSyncing: boolean;
}

const SettingsView: React.FC<SettingsViewProps> = ({ 
  doctors, 
  onToggleConnection, 
  onSync, 
  onAddClinicAccount,
  onRemoveDoctor,
  isSyncing 
}) => {
  const [showAuthModal, setShowAuthModal] = useState<string | null>(null);
  const [isConnectingAccount, setIsConnectingAccount] = useState(false);
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [emailInput, setEmailInput] = useState('');

  const handleConnectClick = (doctorId: string) => {
    // Simulate an OAuth flow for individual reconnect
    setShowAuthModal(doctorId);
    setTimeout(() => {
      onToggleConnection(doctorId);
      setShowAuthModal(null);
    }, 1500);
  };

  const handleConfirmConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput) return;

    setShowConnectModal(false);
    setIsConnectingAccount(true);
    await onAddClinicAccount(emailInput);
    setIsConnectingAccount(false);
    setEmailInput('');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-10 relative">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
                <h2 className="text-xl font-bold text-slate-800">Google 日曆整合設定</h2>
                <p className="text-slate-500 text-sm mt-1">連結診所官方帳號，自動匯入該帳號下的所有醫師日曆</p>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={onSync}
                disabled={isSyncing}
                className={`flex items-center px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors ${isSyncing ? 'opacity-70 cursor-not-allowed' : ''}`}
              >
                  <RefreshCw className={`w-4 h-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
                  {isSyncing ? '同步中...' : '同步所有日曆'}
              </button>
              <button 
                onClick={() => setShowConnectModal(true)}
                disabled={isConnectingAccount}
                className={`flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200 ${isConnectingAccount ? 'opacity-70 cursor-not-allowed' : ''}`}
              >
                  {isConnectingAccount ? (
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <CloudLightning className="w-4 h-4 mr-2" />
                  )}
                  {isConnectingAccount ? '偵測日曆中...' : '連結診所 Google 帳號'}
              </button>
            </div>
        </div>
        
        {doctors.length === 0 ? (
           <div className="p-12 text-center flex flex-col items-center">
              <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                  <Calendar className="w-8 h-8 text-slate-400" />
              </div>
              <h3 className="text-lg font-medium text-slate-700">尚未連結任何日曆</h3>
              <p className="text-slate-500 mt-2 max-w-sm">
                  請點擊右上角「連結診所 Google 帳號」按鈕，系統將自動掃描並匯入該帳號下的醫師行程表。
              </p>
           </div>
        ) : (
          <div className="divide-y divide-slate-100">
              {doctors.map(doctor => (
                  <div key={doctor.id} className="p-6 flex flex-col md:flex-row items-start md:items-center justify-between hover:bg-slate-50 transition-colors gap-4">
                      <div className="flex items-center">
                          <div className="relative">
                              <img src={doctor.avatar} alt={doctor.name} className="w-12 h-12 rounded-full border border-slate-200" />
                              <div className={`absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-white ${doctor.isConnected ? 'bg-emerald-500' : 'bg-slate-300'}`}></div>
                          </div>
                          <div className="ml-4">
                              <h3 className="text-base font-bold text-slate-800">{doctor.name}</h3>
                              <div className="flex items-center text-sm text-slate-500 mt-0.5">
                                  <Calendar className="w-3.5 h-3.5 mr-1.5" />
                                  <span>{doctor.calendarId}</span>
                              </div>
                              {doctor.lastSyncedAt && doctor.isConnected && (
                                  <p className="text-xs text-slate-400 mt-1">上次同步: {new Date(doctor.lastSyncedAt).toLocaleString('zh-TW')}</p>
                              )}
                          </div>
                      </div>

                      <div className="flex items-center space-x-3 w-full md:w-auto">
                          {doctor.isConnected ? (
                              <>
                                  <div className="flex items-center px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-sm font-medium border border-emerald-100">
                                      <Check className="w-4 h-4 mr-1.5" />
                                      已連結
                                  </div>
                              </>
                          ) : (
                              <button 
                                  onClick={() => handleConnectClick(doctor.id)}
                                  disabled={!!showAuthModal}
                                  className="flex items-center px-3 py-1.5 bg-white text-indigo-600 rounded-lg text-sm font-medium border border-indigo-200 hover:bg-indigo-50 transition-colors"
                              >
                                  {showAuthModal === doctor.id ? (
                                    <RefreshCw className="w-4 h-4 mr-1.5 animate-spin" />
                                  ) : (
                                    <Link className="w-4 h-4 mr-1.5" />
                                  )}
                                  {showAuthModal === doctor.id ? '重新授權...' : '重新連結'}
                              </button>
                          )}
                          <button 
                            onClick={() => {
                                if(window.confirm(`確定要移除 ${doctor.name} 的日曆連結嗎？`)) {
                                    onRemoveDoctor(doctor.id);
                                }
                            }}
                            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors ml-auto md:ml-0" 
                            title="移除此日曆"
                          >
                              <Trash2 className="w-5 h-5" />
                          </button>
                      </div>
                  </div>
              ))}
          </div>
        )}
        <div className="p-4 bg-slate-50 text-center border-t border-slate-100">
            <p className="text-xs text-slate-500">
                需要協助嗎？請參考 <a href="#" className="text-indigo-600 hover:underline">整合說明文件</a> 或聯繫技術支援。
            </p>
        </div>
      </div>

      <div className="bg-blue-50 border border-blue-100 rounded-xl p-6 flex items-start">
          <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 mr-3 flex-shrink-0" />
          <div>
            <h3 className="text-lg font-bold text-blue-900 mb-2">Google 日曆整合說明</h3>
            <p className="text-sm text-blue-800 leading-relaxed mb-2">
                DentalSync 支援直接連結診所的 Google Workspace 或共用帳號：
            </p>
            <ul className="list-disc list-inside text-sm text-blue-800 space-y-1 ml-1">
                <li>點擊「連結診所 Google 帳號」並登入您的診所管理帳號。</li>
                <li>系統會自動偵測該帳號下的所有日曆（包含「我的日曆」與「其他日曆」）。</li>
                <li>系統會自動將偵測到的日曆建立為對應的醫師行程表。</li>
                <li>您可以隨時在約診日曆中切換檢視個別醫師的行程。</li>
            </ul>
          </div>
      </div>

      {/* Mock Connect Modal */}
      {showConnectModal && (
        <div className="fixed inset-0 bg-slate-900/40 flex items-center justify-center z-50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-lg shadow-2xl w-full max-w-[400px] overflow-hidden animate-in fade-in zoom-in duration-200 font-sans">
                {/* Google-like Header */}
                <div className="px-6 pt-6 pb-2 text-center">
                    <div className="flex justify-center mb-4">
                       {/* Google G Logo SVG approximation */}
                       <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="w-10 h-10 block">
                            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                        </svg>
                    </div>
                    <h3 className="text-xl font-medium text-slate-800">登入 Google 帳號</h3>
                    <p className="text-base text-slate-600 mt-2">繼續使用 DentalSync</p>
                </div>

                <form onSubmit={handleConfirmConnect} className="px-8 py-6 space-y-6">
                    <div className="space-y-1">
                        <input 
                            id="email"
                            type="email" 
                            required
                            placeholder="電子郵件地址或電話號碼"
                            value={emailInput}
                            onChange={(e) => setEmailInput(e.target.value)}
                            className="w-full px-3 py-3 border border-slate-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-base"
                        />
                        {/* Error message placeholder if needed */}
                    </div>
                    
                    <div className="text-sm text-slate-600">
                        這並不是您的電腦嗎？請使用訪客模式私密登入。
                        <a href="#" className="text-blue-600 font-medium ml-1">暸解詳情</a>
                    </div>
                    
                    <div className="flex justify-between items-center pt-4">
                         <button 
                            type="button"
                            onClick={() => setShowConnectModal(false)}
                            className="text-blue-600 font-medium text-sm hover:bg-blue-50 px-3 py-2 rounded transition-colors"
                        >
                            建立帳戶
                        </button>
                        <button 
                            type="submit"
                            className="bg-blue-600 text-white px-6 py-2 rounded-full font-medium text-sm hover:bg-blue-700 transition-colors shadow-sm"
                        >
                            下一步
                        </button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
};

export default SettingsView;