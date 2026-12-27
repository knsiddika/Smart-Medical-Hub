
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
require("dotenv").config();

const pool = require("./db");
const app = express();

app.use(helmet());
app.use(cors({
    origin: "http://127.0.0.1:5500"
}));
app.use(express.json());

// HOME
app.get("/", (req, res) => {
    res.json({
        message: "Smart Medical Hub Backend is Running!"
    });
});

// DATABASE TEST
app.get("/api/db-test", async (req, res) => {
    try {
        const result = await pool.query("SELECT NOW()");

        res.json({
            success: true,
            message: "Database Connected Successfully!",
            time: result.rows[0].now
        });
    } catch (error) {
        console.error("Database Error:", error);

        res.status(500).json({
            success: false,
            message: "Database Connection Failed"
        });
    }
});

// ===============================
// PATIENT API
// ===============================

// GET PATIENTS
app.get("/api/patients", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM patients ORDER BY id DESC"
        );

        res.json({
            success: true,
            patients: result.rows
        });
    } catch (error) {
        console.error("GET Patients:", error);

        res.status(500).json({
            success: false,
            message: "Failed to load patients"
        });
    }
});

// ADD PATIENT
app.post("/api/patients", async (req, res) => {
    try {
        const { name, phone, age, gender } = req.body;

        if (!name || !phone || age === undefined ||
            age === "" || !gender) {
            return res.status(400).json({
                success: false,
                message: "All patient fields are required"
            });
        }

        const result = await pool.query(
            `INSERT INTO patients
            (name, phone, age, gender)
            VALUES ($1, $2, $3, $4)
            RETURNING *`,
            [
                String(name).trim(),
                String(phone).trim(),
                Number(age),
                gender
            ]
        );

        res.status(201).json({
            success: true,
            patient: result.rows[0]
        });
    } catch (error) {
        console.error("POST Patients:", error);

        res.status(500).json({
            success: false,
            message: "Failed to add patient"
        });
    }
});

// DELETE PATIENT
app.delete("/api/patients/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid patient ID"
            });
        }

        const result = await pool.query(
            "DELETE FROM patients WHERE id = $1 RETURNING id",
            [id]
        );

        if (!result.rowCount) {
            return res.status(404).json({
                success: false,
                message: "Patient not found"
            });
        }

        res.json({
            success: true,
            message: "Patient deleted successfully"
        });
    } catch (error) {
        console.error("DELETE Patients:", error);

        if (error.code === "23503") {
            return res.status(409).json({
                success: false,
                message: "এই patient-এর appointment আছে। আগে appointment delete করতে হবে।"
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to delete patient"
        });
    }
});

// ===============================
// DOCTOR API
// ===============================

// GET DOCTORS
app.get("/api/doctors", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM doctors ORDER BY id DESC"
        );

        res.json({
            success: true,
            doctors: result.rows
        });
    } catch (error) {
        console.error("GET Doctors:", error);

        res.status(500).json({
            success: false,
            message: "Failed to load doctors. Check doctors table."
        });
    }
});

// ADD DOCTOR
app.post("/api/doctors", async (req, res) => {
    try {
        const { name, specialty, phone, time } = req.body;

        if (!name || !specialty || !phone || !time) {
            return res.status(400).json({
                success: false,
                message: "All doctor fields are required"
            });
        }

        const result = await pool.query(
            `INSERT INTO doctors
            (name, specialization, phone, available_time)
            VALUES ($1, $2, $3, $4)
            RETURNING *`,
            [
                String(name).trim(),
                specialty,
                String(phone).trim(),
                String(time).trim()
            ]
        );

        res.status(201).json({
            success: true,
            doctor: result.rows[0]
        });
    } catch (error) {
        console.error("POST Doctors:", error);

        res.status(500).json({
            success: false,
            message: "Failed to add doctor. Check doctors table columns."
        });
    }
});

// DELETE DOCTOR
app.delete("/api/doctors/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid doctor ID"
            });
        }

        const result = await pool.query(
            "DELETE FROM doctors WHERE id = $1 RETURNING id",
            [id]
        );

        if (!result.rowCount) {
            return res.status(404).json({
                success: false,
                message: "Doctor not found"
            });
        }

        res.json({
            success: true,
            message: "Doctor deleted successfully"
        });
    } catch (error) {
        console.error("DELETE Doctors:", error);

        if (error.code === "23503") {
            return res.status(409).json({
                success: false,
                message: "এই doctor-এর appointment আছে। আগে appointment delete করতে হবে।"
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to delete doctor"
        });
    }
});

// ===============================
// APPOINTMENT API
// ===============================

// GET APPOINTMENTS
app.get("/api/appointments", async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT
                a.id,
                a.patient_id,
                a.doctor_id,
                a.appointment_date,
                a.appointment_time,
                a.status,
                p.name AS patient_name,
                d.name AS doctor_name
             FROM appointments a
             JOIN patients p ON p.id = a.patient_id
             JOIN doctors d ON d.id = a.doctor_id
             ORDER BY a.appointment_date DESC,
             a.appointment_time DESC,
             a.id DESC`
        );

        res.json({
            success: true,
            appointments: result.rows
        });
    } catch (error) {
        console.error("GET Appointments:", error);

        res.status(500).json({
            success: false,
            message: "Failed to load appointments"
        });
    }
});

// BOOK APPOINTMENT
app.post("/api/appointments", async (req, res) => {
    try {
        const {
            patient_id,
            doctor_id,
            appointment_date,
            appointment_time
        } = req.body;

        const patientId = Number(patient_id);
        const doctorId = Number(doctor_id);

        if (
            !Number.isInteger(patientId) ||
            patientId <= 0 ||
            !Number.isInteger(doctorId) ||
            doctorId <= 0 ||
            !appointment_date ||
            !appointment_time
        ) {
            return res.status(400).json({
                success: false,
                message: "Patient, doctor, date and time are required"
            });
        }

        const result = await pool.query(
            `INSERT INTO appointments
            (patient_id, doctor_id, appointment_date,
             appointment_time, status)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING *`,
            [
                patientId,
                doctorId,
                appointment_date,
                appointment_time,
                "Scheduled"
            ]
        );

        res.status(201).json({
            success: true,
            appointment: result.rows[0]
        });
    } catch (error) {
        console.error("POST Appointments:", error);

        if (error.code === "23503") {
            return res.status(400).json({
                success: false,
                message: "Selected patient or doctor does not exist"
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to book appointment"
        });
    }
});

// DELETE APPOINTMENT
app.delete("/api/appointments/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid appointment ID"
            });
        }

        const result = await pool.query(
            "DELETE FROM appointments WHERE id = $1 RETURNING id",
            [id]
        );

        if (!result.rowCount) {
            return res.status(404).json({
                success: false,
                message: "Appointment not found"
            });
        }

        res.json({
            success: true,
            message: "Appointment deleted successfully"
        });
    } catch (error) {
        console.error("DELETE Appointments:", error);

        res.status(500).json({
            success: false,
            message: "Failed to delete appointment"
        });
    }
});

// JSON ERROR HANDLER
app.use((error, req, res, next) => {
    if (error instanceof SyntaxError && "body" in error) {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON body"
        });
    }

    next(error);
});

// UNKNOWN ROUTE
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API route not found"
    });
});

// START SERVER
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
