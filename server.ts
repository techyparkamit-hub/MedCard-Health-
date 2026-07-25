import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";

const db = new Database("medcard.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS patients (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    dob TEXT,
    blood_type TEXT,
    allergies TEXT,
    insurance_provider TEXT,
    insurance_id TEXT,
    insurance_status TEXT
  );

  CREATE TABLE IF NOT EXISTS records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id TEXT,
    date TEXT,
    doctor_name TEXT,
    diagnosis TEXT,
    notes TEXT,
    type TEXT, -- 'checkup', 'emergency', 'specialist'
    FOREIGN KEY(patient_id) REFERENCES patients(id)
  );

  CREATE TABLE IF NOT EXISTS prescriptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id TEXT,
    record_id INTEGER,
    lab_report_id INTEGER,
    medication TEXT,
    dosage TEXT,
    frequency TEXT,
    status TEXT DEFAULT 'active', -- 'active', 'completed', 'discontinued'
    start_date TEXT,
    end_date TEXT,
    FOREIGN KEY(patient_id) REFERENCES patients(id),
    FOREIGN KEY(record_id) REFERENCES records(id),
    FOREIGN KEY(lab_report_id) REFERENCES lab_reports(id)
  );

  CREATE TABLE IF NOT EXISTS lab_reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id TEXT,
    test_name TEXT,
    result TEXT,
    status TEXT, -- 'normal', 'abnormal', 'pending'
    date TEXT,
    FOREIGN KEY(patient_id) REFERENCES patients(id)
  );

  CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id TEXT,
    date TEXT,
    time TEXT,
    reason TEXT,
    doctor_name TEXT,
    FOREIGN KEY(patient_id) REFERENCES patients(id)
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT, -- patient_id or 'doctor'
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT, -- 'appointment', 'prescription', 'lab', 'system'
    is_read INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Seed data if empty
const rowCount = db.prepare("SELECT COUNT(*) as count FROM patients").get() as { count: number };
if (rowCount.count === 0) {
  const insertPatient = db.prepare(`
    INSERT INTO patients (id, name, dob, blood_type, allergies, insurance_provider, insurance_id, insurance_status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  insertPatient.run("MC-8829-X", "John Doe", "1985-05-12", "A+", "Penicillin, Peanuts", "BlueShield Health", "BS-992011", "Active");
  insertPatient.run("MC-4412-Y", "Jane Smith", "1992-11-24", "O-", "None", "Aetna Global", "AE-772100", "Active");

  db.prepare("INSERT INTO records (patient_id, date, doctor_name, diagnosis, notes, type) VALUES (?, ?, ?, ?, ?, ?)").run(
    "MC-8829-X", "2024-01-15", "Dr. Sarah Wilson", "Seasonal Influenza", "Patient presented with high fever and cough.", "checkup"
  );
  
  db.prepare("INSERT INTO prescriptions (patient_id, medication, dosage, frequency, status, start_date, end_date) VALUES (?, ?, ?, ?, ?, ?, ?)").run(
    "MC-8829-X", "Amoxicillin", "500mg", "Twice daily", "active", "2024-01-15", "2024-01-22"
  );

  db.prepare("INSERT INTO lab_reports (patient_id, test_name, result, status, date) VALUES (?, ?, ?, ?, ?)").run(
    "MC-8829-X", "Blood Glucose", "95 mg/dL", "normal", "2024-01-16"
  );

  db.prepare("INSERT INTO appointments (patient_id, date, time, reason, doctor_name) VALUES (?, ?, ?, ?, ?)").run(
    "MC-8829-X", "2024-03-10", "10:30 AM", "Annual Physical", "Dr. Sarah Wilson"
  );

  db.prepare("INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)").run(
    "doctor", "New Appointment", "John Doe scheduled an Annual Physical for March 10th.", "appointment"
  );
  db.prepare("INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)").run(
    "MC-8829-X", "Medication Reminder", "Time to take your Amoxicillin (500mg).", "prescription"
  );
}

async function startServer() {
  const app = express();
  app.use(express.json());
  const PORT = 3000;

  // API Routes
  app.get("/api/patients", (req, res) => {
    const patients = db.prepare("SELECT id, name FROM patients").all();
    res.json(patients);
  });

  app.get("/api/notifications/:userId", (req, res) => {
    const notifications = db.prepare("SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC").all(req.params.userId);
    res.json(notifications);
  });

  app.post("/api/notifications/:userId/read", (req, res) => {
    db.prepare("UPDATE notifications SET is_read = 1 WHERE user_id = ?").run(req.params.userId);
    res.json({ success: true });
  });

  app.get("/api/patient/:id", (req, res) => {
    const patient = db.prepare("SELECT * FROM patients WHERE id = ?").get(req.params.id);
    if (!patient) return res.status(404).json({ error: "Patient not found" });
    
    const records = db.prepare("SELECT * FROM records WHERE patient_id = ? ORDER BY date DESC").all(req.params.id);
    const prescriptions = db.prepare("SELECT * FROM prescriptions WHERE patient_id = ?").all(req.params.id);
    const labReports = db.prepare("SELECT * FROM lab_reports WHERE patient_id = ?").all(req.params.id);
    const appointments = db.prepare("SELECT * FROM appointments WHERE patient_id = ? ORDER BY date ASC").all(req.params.id);

    res.json({ ...patient, records, prescriptions, labReports, appointments });
  });

  app.post("/api/patient/:id/record", (req, res) => {
    const { date, doctor_name, diagnosis, notes, type } = req.body;
    const info = db.prepare(`
      INSERT INTO records (patient_id, date, doctor_name, diagnosis, notes, type)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(req.params.id, date, doctor_name, diagnosis, notes, type);
    res.json({ id: info.lastInsertRowid });
  });

  app.post("/api/patient/:id/prescription", (req, res) => {
    const { medication, dosage, frequency, status, start_date, end_date, record_id, lab_report_id } = req.body;
    const info = db.prepare(`
      INSERT INTO prescriptions (patient_id, medication, dosage, frequency, status, start_date, end_date, record_id, lab_report_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(req.params.id, medication, dosage, frequency, status || 'active', start_date, end_date, record_id || null, lab_report_id || null);
    res.json({ id: info.lastInsertRowid });
  });

  app.post("/api/patient/:id/appointment", (req, res) => {
    const { date, time, reason, doctor_name } = req.body;
    const info = db.prepare(`
      INSERT INTO appointments (patient_id, date, time, reason, doctor_name)
      VALUES (?, ?, ?, ?, ?)
    `).run(req.params.id, date, time, reason, doctor_name);
    res.json({ id: info.lastInsertRowid });
  });

  app.put("/api/patient/:id/appointment/:appointmentId", (req, res) => {
    const { date, time, reason, doctor_name } = req.body;
    db.prepare(`
      UPDATE appointments 
      SET date = ?, time = ?, reason = ?, doctor_name = ?
      WHERE id = ? AND patient_id = ?
    `).run(date, time, reason, doctor_name, req.params.appointmentId, req.params.id);
    res.json({ status: "ok" });
  });

  app.delete("/api/patient/:id/appointment/:appointmentId", (req, res) => {
    db.prepare("DELETE FROM appointments WHERE id = ? AND patient_id = ?")
      .run(req.params.appointmentId, req.params.id);
    res.json({ status: "ok" });
  });

  app.post("/api/patient/:id/lab-report", (req, res) => {
    const { test_name, result, status, date } = req.body;
    const info = db.prepare(`
      INSERT INTO lab_reports (patient_id, test_name, result, status, date)
      VALUES (?, ?, ?, ?, ?)
    `).run(req.params.id, test_name, result, status, date);
    res.json({ id: info.lastInsertRowid });
  });

  app.put("/api/lab-report/:id", (req, res) => {
    const { test_name, result, status, date } = req.body;
    db.prepare(`
      UPDATE lab_reports 
      SET test_name = ?, result = ?, status = ?, date = ?
      WHERE id = ?
    `).run(test_name, result, status, date, req.params.id);
    res.json({ success: true });
  });

  app.delete("/api/lab-report/:id", (req, res) => {
    db.prepare("DELETE FROM lab_reports WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
