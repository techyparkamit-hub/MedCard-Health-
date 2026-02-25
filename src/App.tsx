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
  Trash2
} from 'lucide-react';
import { Patient, MedicalRecord, Prescription, Appointment } from './types';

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
  const [cardId, setCardId] = useState('');
  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'history' | 'prescribe' | 'schedule'>('overview');
  const [showLabForm, setShowLabForm] = useState(false);
  const [showRecordForm, setShowRecordForm] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterStartDate, setFilterStartDate] = useState<string>('');
  const [filterEndDate, setFilterEndDate] = useState<string>('');
  const [editingLabReport, setEditingLabReport] = useState<any | null>(null);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);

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
    <div className="min-h-screen bg-[#0F172A] text-slate-300 font-mono p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 rounded flex items-center justify-center text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]">
              <Stethoscope size={24} />
            </div>
            <div>
              <h1 className="text-white font-bold tracking-tighter text-xl">MED-CORE TERMINAL v4.0</h1>
              <p className="text-[10px] text-slate-500 uppercase tracking-[0.2em]">Secure Medical Interface // Auth: Dr. Sarah Wilson</p>
            </div>
          </div>
          <div className="text-right hidden md:block">
            <p className="text-[10px] text-slate-500 uppercase">System Status</p>
            <p className="text-emerald-500 text-xs flex items-center justify-end gap-1">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" /> ONLINE
            </p>
          </div>
        </div>

        {!patient ? (
          <div className="flex flex-col items-center justify-center py-20">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full max-w-md bg-slate-900 border border-slate-800 p-8 rounded-xl shadow-2xl"
            >
              <div className="flex justify-center mb-6">
                <div className="w-16 h-20 border-2 border-dashed border-slate-700 rounded-lg flex items-center justify-center relative overflow-hidden group">
                  <CreditCard className="text-slate-700 group-hover:text-blue-500 transition-colors" size={32} />
                  <div className="absolute inset-0 bg-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>
              <h2 className="text-center text-white mb-2">INSERT MEDICAL CARD</h2>
              <p className="text-center text-slate-500 text-xs mb-8">Please enter the card ID or scan the patient's NFC chip</p>
              
              <div className="space-y-4">
                <div className="relative">
                  <input 
                    type="text" 
                    placeholder="MC-XXXX-X"
                    className="w-full bg-slate-950 border border-slate-800 rounded px-4 py-3 text-blue-400 focus:outline-none focus:border-blue-500 transition-colors uppercase tracking-widest text-center"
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
                  INITIALIZE SCAN
                </button>
                {error && (
                  <div className="flex items-center gap-2 text-rose-500 text-xs mt-4 bg-rose-500/10 p-3 rounded border border-rose-500/20">
                    <AlertCircle size={14} />
                    <span>{error}</span>
                  </div>
                )}
              </div>
              
              <div className="mt-8 pt-6 border-t border-slate-800">
                <p className="text-[9px] text-slate-600 uppercase text-center">Demo Cards: MC-8829-X, MC-4412-Y</p>
              </div>
            </motion.div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Sidebar Info */}
            <div className="lg:col-span-3 space-y-6">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center text-blue-400 border border-slate-700">
                    <User size={24} />
                  </div>
                  <div>
                    <h3 className="text-white font-bold leading-none mb-1">{patient.name}</h3>
                    <p className="text-[10px] text-slate-500 uppercase">ID: {patient.id}</p>
                  </div>
                </div>
                
                <div className="space-y-4 text-xs">
                  <div className="flex justify-between border-b border-slate-800 pb-2">
                    <span className="text-slate-500 uppercase">DOB</span>
                    <span className="text-slate-300">{patient.dob}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-2">
                    <span className="text-slate-500 uppercase">Blood</span>
                    <span className="text-rose-400 font-bold">{patient.blood_type}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-800 pb-2">
                    <span className="text-slate-500 uppercase">Insurance</span>
                    <span className="text-emerald-400">{patient.insurance_status}</span>
                  </div>
                </div>

                <div className="mt-6">
                  <p className="text-[10px] text-slate-500 uppercase mb-2">Allergies</p>
                  <div className="flex flex-wrap gap-2">
                    {patient.allergies.split(',').map((a, i) => (
                      <span key={i} className="bg-rose-500/10 text-rose-400 border border-rose-500/20 px-2 py-0.5 rounded text-[9px] uppercase">
                        {a.trim()}
                      </span>
                    ))}
                  </div>
                </div>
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
                  { id: 'overview', label: 'Overview', icon: Activity },
                  { id: 'history', label: 'History', icon: FileText },
                  { id: 'prescribe', label: 'Prescribe', icon: Pill },
                  { id: 'schedule', label: 'Schedule', icon: Calendar },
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
