export interface Patient {
  id: string;
  name: string;
  dob: string;
  blood_type: string;
  allergies: string;
  insurance_provider: string;
  insurance_id: string;
  insurance_status: string;
  records: MedicalRecord[];
  prescriptions: Prescription[];
  labReports: LabReport[];
  appointments: Appointment[];
}

export interface MedicalRecord {
  id: number;
  date: string;
  doctor_name: string;
  diagnosis: string;
  notes: string;
  type: 'checkup' | 'emergency' | 'specialist';
}

export interface Prescription {
  id: number;
  record_id?: number;
  lab_report_id?: number;
  medication: string;
  dosage: string;
  frequency: string;
  status: 'active' | 'completed' | 'discontinued';
  start_date: string;
  end_date: string;
}

export interface LabReport {
  id: number;
  test_name: string;
  result: string;
  status: 'normal' | 'abnormal' | 'pending';
  date: string;
}

export interface Appointment {
  id: number;
  date: string;
  time: string;
  reason: string;
  doctor_name: string;
}

export interface Notification {
  id: number;
  user_id: string;
  title: string;
  message: string;
  type: 'appointment' | 'prescription' | 'lab' | 'system';
  is_read: number;
  created_at: string;
}
