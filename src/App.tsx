import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Activity, 
  CreditCard, 
  User, 
  Stethoscope, 
  Calendar, 
  FileText, 
  Pill, 
  ShieldCheck, 
  Search, 
  Plus, 
  Clock,
  ChevronRight,
  LogOut,
  AlertCircle,
  CheckCircle2,
  Thermometer,
  Printer,
  Edit3,
  Trash2,
  Bell,
  Globe,
  Moon,
  Sun,
  Phone,
  Syringe,
  Droplets,
  Utensils,
  ChevronLeft,
  Heart,
  ShieldAlert
} from 'lucide-react';
import { Patient, MedicalRecord, Prescription, Appointment, Notification } from './types';
import { translations } from './translations';
import { resourcesData } from './resourcesData';

// --- Components ---

const Card = ({ children, className = "", ...props }: { children: React.ReactNode, className?: string, [key: string]: any }) => (
  <div className={`bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden ${className}`} {...props}>
    {children}
  </div>
);

const Badge = ({ children, variant = 'default' }: { children: React.ReactNode, variant?: 'default' | 'success' | 'warning' | 'danger' }) => {
  const styles = {
    default: 'bg-slate-100 text-slate-600',
    success: 'bg-emerald-50 text-emerald-600 border border-emerald-100',
    warning: 'bg-amber-50 text-amber-600 border border-amber-100',
    danger: 'bg-rose-50 text-rose-600 border border-rose-100',
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider ${styles[variant]}`}>
      {children}
    </span>
  );
};

// --- Views ---

const DoctorTerminal = () => {
  const [lang, setLang] = useState<'en' | 'bn'>('en');
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [cardId, setCardId] = useState('');
  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'history' | 'prescribe' | 'schedule' | 'resources'>('overview');
  const [showLabForm, setShowLabForm] = useState(false);
  const [showRecordForm, setShowRecordForm] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterStartDate, setFilterStartDate] = useState<string>('');
  const [filterEndDate, setFilterEndDate] = useState<string>('');
  const [editingLabReport, setEditingLabReport] = useState<any | null>(null);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [allPatients, setAllPatients] = useState<{id: string, name: string}[]>([]);
  const [selectedFirstAid, setSelectedFirstAid] = useState<number | null>(null);

  const t = translations[lang];

  useEffect(() => {
    fetchNotifications();
    fetchAllPatients();
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await fetch('/api/notifications/doctor');
      const data = await res.json();
      setNotifications(data);
    } catch (err) {
      console.error("Failed to fetch notifications", err);
    }
  };

  const fetchAllPatients = async () => {
    try {
      const res = await fetch('/api/patients');
      const data = await res.json();
      setAllPatients(data);
    } catch (err) {
      console.error("Failed to fetch patients", err);
    }
  };

  const markNotificationsRead = async () => {
    try {
      await fetch('/api/notifications/doctor/read', { method: 'POST' });
      setNotifications(notifications.map(n => ({ ...n, is_read: 1 })));
    } catch (err) {
      console.error("Failed to mark notifications as read", err);
    }
  };

  const loadCard = async (id: string) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/patient/${id}`);
      if (!res.ok) throw new Error('Invalid Card or Patient Not Found');
      const data = await res.json();
      setPatient(data);
    } catch (err: any) {
      setError(err.message);
      setPatient(null);
    } finally {
      setLoading(false);
    }
  };

  const handleAddRecord = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!patient) return;
    const formData = new FormData(e.currentTarget);
    const newRecord = {
      date: new Date().toISOString().split('T')[0],
      doctor_name: "Dr. Current User",
      diagnosis: formData.get('diagnosis'),
      notes: formData.get('notes'),
      type: formData.get('type')
    };

    await fetch(`/api/patient/${patient.id}/record`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newRecord)
    });
    loadCard(patient.id);
    setActiveTab('history');
  };

  const handleAddPrescription = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!patient) return;
    const formData = new FormData(e.currentTarget);
    const newPrescription = {
      medication: formData.get('medication'),
      dosage: formData.get('dosage'),
      frequency: formData.get('frequency'),
      status: formData.get('status'),
      start_date: formData.get('start_date'),
      end_date: formData.get('end_date'),
      record_id: formData.get('record_id'),
      lab_report_id: formData.get('lab_report_id')
    };

    await fetch(`/api/patient/${patient.id}/prescription`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newPrescription)
    });
    loadCard(patient.id);
    (e.target as HTMLFormElement).reset();
  };

  const handleBookAppointment = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!patient) return;
    const formData = new FormData(e.currentTarget);
    const appointmentData = {
      date: formData.get('date'),
      time: formData.get('time'),
      reason: formData.get('reason'),
      doctor_name: formData.get('doctor_name')
    };

    if (editingAppointment) {
      await fetch(`/api/patient/${patient.id}/appointment/${editingAppointment.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(appointmentData)
      });
      setEditingAppointment(null);
    } else {
      await fetch(`/api/patient/${patient.id}/appointment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(appointmentData)
      });
    }
    loadCard(patient.id);
    (e.target as HTMLFormElement).reset();
  };

  const handleDeleteAppointment = async (id: number) => {
    if (!patient || !confirm('Are you sure you want to cancel this appointment?')) return;
    await fetch(`/api/patient/${patient.id}/appointment/${id}`, {
      method: 'DELETE'
    });
    loadCard(patient.id);
  };

  const handleSaveLabReport = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!patient) return;
    const formData = new FormData(e.currentTarget);
    const labData = {
      test_name: formData.get('test_name'),
      result: formData.get('result'),
      status: formData.get('status'),
      date: formData.get('date')
    };

    if (editingLabReport) {
      await fetch(`/api/lab-report/${editingLabReport.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(labData)
      });
    } else {
      await fetch(`/api/patient/${patient.id}/lab-report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(labData)
      });
    }
    
    loadCard(patient.id);
    setEditingLabReport(null);
    setShowLabForm(false);
  };

  const handleDeleteLabReport = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this lab report?')) return;
    await fetch(`/api/lab-report/${id}`, { method: 'DELETE' });
    if (patient) loadCard(patient.id);
  };

  const handleEditLabReport = (report: any) => {
    setEditingLabReport(report);
    setShowLabForm(true);
  };

  const handlePrint = () => {
    if (!patient) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const recentDiagnosis = patient.records[0]?.diagnosis || 'No recent diagnosis';
    const activePrescriptions = patient.prescriptions.map(p => `${p.medication} (${p.dosage}) - ${p.frequency}`).join('<br/>') || 'No active prescriptions';

    printWindow.document.write(`
      <html>
        <head>
          <title>Patient Summary - ${patient.name}</title>
          <style>
            body { font-family: sans-serif; padding: 40px; color: #333; line-height: 1.6; }
            h1 { border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 40px; font-size: 24px; }
            .section { margin-bottom: 25px; }
            .label { font-weight: bold; text-transform: uppercase; font-size: 11px; color: #777; letter-spacing: 0.05em; }
            .value { font-size: 15px; margin-top: 4px; font-weight: 500; }
            .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
            .footer { margin-top: 60px; font-size: 10px; color: #aaa; text-align: center; border-top: 1px solid #eee; padding-top: 20px; }
          </style>
        </head>
        <body>
          <h1>MED-CORE PATIENT SUMMARY</h1>
          <div class="section">
            <div class="grid">
              <div>
                <div class="label">Patient Name</div>
                <div class="value">${patient.name}</div>
              </div>
              <div>
                <div class="label">Patient ID</div>
                <div class="value">${patient.id}</div>
              </div>
              <div>
                <div class="label">Date of Birth</div>
                <div class="value">${patient.dob}</div>
              </div>
              <div>
                <div class="label">Blood Type</div>
                <div class="value">${patient.blood_type}</div>
              </div>
            </div>
          </div>
          <div class="section">
            <div class="label">Allergies</div>
            <div class="value">${patient.allergies}</div>
          </div>
          <div class="section">
            <div class="label">Insurance Coverage</div>
            <div class="value">${patient.insurance_provider} // ID: ${patient.insurance_id}</div>
          </div>
          <div class="section">
            <div class="label">Recent Diagnosis</div>
            <div class="value">${recentDiagnosis}</div>
          </div>
          <div class="section">
            <div class="label">Active Prescriptions</div>
            <div class="value">${activePrescriptions}</div>
          </div>
          <div class="footer">
            CONFIDENTIAL MEDICAL RECORD // Generated on ${new Date().toLocaleString()} by MedCard Health System
          </div>
          <script>
            window.onload = () => { 
              setTimeout(() => {
                window.print(); 
                window.close();
              }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 font-sans p-4 md:p-8 ${
      theme === 'dark' ? 'bg-[#0F172A] text-slate-300' : 'bg-slate-50 text-slate-700'
    }`}>
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className={`flex items-center justify-between mb-8 border-b pb-4 ${
          theme === 'dark' ? 'border-slate-800' : 'border-slate-200'
        }`}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded flex items-center justify-center text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]">
              <Stethoscope size={24} />
            </div>
            <div>
              <h1 className={`font-bold tracking-tighter text-xl ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                {t.terminal_title}
              </h1>
              <p className="text-[10px] text-slate-500 uppercase tracking-[0.2em]">{t.auth_doctor}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Language Switcher */}
            <button 
              onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
              className={`p-2 rounded-lg transition-colors flex items-center gap-2 text-xs font-bold uppercase ${
                theme === 'dark' ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-200 text-slate-600'
              }`}
            >
              <Globe size={16} />
              {lang === 'en' ? 'বাংলা' : 'English'}
            </button>

            {/* Theme Switcher */}
            <button 
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className={`p-2 rounded-lg transition-colors ${
                theme === 'dark' ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-200 text-slate-600'
              }`}
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            {/* Notifications */}
            <div className="relative">
              <button 
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  if (!showNotifications) markNotificationsRead();
                }}
                className={`p-2 rounded-lg transition-colors relative ${
                  theme === 'dark' ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-slate-200 text-slate-600'
                }`}
              >
                <Bell size={18} />
                {notifications.some(n => !n.is_read) && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-[#0F172A]" />
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className={`absolute right-0 mt-2 w-80 rounded-xl border shadow-2xl z-50 overflow-hidden ${
                      theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className={`p-4 border-b flex justify-between items-center ${
                      theme === 'dark' ? 'border-slate-800' : 'border-slate-100'
                    }`}>
                      <h5 className={`text-xs font-bold uppercase tracking-widest ${
                        theme === 'dark' ? 'text-white' : 'text-slate-900'
                      }`}>{t.notifications}</h5>
                      <button onClick={() => setShowNotifications(false)} className="text-slate-500 hover:text-slate-300">
                        <Plus size={14} className="rotate-45" />
                      </button>
                    </div>
                    <div className="max-h-96 overflow-y-auto">
                      {notifications.length > 0 ? (
                        notifications.map(n => (
                          <div key={n.id} className={`p-4 border-b last:border-0 ${
                            theme === 'dark' ? 'border-slate-800 hover:bg-slate-800/50' : 'border-slate-50 hover:bg-slate-50'
                          }`}>
                            <div className="flex justify-between items-start mb-1">
                              <p className={`text-xs font-bold ${theme === 'dark' ? 'text-slate-200' : 'text-slate-800'}`}>{n.title}</p>
                              {!n.is_read && <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />}
                            </div>
                            <p className="text-[10px] text-slate-500 mb-2">{n.message}</p>
                            <p className="text-[8px] text-slate-600 uppercase">{new Date(n.created_at).toLocaleString()}</p>
                          </div>
                        ))
                      ) : (
                        <div className="p-8 text-center">
                          <p className="text-xs text-slate-500 uppercase tracking-widest">{t.no_notifications}</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="text-right hidden md:block">
              <p className="text-[10px] text-slate-500 uppercase">{t.system_online}</p>
              <p className="text-emerald-500 text-xs flex items-center justify-end gap-1">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" /> {t.system_online}
              </p>
            </div>
          </div>
        </div>

        {!patient ? (
          <div className="flex flex-col items-center justify-center py-20">
            {/* Search Bar for Patients */}
            <div className="w-full max-w-md mb-8 relative">
              <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all ${
                theme === 'dark' ? 'bg-slate-900 border-slate-800 focus-within:border-blue-500' : 'bg-white border-slate-200 focus-within:border-blue-500 shadow-sm'
              }`}>
                <Search size={18} className="text-slate-500" />
                <input 
                  type="text"
                  placeholder={t.search_patients}
                  className={`bg-transparent border-none focus:outline-none text-sm w-full ${
                    theme === 'dark' ? 'text-white' : 'text-slate-900'
                  }`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              
              <AnimatePresence>
                {searchQuery && (
                  <motion.div 
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 5 }}
                    className={`absolute top-full left-0 right-0 mt-2 rounded-xl border shadow-2xl z-40 overflow-hidden ${
                      theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                    }`}
                  >
                    {allPatients.filter(p => 
                      p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                      p.id.toLowerCase().includes(searchQuery.toLowerCase())
                    ).map(p => (
                      <button 
                        key={p.id}
                        onClick={() => {
                          loadCard(p.id);
                          setSearchQuery('');
                        }}
                        className={`w-full text-left p-4 border-b last:border-0 transition-colors ${
                          theme === 'dark' ? 'border-slate-800 hover:bg-slate-800 text-slate-300' : 'border-slate-50 hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <p className="text-sm font-bold">{p.name}</p>
                        <p className="text-[10px] uppercase text-slate-500">{p.id}</p>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`w-full max-w-md border p-8 rounded-xl shadow-2xl ${
                theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <div className="flex justify-center mb-6">
                <div className={`w-16 h-20 border-2 border-dashed rounded-lg flex items-center justify-center relative overflow-hidden group ${
                  theme === 'dark' ? 'border-slate-700' : 'border-slate-200'
                }`}>
                  <CreditCard className={`transition-colors ${
                    theme === 'dark' ? 'text-slate-700 group-hover:text-blue-500' : 'text-slate-300 group-hover:text-blue-500'
                  }`} size={32} />
                  <div className="absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>
              <h2 className={`text-center mb-2 font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{t.insert_card}</h2>
              <p className="text-center text-slate-500 text-xs mb-8">{t.insert_card_desc}</p>
              
              <div className="space-y-4">
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="MC-XXXX-X"
                    className={`w-full border rounded px-4 py-3 focus:outline-none transition-colors uppercase tracking-widest text-center ${
                      theme === 'dark' ? 'bg-slate-950 border-slate-800 text-blue-400 focus:border-blue-500' : 'bg-slate-50 border-slate-200 text-blue-600 focus:border-blue-500'
                    }`}
                    value={cardId}
                    onChange={(e) => setCardId(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && loadCard(cardId)}
                  />
                  {loading && <div className="absolute right-3 top-3.5"><Clock size={16} className="animate-spin text-blue-500" /></div>}
                </div>
                <button 
                  onClick={() => loadCard(cardId)}
                  disabled={loading || !cardId}
                  className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-600 text-white py-3 rounded font-bold transition-all active:scale-[0.98]"
                >
                  {t.initialize_scan}
                </button>
                {error && (
                  <div className="flex items-center gap-2 text-rose-500 text-xs mt-4 bg-rose-500/10 p-3 rounded border border-rose-500/20">
                    <AlertCircle size={14} />
                    <span>{error}</span>
                  </div>
                )}
              </div>
              
              <div className={`mt-8 pt-6 border-t ${theme === 'dark' ? 'border-slate-800' : 'border-slate-100'}`}>
                <p className="text-[9px] text-slate-600 uppercase text-center">{t.demo_cards}: MC-8829-X, MC-4412-Y</p>
              </div>
            </motion.div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Sidebar Info */}
            <div className="lg:col-span-3 space-y-6">
              <div className={`border rounded-xl p-5 ${
                theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
              }`}>
                <div className="flex items-center gap-4 mb-6">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center text-blue-400 border ${
                    theme === 'dark' ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'
                  }`}>
                    <User size={24} />
                  </div>
                  <div>
                    <h3 className={`font-bold leading-none mb-1 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{patient.name}</h3>
                    <p className="text-[10px] text-slate-500 uppercase">{t.patient_id}: {patient.id}</p>
                  </div>
                </div>
                
                <div className="space-y-4 text-xs">
                  <div className={`flex justify-between border-b pb-2 ${theme === 'dark' ? 'border-slate-800' : 'border-slate-100'}`}>
                    <span className="text-slate-500 uppercase">{t.dob}</span>
                    <span className={theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}>{patient.dob}</span>
                  </div>
                  <div className={`flex justify-between border-b pb-2 ${theme === 'dark' ? 'border-slate-800' : 'border-slate-100'}`}>
                    <span className="text-slate-500 uppercase">{t.blood}</span>
                    <span className="text-rose-400 font-bold">{patient.blood_type}</span>
                  </div>
                  <div className={`flex justify-between border-b pb-2 ${theme === 'dark' ? 'border-slate-800' : 'border-slate-100'}`}>
                    <span className="text-slate-500 uppercase">{t.insurance}</span>
                    <span className="text-emerald-400">{patient.insurance_status}</span>
                  </div>
                </div>

                <div className="mt-6">
                  <p className="text-[10px] text-slate-500 uppercase mb-2">{t.allergies}</p>
                  <div className="flex flex-wrap gap-2">
                    {patient.allergies.split(',').map((a, i) => (
                      <span key={i} className="bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2 py-0.5 rounded text-[9px] uppercase">
                        {a.trim()}
                      </span>
                    ))}
                  </div>
                </div>

                <button 
                  onClick={() => setPatient(null)}
                  className={`w-full mt-8 flex items-center justify-center gap-2 py-2 rounded-lg text-[10px] font-bold uppercase transition-all border ${
                    theme === 'dark' ? 'bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700' : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  <LogOut size={14} /> {lang === 'en' ? 'Logout Patient' : 'রোগী লগআউট'}
                </button>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                <h4 className="text-[10px] text-slate-500 uppercase mb-4 flex items-center gap-2">
                  <ShieldCheck size={12} className="text-blue-500" /> Insurance Details
                </h4>
                <div className="space-y-3 text-xs">
                  <div>
                    <p className="text-slate-500 text-[9px] uppercase">Provider</p>
                    <p className="text-slate-300">{patient.insurance_provider}</p>
                  </div>
                  <div>
                    <p className="text-slate-500 text-[9px] uppercase">Policy ID</p>
                    <p className="text-slate-300">{patient.insurance_id}</p>
                  </div>
                </div>
              </div>

              <button 
                onClick={() => setPatient(null)}
                className="w-full flex items-center justify-center gap-2 text-slate-500 hover:text-white transition-colors text-xs uppercase py-2 border border-slate-800 rounded-lg hover:bg-slate-800"
              >
                <LogOut size={14} /> Eject Card
              </button>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-9 space-y-6">
              {/* Tabs */}
              <div className="flex gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 overflow-x-auto">
                {[
                  { id: 'overview', label: t.overview, icon: Activity },
                  { id: 'history', label: t.history, icon: FileText },
                  { id: 'prescribe', label: t.prescribe, icon: Pill },
                  { id: 'schedule', label: t.schedule, icon: Calendar },
                  { id: 'resources', label: t.resources, icon: Phone },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs uppercase transition-all whitespace-nowrap ${
                      activeTab === tab.id 
                        ? 'bg-blue-600 text-white shadow-lg' 
                        : 'text-slate-500 hover:text-slate-300 hover:bg-slate-900'
                    }`}
                  >
                    <tab.icon size={14} />
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab Content */}
              <AnimatePresence mode="wait">
                {activeTab === 'overview' && (
                  <motion.div 
                    key="overview"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="space-y-6"
                  >
                    <div className="flex justify-end">
                      <button 
                        onClick={handlePrint}
                        className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-300 px-4 py-2 rounded-lg text-[10px] font-bold uppercase transition-all border border-slate-700 shadow-lg"
                      >
                        <Printer size={14} className="text-blue-400" /> Print Summary Report
                      </button>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 border-l-4 border-l-blue-600 shadow-xl shadow-blue-900/5">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-white text-sm mb-1 flex items-center gap-2">
                            <ShieldCheck size={16} className="text-blue-500" /> Insurance Verification
                          </h4>
                          <p className="text-[10px] text-slate-500 uppercase tracking-widest">Active Coverage Confirmed</p>
                        </div>
                        <div className="text-right">
                          <span className="bg-emerald-500/10 text-emerald-400 text-[10px] px-2 py-1 rounded border border-emerald-500/20 font-bold uppercase">
                            {patient.insurance_status}
                          </span>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mt-6">
                        <div className="bg-slate-950/50 p-4 rounded-lg border border-slate-800/50">
                          <p className="text-[9px] text-slate-500 uppercase mb-1 tracking-tighter">Primary Provider</p>
                          <p className="text-slate-200 text-base font-bold">{patient.insurance_provider}</p>
                        </div>
                        <div className="bg-slate-950/50 p-4 rounded-lg border border-slate-800/50">
                          <p className="text-[9px] text-slate-500 uppercase mb-1 tracking-tighter">Policy Identification</p>
                          <p className="text-blue-400 text-base font-bold font-mono tracking-widest">{patient.insurance_id}</p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                      <h4 className="text-white text-sm mb-4 flex items-center gap-2">
                        <Clock size={16} className="text-blue-500" /> Recent Activity
                      </h4>
                      <div className="space-y-4">
                        {patient.records.slice(0, 3).map((r) => (
                          <div key={r.id} className="border-l-2 border-slate-800 pl-4 py-1">
                            <p className="text-[10px] text-slate-500 uppercase">{r.date}</p>
                            <p className="text-slate-300 text-xs font-bold">{r.diagnosis}</p>
                            <p className="text-[10px] text-slate-500">{r.doctor_name}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                      <h4 className="text-white text-sm mb-4 flex items-center gap-2">
                        <Thermometer size={16} className="text-blue-500" /> Lab Results
                      </h4>
                      <div className="space-y-4">
                        {patient.labReports.map((l) => (
                          <div key={l.id} className="flex items-center justify-between bg-slate-950 p-3 rounded border border-slate-800">
                            <div>
                              <p className="text-xs text-slate-300">{l.test_name}</p>
                              <p className="text-[9px] text-slate-500 uppercase">{l.date}</p>
                            </div>
                            <div className="text-right">
                              <p className={`text-xs font-bold ${l.status === 'normal' ? 'text-emerald-400' : 'text-rose-400'}`}>
                                {l.result}
                              </p>
                              <p className="text-[9px] text-slate-500 uppercase">{l.status}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                      <h4 className="text-white text-sm mb-4 flex items-center gap-2">
                        <Pill size={16} className="text-blue-500" /> Active Prescriptions
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {patient.prescriptions.map((p) => (
                          <div key={p.id} className="bg-slate-950 p-4 rounded border border-slate-800 flex flex-col justify-between">
                            <div className="mb-3">
                              <div className="flex justify-between items-start mb-1">
                                <p className="text-xs text-slate-200 font-bold">{p.medication}</p>
                                <span className={`text-[8px] px-1.5 py-0.5 rounded uppercase border ${
                                  p.status === 'active' 
                                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                                    : p.status === 'completed'
                                      ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                      : 'bg-slate-500/10 text-slate-400 border-slate-500/20'
                                }`}>
                                  {p.status}
                                </span>
                              </div>
                              <p className="text-[10px] text-slate-400">{p.dosage} // {p.frequency}</p>
                            </div>
                            <div className="flex justify-between items-center text-[9px] text-slate-500 uppercase border-t border-slate-800/50 pt-2">
                              <span>Start: {p.start_date}</span>
                              <span>End: {p.end_date}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'history' && (
                  <motion.div 
                    key="history"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="space-y-6"
                  >
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-2">
                      <h4 className="text-white text-sm font-bold uppercase tracking-wider">Clinical History & Labs</h4>
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded px-2 py-1">
                          <Search size={12} className="text-slate-500" />
                          <select 
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="bg-transparent text-[10px] text-slate-300 focus:outline-none uppercase"
                          >
                            <option value="all">All Status</option>
                            <option value="normal">Normal</option>
                            <option value="abnormal">Abnormal</option>
                            <option value="pending">Pending</option>
                          </select>
                        </div>
                        <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded px-2 py-1">
                          <Calendar size={12} className="text-slate-500" />
                          <input 
                            type="date"
                            value={filterStartDate}
                            onChange={(e) => setFilterStartDate(e.target.value)}
                            className="bg-transparent text-[10px] text-slate-300 focus:outline-none"
                          />
                          <span className="text-slate-600 text-[10px]">-</span>
                          <input 
                            type="date"
                            value={filterEndDate}
                            onChange={(e) => setFilterEndDate(e.target.value)}
                            className="bg-transparent text-[10px] text-slate-300 focus:outline-none"
                          />
                        </div>
                        <button 
                          onClick={() => {
                            setShowLabForm(!showLabForm);
                            if (showLabForm) setEditingLabReport(null);
                          }}
                          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded text-[10px] font-bold uppercase transition-all shadow-lg shadow-blue-900/20"
                        >
                          {showLabForm ? 'Cancel' : <><Plus size={14} /> Add Lab Report</>}
                        </button>
                      </div>
                    </div>

                    <AnimatePresence>
                      {showLabForm && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-4">
                            <h5 className="text-white text-xs mb-4 uppercase tracking-widest">
                              {editingLabReport ? 'Edit Lab Entry' : 'Manual Lab Entry'}
                            </h5>
                            <form onSubmit={handleSaveLabReport} className="space-y-4">
                              <input type="hidden" name="patient_id" value={patient.id} />
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                  <label className="text-[10px] text-slate-500 uppercase">Test Name</label>
                                  <input 
                                    name="test_name"
                                    required
                                    defaultValue={editingLabReport?.test_name || ''}
                                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-slate-300 focus:outline-none focus:border-blue-500 text-xs"
                                    placeholder="e.g. Lipid Profile"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[10px] text-slate-500 uppercase">Result</label>
                                  <input 
                                    name="result"
                                    required
                                    defaultValue={editingLabReport?.result || ''}
                                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-slate-300 focus:outline-none focus:border-blue-500 text-xs"
                                    placeholder="e.g. 180 mg/dL"
                                  />
                                </div>
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                  <label className="text-[10px] text-slate-500 uppercase">Status</label>
                                  <select 
                                    name="status"
                                    defaultValue={editingLabReport?.status || 'normal'}
                                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-slate-300 focus:outline-none focus:border-blue-500 text-xs"
                                  >
                                    <option value="normal">Normal</option>
                                    <option value="abnormal">Abnormal</option>
                                    <option value="pending">Pending</option>
                                  </select>
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[10px] text-slate-500 uppercase">Date</label>
                                  <input 
                                    type="date"
                                    name="date"
                                    required
                                    defaultValue={editingLabReport?.date || ''}
                                    className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-slate-300 focus:outline-none focus:border-blue-500 text-xs"
                                  />
                                </div>
                              </div>
                              <button 
                                type="submit"
                                className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded text-[10px] font-bold transition-all uppercase tracking-widest"
                              >
                                {editingLabReport ? 'Update Lab Report' : 'Save Lab Report'}
                              </button>
                            </form>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="space-y-4">
                      {/* Combined and Filtered List */}
                      {[
                        ...patient.records.map(r => ({ ...r, entryType: 'record' as const })),
                        ...patient.labReports.map(l => ({ ...l, entryType: 'lab' as const }))
                      ]
                      .filter(item => {
                        const dateMatch = (!filterStartDate || item.date >= filterStartDate) && 
                                         (!filterEndDate || item.date <= filterEndDate);
                        const statusMatch = filterStatus === 'all' || 
                                           (item.entryType === 'lab' && (item as any).status === filterStatus);
                        return dateMatch && statusMatch;
                      })
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                      .map((item) => (
                        <div key={`${item.entryType}-${item.id}`} className="bg-slate-900 border border-slate-800 rounded-xl p-6 hover:border-slate-700 transition-colors group">
                          <div className="flex justify-between items-start mb-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-3">
                                <span className={`flex items-center gap-1 text-[9px] px-2 py-0.5 rounded uppercase border ${
                                  item.entryType === 'record' 
                                    ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' 
                                    : (item as any).status === 'normal' 
                                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                                      : (item as any).status === 'abnormal'
                                        ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                                        : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                                }`}>
                                  {item.entryType === 'lab' && (
                                    <>
                                      {(item as any).status === 'normal' && <CheckCircle2 size={10} />}
                                      {(item as any).status === 'abnormal' && <AlertCircle size={10} />}
                                      {(item as any).status === 'pending' && <Clock size={10} />}
                                    </>
                                  )}
                                  {item.entryType === 'record' ? (item as any).type : (item as any).status}
                                </span>
                                {item.entryType === 'lab' && (
                                  <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button 
                                      onClick={() => handleEditLabReport(item)}
                                      className="p-1 hover:bg-slate-800 rounded text-slate-500 hover:text-blue-400 transition-colors"
                                      title="Edit Lab Report"
                                    >
                                      <Edit3 size={12} />
                                    </button>
                                    <button 
                                      onClick={() => handleDeleteLabReport(item.id)}
                                      className="p-1 hover:bg-slate-800 rounded text-slate-500 hover:text-rose-400 transition-colors"
                                      title="Delete Lab Report"
                                    >
                                      <Trash2 size={12} />
                                    </button>
                                  </div>
                                )}
                              </div>
                              <h4 className="text-white font-bold mt-2">{item.entryType === 'record' ? (item as any).diagnosis : (item as any).test_name}</h4>
                            </div>
                            <p className="text-slate-500 text-xs font-mono">{item.date}</p>
                          </div>
                          
                          {item.entryType === 'record' ? (
                            <>
                              <p className="text-slate-400 text-xs leading-relaxed mb-4">{(item as any).notes}</p>
                              
                              {/* Associated Prescriptions */}
                              {patient.prescriptions.filter(p => p.record_id === item.id).length > 0 && (
                                <div className="mb-4 space-y-2">
                                  <p className="text-[9px] text-slate-500 uppercase font-bold tracking-widest">Associated Prescriptions</p>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    {patient.prescriptions.filter(p => p.record_id === item.id).map(p => (
                                      <div key={p.id} className="bg-slate-950 border border-slate-800 rounded p-2 flex items-center gap-2">
                                        <Pill size={12} className="text-emerald-500" />
                                        <div className="flex-1">
                                          <div className="flex justify-between items-start">
                                            <p className="text-[10px] text-slate-200 font-bold">{p.medication}</p>
                                            <span className={`text-[8px] px-1 rounded uppercase border ${
                                              p.status === 'active' 
                                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                                                : p.status === 'completed'
                                                  ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                                  : 'bg-slate-500/10 text-slate-400 border-slate-500/20'
                                            }`}>
                                              {p.status}
                                            </span>
                                          </div>
                                          <p className="text-[9px] text-slate-500">{p.dosage} // {p.frequency}</p>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}

                              <div className="flex items-center gap-2 text-[10px] text-slate-500 uppercase border-t border-slate-800 pt-4">
                                <Stethoscope size={12} className="text-blue-500" /> Attending: {(item as any).doctor_name}
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="flex items-center justify-between border-t border-slate-800 pt-4 mb-4">
                                <p className="text-slate-300 text-sm font-mono tracking-tight">{(item as any).result}</p>
                                <div className="flex items-center gap-2 text-[10px] text-slate-500 uppercase">
                                  <Thermometer size={12} className="text-emerald-500" /> Laboratory Result
                                </div>
                              </div>

                              {/* Associated Prescriptions for Lab */}
                              {patient.prescriptions.filter(p => p.lab_report_id === item.id).length > 0 && (
                                <div className="mb-2 space-y-2">
                                  <p className="text-[9px] text-slate-500 uppercase font-bold tracking-widest">Associated Prescriptions</p>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    {patient.prescriptions.filter(p => p.lab_report_id === item.id).map(p => (
                                      <div key={p.id} className="bg-slate-950 border border-slate-800 rounded p-2 flex items-center gap-2">
                                        <Pill size={12} className="text-emerald-500" />
                                        <div className="flex-1">
                                          <div className="flex justify-between items-start">
                                            <p className="text-[10px] text-slate-200 font-bold">{p.medication}</p>
                                            <span className={`text-[8px] px-1 rounded uppercase border ${
                                              p.status === 'active' 
                                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                                                : p.status === 'completed'
                                                  ? 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                                  : 'bg-slate-500/10 text-slate-400 border-slate-500/20'
                                            }`}>
                                              {p.status}
                                            </span>
                                          </div>
                                          <p className="text-[9px] text-slate-500">{p.dosage} // {p.frequency}</p>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {activeTab === 'prescribe' && (
                  <motion.div 
                    key="prescribe"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="space-y-6"
                  >
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="text-white text-xs font-bold uppercase tracking-widest">Prescription & Records</h4>
                      <button 
                        onClick={() => setShowRecordForm(!showRecordForm)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-lg text-[10px] font-bold uppercase transition-all border shadow-lg ${
                          showRecordForm 
                            ? 'bg-rose-600/10 text-rose-400 border-rose-500/20 hover:bg-rose-600/20' 
                            : 'bg-blue-600/10 text-blue-400 border-blue-500/20 hover:bg-blue-600/20'
                        }`}
                      >
                        {showRecordForm ? <><Plus size={14} className="rotate-45" /> Cancel Record</> : <><Plus size={14} /> Create Clinical Record</>}
                      </button>
                    </div>

                    <AnimatePresence>
                      {showRecordForm && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-6">
                            <h4 className="text-white text-sm mb-6 flex items-center gap-2">
                              <FileText size={16} className="text-blue-500" /> NEW CLINICAL RECORD
                            </h4>
                            <form onSubmit={(e) => {
                              handleAddRecord(e);
                              setShowRecordForm(false);
                            }} className="space-y-6">
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                  <label className="text-[10px] text-slate-500 uppercase">Diagnosis / Visit Reason</label>
                                  <input 
                                    name="diagnosis"
                                    required
                                    className="w-full bg-slate-950 border border-slate-800 rounded px-4 py-2 text-slate-300 focus:outline-none focus:border-blue-500 text-xs"
                                    placeholder="e.g. Hypertension, Routine Checkup"
                                  />
                                </div>
                                <div className="space-y-2">
                                  <label className="text-[10px] text-slate-500 uppercase">Visit Type</label>
                                  <select 
                                    name="type"
                                    className="w-full bg-slate-950 border border-slate-800 rounded px-4 py-2 text-slate-300 focus:outline-none focus:border-blue-500 text-xs"
                                  >
                                    <option value="checkup">Routine Checkup</option>
                                    <option value="emergency">Emergency</option>
                                    <option value="specialist">Specialist Consultation</option>
                                  </select>
                                </div>
                              </div>
                              <div className="space-y-2">
                                <label className="text-[10px] text-slate-500 uppercase">Clinical Notes</label>
                                <textarea 
                                  name="notes"
                                  rows={4}
                                  className="w-full bg-slate-950 border border-slate-800 rounded px-4 py-2 text-slate-300 focus:outline-none focus:border-blue-500 text-xs resize-none"
                                  placeholder="Enter detailed observation notes..."
                                />
                              </div>
                              <button 
                                type="submit"
                                className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded text-xs font-bold transition-all flex items-center gap-2"
                              >
                                <Plus size={16} /> COMMIT CLINICAL RECORD
                              </button>
                            </form>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                      <h4 className="text-white text-sm mb-6 uppercase tracking-widest">Digital Prescription Entry</h4>
                      <form onSubmit={handleAddPrescription} className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="text-[10px] text-slate-500 uppercase">Medication Name</label>
                            <input 
                              name="medication"
                              required
                              className="w-full bg-slate-950 border border-slate-800 rounded px-4 py-2 text-slate-300 focus:outline-none focus:border-blue-500 text-xs"
                              placeholder="e.g. Metformin"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] text-slate-500 uppercase">Dosage</label>
                            <input 
                              name="dosage"
                              required
                              className="w-full bg-slate-950 border border-slate-800 rounded px-4 py-2 text-slate-300 focus:outline-none focus:border-blue-500 text-xs"
                              placeholder="e.g. 500mg"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="text-[10px] text-slate-500 uppercase">Associated Visit / Diagnosis</label>
                            <select 
                              name="record_id"
                              className="w-full bg-slate-950 border border-slate-800 rounded px-4 py-2 text-slate-300 focus:outline-none focus:border-blue-500 text-xs"
                            >
                              <option value="">No specific visit</option>
                              {patient.records.map(r => (
                                <option key={r.id} value={r.id}>{r.date} - {r.diagnosis}</option>
                              ))}
                            </select>
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] text-slate-500 uppercase">Associated Lab Report</label>
                            <select 
                              name="lab_report_id"
                              className="w-full bg-slate-950 border border-slate-800 rounded px-4 py-2 text-slate-300 focus:outline-none focus:border-blue-500 text-xs"
                            >
                              <option value="">No specific lab report</option>
                              {patient.labReports.map(l => (
                                <option key={l.id} value={l.id}>{l.date} - {l.test_name}</option>
                              ))}
                            </select>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="text-[10px] text-slate-500 uppercase">Frequency</label>
                            <input 
                              name="frequency"
                              required
                              className="w-full bg-slate-950 border border-slate-800 rounded px-4 py-2 text-slate-300 focus:outline-none focus:border-blue-500 text-xs"
                              placeholder="e.g. Once daily"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] text-slate-500 uppercase">Prescription Status</label>
                            <select 
                              name="status"
                              className="w-full bg-slate-950 border border-slate-800 rounded px-4 py-2 text-slate-300 focus:outline-none focus:border-blue-500 text-xs"
                            >
                              <option value="active">Active</option>
                              <option value="completed">Completed</option>
                              <option value="discontinued">Discontinued</option>
                            </select>
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <label className="text-[10px] text-slate-500 uppercase">Start Date</label>
                            <input 
                              type="date"
                              name="start_date"
                              required
                              className="w-full bg-slate-950 border border-slate-800 rounded px-4 py-2 text-slate-300 focus:outline-none focus:border-blue-500 text-xs"
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] text-slate-500 uppercase">End Date</label>
                            <input 
                              type="date"
                              name="end_date"
                              required
                              className="w-full bg-slate-950 border border-slate-800 rounded px-4 py-2 text-slate-300 focus:outline-none focus:border-blue-500 text-xs"
                            />
                          </div>
                        </div>
                        <button 
                          type="submit"
                          className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded text-xs font-bold transition-all flex items-center gap-2"
                        >
                          <Pill size={16} /> ISSUE PRESCRIPTION
                        </button>
                      </form>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'schedule' && (
                  <motion.div 
                    key="schedule"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="space-y-6"
                  >
                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                      <div className="flex justify-between items-center mb-6">
                        <h4 className="text-white text-sm uppercase tracking-widest">
                          {editingAppointment ? 'Edit Appointment' : 'Book New Appointment'}
                        </h4>
                        {editingAppointment && (
                          <button 
                            onClick={() => setEditingAppointment(null)}
                            className="text-[10px] text-rose-400 hover:text-rose-300 uppercase font-bold"
                          >
                            Cancel Edit
                          </button>
                        )}
                      </div>
                      <form 
                        key={editingAppointment?.id || 'new'}
                        onSubmit={handleBookAppointment} 
                        className="space-y-4"
                      >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] text-slate-500 uppercase">Date</label>
                            <input 
                              type="date"
                              name="date"
                              required
                              defaultValue={editingAppointment?.date || ''}
                              className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-slate-300 focus:outline-none focus:border-blue-500 text-xs"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] text-slate-500 uppercase">Time</label>
                            <input 
                              type="text"
                              name="time"
                              required
                              defaultValue={editingAppointment?.time || ''}
                              placeholder="e.g. 10:30 AM"
                              className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-slate-300 focus:outline-none focus:border-blue-500 text-xs"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] text-slate-500 uppercase">Reason</label>
                            <input 
                              type="text"
                              name="reason"
                              required
                              defaultValue={editingAppointment?.reason || ''}
                              placeholder="e.g. Monthly Follow-up"
                              className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-slate-300 focus:outline-none focus:border-blue-500 text-xs"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="text-[10px] text-slate-500 uppercase">Doctor Name</label>
                            <input 
                              type="text"
                              name="doctor_name"
                              required
                              defaultValue={editingAppointment?.doctor_name || ''}
                              placeholder="Dr. Sarah Wilson"
                              className="w-full bg-slate-950 border border-slate-800 rounded px-3 py-2 text-slate-300 focus:outline-none focus:border-blue-500 text-xs"
                            />
                          </div>
                        </div>
                        <button 
                          type="submit"
                          className={`${editingAppointment ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-blue-600 hover:bg-blue-500'} text-white px-4 py-2 rounded text-[10px] font-bold transition-all flex items-center gap-2 uppercase tracking-widest`}
                        >
                          <Calendar size={14} /> {editingAppointment ? 'Update Appointment' : 'Schedule Appointment'}
                        </button>
                      </form>
                    </div>

                    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                      <h4 className="text-white text-sm mb-6 uppercase tracking-widest">Upcoming Appointments</h4>
                      <div className="space-y-4">
                        {patient.appointments.map((app) => (
                          <div key={app.id} className="group flex items-center gap-4 bg-slate-950 p-4 rounded border border-slate-800 hover:border-slate-700 transition-all">
                            <div className="w-12 h-12 bg-blue-500/10 rounded flex flex-col items-center justify-center text-blue-400 border border-blue-500/20">
                              <span className="text-[10px] uppercase">{new Date(app.date).toLocaleString('default', { month: 'short' })}</span>
                              <span className="text-lg font-bold leading-none">{app.date.split('-')[2]}</span>
                            </div>
                            <div className="flex-1">
                              <p className="text-xs text-slate-300 font-bold">{app.reason}</p>
                              <p className="text-[10px] text-slate-500 uppercase">{app.time} // {app.doctor_name}</p>
                            </div>
                            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button 
                                onClick={() => setEditingAppointment(app)}
                                className="p-2 hover:bg-slate-800 rounded text-slate-500 hover:text-blue-400 transition-colors"
                                title="Edit Appointment"
                              >
                                <Edit3 size={14} />
                              </button>
                              <button 
                                onClick={() => handleDeleteAppointment(app.id)}
                                className="p-2 hover:bg-slate-800 rounded text-slate-500 hover:text-rose-400 transition-colors"
                                title="Cancel Appointment"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        ))}
                        {patient.appointments.length === 0 && (
                          <div className="text-center py-8 border border-dashed border-slate-800 rounded-xl">
                            <p className="text-slate-500 text-xs uppercase tracking-widest">No appointments scheduled</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeTab === 'resources' && (
                  <motion.div 
                    key="resources"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="space-y-6"
                  >
                    {/* Emergency Contacts Section */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className={`md:col-span-1 border rounded-2xl p-6 flex flex-col justify-between ${
                        theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                      }`}>
                        <div>
                          <h4 className={`text-xs font-bold mb-4 uppercase tracking-wider flex items-center gap-2 ${
                            theme === 'dark' ? 'text-slate-400' : 'text-slate-600'
                          }`}>
                            <Phone size={14} className="text-rose-500 animate-pulse" /> {t.emergency_contacts}
                          </h4>
                          <div className="space-y-3">
                            {resourcesData[lang].emergency_numbers.map((item, i) => (
                              <div key={i} className={`flex justify-between items-center p-3 rounded-xl transition-all ${
                                theme === 'dark' ? 'bg-slate-950 border border-slate-800/60 hover:border-rose-500/30' : 'bg-slate-50 border border-slate-100 hover:border-rose-500/20'
                              }`}>
                                <span className={`text-xs font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>{item.name}</span>
                                <a href={`tel:${item.number}`} className="text-rose-500 font-mono font-bold text-xs hover:underline bg-rose-500/10 px-2.5 py-1 rounded-lg transition-all">{item.number}</a>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className={`mt-4 p-3 rounded-xl text-[10px] border leading-relaxed ${
                          theme === 'dark' ? 'bg-slate-950/40 border-slate-800 text-slate-500' : 'bg-slate-50/40 border-slate-100 text-slate-600'
                        }`}>
                          ℹ️ {lang === 'bn' ? 'জরুরি প্রয়োজনে দ্রুত কল করতে নম্বরে ক্লিক করুন। সেবাটি ২৪ ঘণ্টা খোলা থাকে।' : 'Click on any number to make an instant emergency call. Available 24/7.'}
                        </div>
                      </div>

                      {/* Dengue & Malaria Visual Infographic Hub */}
                      <div className={`md:col-span-2 border rounded-2xl p-6 ${
                        theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                      }`}>
                        <div className="flex justify-between items-start mb-4">
                          <h4 className={`text-xs font-bold uppercase tracking-wider flex items-center gap-2 ${
                            theme === 'dark' ? 'text-white' : 'text-slate-900'
                          }`}>
                            <Droplets size={14} className="text-rose-500" /> {t.dengue_malaria_alert}
                          </h4>
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-rose-500/15 text-rose-500 border border-rose-500/20 animate-pulse">
                            {lang === 'bn' ? 'মৌসুমি সতর্কতা' : 'Seasonal Alert'}
                          </span>
                        </div>

                        {/* Visual Header */}
                        <div className="relative rounded-xl overflow-hidden mb-5 aspect-[21/9] max-h-40 border border-slate-800/10">
                          <img 
                            src="https://images.unsplash.com/photo-1584036561566-baf8f5f1b144?auto=format&fit=crop&w=1200&q=80" 
                            alt="Dengue Research Laboratory" 
                            className="w-full h-full object-cover filter brightness-[0.7] saturate-[1.2]"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent flex flex-col justify-end p-4">
                            <span className="text-[10px] uppercase font-bold text-rose-400 tracking-wider">
                              {lang === 'bn' ? 'ঢাকার ডেঙ্গু সিজন গাইড' : 'Dhaka Dengue Season Guidelines'}
                            </span>
                            <h5 className="text-white text-sm font-bold mt-1">
                              {lang === 'bn' ? 'জ্বর হলে দ্রুত পরীক্ষা ও সচেতনতা জীবন বাঁচায়' : 'Early Testing and Mosquito Control Saves Lives'}
                            </h5>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          {/* Symptoms Card */}
                          <div className={`p-4 rounded-xl border relative overflow-hidden ${
                            theme === 'dark' ? 'bg-slate-950 border-slate-800/80' : 'bg-rose-50/20 border-rose-100'
                          }`}>
                            <div className="absolute top-2 right-2 text-rose-500/10"><ShieldAlert size={40} /></div>
                            <h5 className="text-xs font-bold mb-3 uppercase text-rose-500 flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span> {t.symptoms}
                            </h5>
                            <div className="space-y-2">
                              {resourcesData[lang].dengue_malaria.symptoms.map((s, i) => (
                                <div key={i} className="flex items-center gap-1.5">
                                  <div className="w-1 h-1 rounded-full bg-rose-400"></div>
                                  <span className={`text-[10px] font-medium ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>{s}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Prevention Card */}
                          <div className={`p-4 rounded-xl border relative overflow-hidden ${
                            theme === 'dark' ? 'bg-slate-950 border-slate-800/80' : 'bg-emerald-50/20 border-emerald-100'
                          }`}>
                            <div className="absolute top-2 right-2 text-emerald-500/10"><ShieldCheck size={40} /></div>
                            <h5 className="text-xs font-bold mb-3 uppercase text-emerald-500 flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> {t.prevention}
                            </h5>
                            <div className="space-y-2">
                              {resourcesData[lang].dengue_malaria.prevention.map((s, i) => (
                                <div key={i} className="flex items-start gap-1.5">
                                  <CheckCircle2 size={10} className="text-emerald-500 shrink-0 mt-0.5" />
                                  <span className={`text-[10px] font-medium leading-tight ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>{s}</span>
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* NS1 Test & Hydration Card */}
                          <div className={`p-4 rounded-xl border relative overflow-hidden ${
                            theme === 'dark' ? 'bg-slate-950 border-slate-800/80' : 'bg-blue-50/20 border-blue-100'
                          }`}>
                            <div className="absolute top-2 right-2 text-blue-500/10"><Activity size={40} /></div>
                            <h5 className="text-xs font-bold mb-3 uppercase text-blue-500 flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span> {t.management}
                            </h5>
                            <div className="space-y-2">
                              {resourcesData[lang].dengue_malaria.management.map((s, i) => (
                                <div key={i} className="flex items-start gap-1.5">
                                  <span className="text-blue-500 text-[10px] font-bold mt-0.5">•</span>
                                  <span className={`text-[10px] font-medium leading-tight ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>{s}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Interactive First Aid Infographics */}
                    <div className={`border rounded-2xl p-6 ${
                      theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                    }`}>
                      <div className="flex justify-between items-center mb-6">
                        <div>
                          <h4 className={`text-xs font-bold uppercase tracking-wider flex items-center gap-2 ${
                            theme === 'dark' ? 'text-white' : 'text-slate-900'
                          }`}>
                            <Activity size={14} className="text-emerald-500" /> {t.first_aid_guide}
                          </h4>
                          <p className={`text-[10px] mt-1 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                            {lang === 'bn' ? 'জরুরি চিকিৎসায় ছবিসহ ধাপে ধাপে নির্দেশনা' : 'Visual step-by-step instructions for medical emergencies'}
                          </p>
                        </div>
                        {selectedFirstAid !== null && (
                          <button 
                            onClick={() => setSelectedFirstAid(null)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                              theme === 'dark' 
                                ? 'bg-slate-850 hover:bg-slate-800 border-slate-800 text-slate-300' 
                                : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                            }`}
                          >
                            <ChevronLeft size={14} /> {lang === 'bn' ? 'সকল তালিকা' : 'All Guides'}
                          </button>
                        )}
                      </div>

                      <AnimatePresence mode="wait">
                        {selectedFirstAid === null ? (
                          /* Infographic Grid Mode */
                          <motion.div 
                            key="grid"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4"
                          >
                            {resourcesData[lang].first_aid.map((item, i) => {
                              // Define custom visual configurations for each emergency
                              const visuals: Record<number, { img: string, gradient: string, color: string, desc: string }> = {
                                0: { 
                                  img: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=400&q=80", 
                                  gradient: "from-amber-500/10 to-amber-500/0 hover:border-amber-500/45", 
                                  color: "text-amber-500",
                                  desc: lang === 'bn' ? 'কেটে যাওয়া অংশে ড্রেসিং' : 'Minor cuts & abrasions'
                                },
                                1: { 
                                  img: "https://images.unsplash.com/photo-1603398938378-e54eab446dde?auto=format&fit=crop&w=400&q=80", 
                                  gradient: "from-rose-500/10 to-rose-500/0 hover:border-rose-500/45", 
                                  color: "text-rose-500",
                                  desc: lang === 'bn' ? 'পোড়া অংশ ঠাণ্ডা করা' : 'Thermal & chemical burns'
                                },
                                2: { 
                                  img: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=400&q=80", 
                                  gradient: "from-blue-500/10 to-blue-500/0 hover:border-blue-500/45", 
                                  color: "text-blue-500",
                                  desc: lang === 'bn' ? 'শ্বাসরোধ বা চোকিং সমাধান' : 'Choking & airway clearance'
                                },
                                3: { 
                                  img: "https://images.unsplash.com/photo-1504813184591-015556c5c47d?auto=format&fit=crop&w=400&q=80", 
                                  gradient: "from-emerald-500/10 to-emerald-500/0 hover:border-emerald-500/45", 
                                  color: "text-emerald-500",
                                  desc: lang === 'bn' ? 'সাপ কাটলে নিরাপদ পদক্ষেপ' : 'Snake bite stabilization'
                                },
                                4: { 
                                  img: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=400&q=80", 
                                  gradient: "from-sky-500/10 to-sky-500/0 hover:border-sky-500/45", 
                                  color: "text-sky-500",
                                  desc: lang === 'bn' ? 'পানিতে ডোবা রোগীকে বাঁচানো' : 'Drowning resuscitation'
                                },
                                5: { 
                                  img: "https://images.unsplash.com/photo-1584036561566-baf8f5f1b144?auto=format&fit=crop&w=400&q=80", 
                                  gradient: "from-purple-500/10 to-purple-500/0 hover:border-purple-500/45", 
                                  color: "text-purple-500",
                                  desc: lang === 'bn' ? 'বৈদ্যুতিক আঘাত ও হার্ট অ্যাটাক' : 'Electric shock treatment'
                                }
                              };
                              const v = visuals[i] || visuals[0];

                              return (
                                <div 
                                  key={i} 
                                  onClick={() => setSelectedFirstAid(i)}
                                  className={`group border rounded-xl overflow-hidden cursor-pointer transition-all bg-gradient-to-b ${v.gradient} ${
                                    theme === 'dark' ? 'bg-slate-950 border-slate-800' : 'bg-slate-50 border-slate-100'
                                  }`}
                                >
                                  <div className="relative aspect-[16/9] overflow-hidden">
                                    <img 
                                      src={v.img} 
                                      alt={item.title} 
                                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                      referrerPolicy="no-referrer"
                                    />
                                    <div className="absolute inset-0 bg-slate-950/20 group-hover:bg-slate-950/10 transition-colors"></div>
                                    <div className={`absolute bottom-2 left-2 px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider bg-slate-950/80 text-white`}>
                                      {lang === 'bn' ? 'ক্লিক করুন' : 'Click to View'}
                                    </div>
                                  </div>
                                  <div className="p-4">
                                    <h5 className={`text-xs font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>{item.title}</h5>
                                    <p className={`text-[10px] mt-1 ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>{v.desc}</p>
                                    <div className="flex items-center gap-1 mt-3 text-[10px] font-bold text-blue-500 group-hover:translate-x-1 transition-transform">
                                      {lang === 'bn' ? 'ধাপগুলো দেখুন' : 'View step-by-step'} <ChevronRight size={12} />
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </motion.div>
                        ) : (
                          /* Detailed Step-by-Step Infographic Mode */
                          <motion.div 
                            key="detail"
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            className="grid grid-cols-1 md:grid-cols-12 gap-6"
                          >
                            {/* Infographic Illustration Panel (Left/Top) */}
                            <div className="md:col-span-4 space-y-4">
                              <div className={`border rounded-xl overflow-hidden relative ${
                                theme === 'dark' ? 'border-slate-800' : 'border-slate-200'
                              }`}>
                                <img 
                                  src={
                                    selectedFirstAid === 0 ? "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80" :
                                    selectedFirstAid === 1 ? "https://images.unsplash.com/photo-1603398938378-e54eab446dde?auto=format&fit=crop&w=600&q=80" :
                                    selectedFirstAid === 2 ? "https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=600&q=80" :
                                    selectedFirstAid === 3 ? "https://images.unsplash.com/photo-1504813184591-015556c5c47d?auto=format&fit=crop&w=600&q=80" :
                                    selectedFirstAid === 4 ? "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=600&q=80" :
                                    "https://images.unsplash.com/photo-1584036561566-baf8f5f1b144?auto=format&fit=crop&w=600&q=80"
                                  } 
                                  alt="First Aid Category" 
                                  className="w-full aspect-square object-cover"
                                  referrerPolicy="no-referrer"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent flex flex-col justify-end p-4">
                                  <span className="text-[9px] uppercase font-extrabold text-blue-400 tracking-wider">
                                    {lang === 'bn' ? 'জরুরি প্রথম চিকিৎসা' : 'First Aid Protocol'}
                                  </span>
                                  <h4 className="text-white text-sm font-black mt-1">
                                    {resourcesData[lang].first_aid[selectedFirstAid].title}
                                  </h4>
                                </div>
                              </div>

                              {/* Crucial "What NOT to Do" warning section */}
                              <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-4">
                                <div className="flex items-center gap-2 text-rose-500 mb-2">
                                  <ShieldAlert size={14} />
                                  <span className="text-[10px] font-bold uppercase tracking-wider">{lang === 'bn' ? 'কখনই যা করবেন না' : 'What NOT to Do'}</span>
                                </div>
                                <p className={`text-[10px] leading-relaxed ${theme === 'dark' ? 'text-rose-300/80' : 'text-rose-900/85'}`}>
                                  {selectedFirstAid === 0 ? (lang === 'bn' ? 'ক্ষতে ময়লা হাত দেবেন না, নোংরা কাপড় দিয়ে বাঁধবেন না।' : 'Never touch wounds with dirty hands or tie them with unhygienic cloths.') :
                                   selectedFirstAid === 1 ? (lang === 'bn' ? 'পোড়া চামড়ায় বরফ লাগাবেন না, বা ফোস্কা গালাবেন না।' : 'Never apply direct ice to burnt skin, or break the blisters.') :
                                   selectedFirstAid === 2 ? (lang === 'bn' ? 'ব্যক্তি অচেতন হলে মুখে কোনো খাবার বা পানি দেবেন না।' : 'Never give water or food to a choking victim if they lose consciousness.') :
                                   selectedFirstAid === 3 ? (lang === 'bn' ? 'মুখ দিয়ে বিষ চুষে বের করার চেষ্টা করবেন না, কার্বলিক এসিড লাগাবেন না।' : 'Never attempt to suck out the venom with your mouth, or apply carbolic acid.') :
                                   selectedFirstAid === 4 ? (lang === 'bn' ? 'শ্বাস ফিরলে রোগীকে সরাসরি চিৎ করে শুইয়ে রাখবেন না, কাত করে দিন।' : 'Never keep a recovered victim flat on their back, place them in recovery position.') :
                                   (lang === 'bn' ? 'আক্রান্ত ব্যক্তিকে খালি হাতে স্পর্শ করবেন না যতক্ষণ না বিদ্যুৎ বন্ধ হয়।' : 'Never touch the electrocuted person with bare hands until the power is off.')}
                                </p>
                              </div>
                            </div>

                            {/* Infographic Sequential Steps (Right/Bottom) */}
                            <div className="md:col-span-8 space-y-4">
                              <h5 className={`text-xs font-bold uppercase tracking-widest ${theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}`}>
                                {lang === 'bn' ? 'ধাপে ধাপে উদ্ধার প্রণালী' : 'Step-by-Step Rescue Sequence'}
                              </h5>
                              <div className="space-y-3">
                                {resourcesData[lang].first_aid[selectedFirstAid].steps.map((step, idx) => (
                                  <div 
                                    key={idx} 
                                    className={`flex gap-4 p-4 rounded-xl border relative transition-all duration-300 ${
                                      theme === 'dark' 
                                        ? 'bg-slate-950 border-slate-800/80 hover:border-slate-700' 
                                        : 'bg-slate-50/50 border-slate-100 hover:border-slate-200 shadow-sm'
                                    }`}
                                  >
                                    <div className="flex flex-col items-center gap-1.5 shrink-0">
                                      <div className={`w-7 h-7 rounded-full flex items-center justify-center font-mono font-black text-xs ${
                                        idx === 0 
                                          ? 'bg-emerald-500 text-white ring-4 ring-emerald-500/20' 
                                          : theme === 'dark' ? 'bg-slate-800 text-slate-300' : 'bg-slate-200 text-slate-700'
                                      }`}>
                                        {idx + 1}
                                      </div>
                                      {idx < resourcesData[lang].first_aid[selectedFirstAid].steps.length - 1 && (
                                        <div className={`w-0.5 h-8 border-dashed border-l-2 ${theme === 'dark' ? 'border-slate-800' : 'border-slate-300'}`}></div>
                                      )}
                                    </div>
                                    <div className="pt-0.5">
                                      <h6 className={`text-xs font-bold ${
                                        idx === 0 
                                          ? 'text-emerald-500' 
                                          : theme === 'dark' ? 'text-slate-200' : 'text-slate-800'
                                      }`}>
                                        {idx === 0 ? (lang === 'bn' ? '১ম করণীয় পদক্ষেপ' : 'Immediate First Action') : `${lang === 'bn' ? 'ধাপ' : 'Step'} ${idx + 1}`}
                                      </h6>
                                      <p className="text-[10px] text-slate-500 leading-relaxed mt-1">
                                        {step}
                                      </p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Nutrition Visual Showcase Section */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className={`border rounded-2xl p-6 ${
                        theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                      }`}>
                        <h4 className={`text-xs font-bold mb-6 uppercase tracking-wider flex items-center gap-2 ${
                          theme === 'dark' ? 'text-white' : 'text-slate-900'
                        }`}>
                          <Utensils size={14} className="text-amber-500" /> {t.nutrition_guide}
                        </h4>
                        
                        {/* Interactive local diet charts */}
                        <div className="space-y-4">
                          {resourcesData[lang].nutrition.map((item, i) => {
                            // Map nutritional values for visualization
                            const nutritionScores: Record<number, { score: number, color: string }> = {
                              0: { score: 95, color: "bg-amber-500" }, // Mola Fish (Vitamin A king)
                              1: { score: 88, color: "bg-rose-500" },  // Lal Shak (Iron powerhouse)
                              2: { score: 75, color: "bg-emerald-500" }, // Jackfruit (Fiber/Energy)
                              3: { score: 80, color: "bg-blue-500" }     // Lentils (Dal - Protein)
                            };
                            const n = nutritionScores[i] || { score: 70, color: "bg-indigo-500" };

                            return (
                              <div key={i} className={`p-4 rounded-xl border flex flex-col gap-3 transition-all ${
                                theme === 'dark' ? 'bg-slate-950 border-slate-800/80 hover:border-slate-800' : 'bg-slate-50 border-slate-100 hover:border-slate-200 shadow-sm'
                              }`}>
                                <div className="flex items-center gap-3">
                                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                                    theme === 'dark' ? 'bg-amber-500/10 text-amber-500' : 'bg-amber-100 text-amber-600'
                                  }`}>
                                    <Utensils size={14} />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <h5 className={`text-xs font-bold truncate ${theme === 'dark' ? 'text-slate-200' : 'text-slate-800'}`}>{item.food}</h5>
                                    <p className="text-[10px] text-slate-500 leading-normal line-clamp-2 mt-0.5">{item.benefits}</p>
                                  </div>
                                </div>
                                {/* Infographic Health Bar */}
                                <div className="space-y-1">
                                  <div className="flex justify-between text-[9px] font-bold text-slate-400">
                                    <span>{lang === 'bn' ? 'পুষ্টি ঘনত্ব সূচক' : 'Nutrient Density Index'}</span>
                                    <span className={theme === 'dark' ? 'text-slate-300' : 'text-slate-700'}>{n.score}%</span>
                                  </div>
                                  <div className={`w-full h-1.5 rounded-full overflow-hidden ${theme === 'dark' ? 'bg-slate-900' : 'bg-slate-200'}`}>
                                    <motion.div 
                                      initial={{ width: 0 }}
                                      animate={{ width: `${n.score}%` }}
                                      transition={{ duration: 1, delay: i * 0.1 }}
                                      className={`h-full rounded-full ${n.color}`}
                                    ></motion.div>
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Visual Immunization Timeline */}
                      <div className={`border rounded-2xl p-6 ${
                        theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                      }`}>
                        <h4 className={`text-xs font-bold mb-6 uppercase tracking-wider flex items-center gap-2 ${
                          theme === 'dark' ? 'text-white' : 'text-slate-900'
                        }`}>
                          <Syringe size={14} className="text-blue-500" /> {t.immunization_schedule}
                        </h4>

                        <div className="relative border-l border-slate-800/15 pl-4 ml-2 space-y-5">
                          {resourcesData[lang].immunization.map((item, i) => (
                            <div key={i} className="relative group">
                              {/* Timeline bullet */}
                              <div className={`absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full ring-4 transition-all ${
                                theme === 'dark' 
                                  ? 'bg-blue-500 ring-slate-900 group-hover:ring-blue-500/20' 
                                  : 'bg-blue-500 ring-white group-hover:ring-blue-500/20'
                              }`}></div>
                              
                              <div className="flex flex-col gap-1.5">
                                <span className={`text-[10px] font-bold uppercase tracking-wider ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                                  {item.age}
                                </span>
                                <div className="flex flex-wrap gap-1.5">
                                  {item.vaccines.map((v, j) => (
                                    <span key={j} className={`text-[10px] px-2 py-0.5 rounded-lg border font-mono font-bold transition-all ${
                                      theme === 'dark' 
                                        ? 'bg-blue-500/10 text-blue-400 border-blue-500/20 hover:border-blue-500/40' 
                                        : 'bg-blue-50 text-blue-600 border-blue-100 hover:border-blue-200'
                                    }`}>
                                      {v}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const PatientPortal = () => {
  const [patientId, setPatientId] = useState('MC-8829-X');
  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchPatient();
  }, []);

  const fetchPatient = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/patient/${patientId}`);
      if (res.ok) {
        const data = await res.json();
        setPatient(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (!patient) return <div className="p-8 text-center">Loading Health Records...</div>;

  return (
    <div className="min-h-screen bg-slate-50 pb-20">
      {/* Top Bar */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center text-white">
              <Activity size={18} />
            </div>
            <span className="font-bold text-slate-900 tracking-tight">MedCard Portal</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-bold text-slate-900">{patient.name}</p>
              <p className="text-[10px] text-slate-500 uppercase tracking-wider">Patient ID: {patient.id}</p>
            </div>
            <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-600 border border-slate-200">
              <User size={20} />
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Profile & Insurance */}
          <div className="space-y-8">
            <Card>
              <div className="p-6">
                <h2 className="text-sm font-bold text-slate-900 mb-6 flex items-center gap-2">
                  <User size={16} className="text-emerald-600" /> Personal Profile
                </h2>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-slate-500">Blood Type</span>
                    <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-1 rounded">{patient.blood_type}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-slate-500">Date of Birth</span>
                    <span className="text-xs font-medium text-slate-900">{patient.dob}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block mb-2">Known Allergies</span>
                    <div className="flex flex-wrap gap-2">
                      {patient.allergies.split(',').map((a, i) => (
                        <span key={i} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-1 rounded-md">
                          {a.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="bg-emerald-900 text-white border-none">
              <div className="p-6">
                <h2 className="text-sm font-bold mb-6 flex items-center gap-2">
                  <ShieldCheck size={16} className="text-emerald-400" /> Insurance Coverage
                </h2>
                <div className="space-y-4">
                  <div>
                    <p className="text-[10px] text-emerald-400 uppercase font-bold">Provider</p>
                    <p className="text-sm font-medium">{patient.insurance_provider}</p>
                  </div>
                  <div className="flex justify-between">
                    <div>
                      <p className="text-[10px] text-emerald-400 uppercase font-bold">Policy ID</p>
                      <p className="text-sm font-medium">{patient.insurance_id}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-emerald-400 uppercase font-bold">Status</p>
                      <p className="text-sm font-bold text-emerald-300">{patient.insurance_status}</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </div>

          {/* Right Column: Records & Prescriptions */}
          <div className="lg:col-span-2 space-y-8">
            {/* Quick Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <p className="text-[10px] text-slate-400 uppercase font-bold mb-1">Total Visits</p>
                <p className="text-2xl font-bold text-slate-900">{patient.records.length}</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <p className="text-[10px] text-slate-400 uppercase font-bold mb-1">Active Meds</p>
                <p className="text-2xl font-bold text-slate-900">{patient.prescriptions.length}</p>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hidden sm:block">
                <p className="text-[10px] text-slate-400 uppercase font-bold mb-1">Upcoming</p>
                <p className="text-2xl font-bold text-slate-900">{patient.appointments.length}</p>
              </div>
            </div>

            {/* Appointments */}
            <section>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Calendar size={16} className="text-emerald-600" /> Upcoming Appointments
                </h2>
                <button className="text-xs font-bold text-emerald-600 hover:underline">Book New</button>
              </div>
              <div className="space-y-3">
                {patient.appointments.map((app) => (
                  <div key={app.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 bg-emerald-50 rounded-xl flex flex-col items-center justify-center text-emerald-600 border border-emerald-100">
                      <span className="text-[10px] font-bold uppercase">{app.date.split('-')[1]}</span>
                      <span className="text-lg font-black leading-none">{app.date.split('-')[2]}</span>
                    </div>
                    <div className="flex-1">
                      <h4 className="text-sm font-bold text-slate-900">{app.reason}</h4>
                      <p className="text-xs text-slate-500">{app.doctor_name} • {app.time}</p>
                    </div>
                    <Badge variant="success">Confirmed</Badge>
                  </div>
                ))}
              </div>
            </section>

            {/* Prescriptions */}
            <section>
              <h2 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                <Pill size={16} className="text-emerald-600" /> Current Medications
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {patient.prescriptions.map((p) => (
                  <Card key={p.id}>
                    <div className="p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="text-sm font-bold text-slate-900">{p.medication}</h4>
                          <div className="mt-1">
                            <Badge variant={p.status === 'active' ? 'success' : p.status === 'completed' ? 'default' : 'warning'}>
                              {p.status}
                            </Badge>
                          </div>
                        </div>
                        <Badge>{p.dosage}</Badge>
                      </div>
                      <p className="text-xs text-slate-500 mb-4 flex items-center gap-1">
                        <Clock size={12} /> {p.frequency}
                      </p>
                      <div className="flex justify-between items-center pt-3 border-t border-slate-100">
                        <span className="text-[10px] text-slate-400 uppercase font-bold">Ends {p.end_date}</span>
                        <button className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Refill Request</button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </section>

            {/* Medical History */}
            <section>
              <h2 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
                <FileText size={16} className="text-emerald-600" /> Medical History Timeline
              </h2>
              <div className="space-y-4">
                {patient.records.map((record) => (
                  <div key={record.id} className="relative pl-8 before:absolute before:left-3 before:top-0 before:bottom-0 before:w-px before:bg-slate-200 last:before:h-8">
                    <div className="absolute left-0 top-1 w-6 h-6 bg-white border-2 border-emerald-500 rounded-full flex items-center justify-center z-10">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                    </div>
                    <Card>
                      <div className="p-5">
                        <div className="flex justify-between items-start mb-2">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{record.date}</p>
                          <Badge variant={record.type === 'emergency' ? 'danger' : 'default'}>{record.type}</Badge>
                        </div>
                        <h4 className="text-sm font-bold text-slate-900 mb-2">{record.diagnosis}</h4>
                        <p className="text-xs text-slate-500 leading-relaxed mb-4">{record.notes}</p>
                        <div className="flex items-center gap-2 text-[10px] text-slate-400 font-bold uppercase">
                          <Stethoscope size={12} /> {record.doctor_name}
                        </div>
                      </div>
                    </Card>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [view, setView] = useState<'landing' | 'patient' | 'doctor'>('landing');

  if (view === 'landing') {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-6">
        <div className="max-w-4xl w-full text-center space-y-12">
          <div className="space-y-4">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-20 h-20 bg-emerald-600 rounded-3xl mx-auto flex items-center justify-center text-white shadow-xl shadow-emerald-200"
            >
              <Activity size={40} />
            </motion.div>
            <h1 className="text-5xl font-black text-slate-900 tracking-tighter">MedCard</h1>
            <p className="text-slate-500 text-lg max-w-xl mx-auto">
              The next generation of medical record management. One card, your entire health history.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <motion.button
              whileHover={{ y: -5 }}
              onClick={() => setView('doctor')}
              className="group p-8 bg-slate-900 rounded-3xl text-left border border-slate-800 transition-all hover:shadow-2xl hover:shadow-blue-900/20"
            >
              <div className="w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white mb-6 group-hover:scale-110 transition-transform">
                <Stethoscope size={24} />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Doctor Terminal</h3>
              <p className="text-slate-400 text-sm">Access patient records, prescribe medications, and update health history via card reader interface.</p>
              <div className="mt-6 flex items-center gap-2 text-blue-400 text-xs font-bold uppercase tracking-widest">
                Launch Terminal <ChevronRight size={14} />
              </div>
            </motion.button>

            <motion.button
              whileHover={{ y: -5 }}
              onClick={() => setView('patient')}
              className="group p-8 bg-white rounded-3xl text-left border border-slate-200 transition-all hover:shadow-2xl hover:shadow-emerald-900/10"
            >
              <div className="w-12 h-12 bg-emerald-600 rounded-2xl flex items-center justify-center text-white mb-6 group-hover:scale-110 transition-transform">
                <User size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-2">Patient Portal</h3>
              <p className="text-slate-500 text-sm">View your personal health records, prescriptions, and manage appointments from anywhere.</p>
              <div className="mt-6 flex items-center gap-2 text-emerald-600 text-xs font-bold uppercase tracking-widest">
                Open Portal <ChevronRight size={14} />
              </div>
            </motion.button>
          </div>

          <div className="pt-12 border-t border-slate-100 flex flex-wrap justify-center gap-8 opacity-50 grayscale">
            <div className="flex items-center gap-2 font-bold text-slate-400"><ShieldCheck size={20} /> HIPAA COMPLIANT</div>
            <div className="flex items-center gap-2 font-bold text-slate-400"><CreditCard size={20} /> NFC INTEGRATED</div>
            <div className="flex items-center gap-2 font-bold text-slate-400"><CheckCircle2 size={20} /> ISO CERTIFIED</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <button 
        onClick={() => setView('landing')}
        className="fixed bottom-6 right-6 z-50 bg-white/80 backdrop-blur-md border border-slate-200 text-slate-900 px-4 py-2 rounded-full shadow-lg font-bold text-xs flex items-center gap-2 hover:bg-white transition-all"
      >
        <LogOut size={14} /> Switch View
      </button>
      {view === 'doctor' ? <DoctorTerminal /> : <PatientPortal />}
    </div>
  );
}
