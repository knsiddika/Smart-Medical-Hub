
// =====================================
// SMART MEDICAL HUB
// FRONTEND - DATABASE API VERSION
// =====================================

const API_BASE = "https://smart-medical-hub.onrender.com/api";

const loginForm = document.getElementById("loginForm");

let patients = [];
let doctors = [];
let appointments = [];

// =====================================
// COMMON API FUNCTION
// =====================================

async function apiRequest(path, options = {}) {

    const response = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers: {
            ...(options.body
                ? { "Content-Type": "application/json" }
                : {}),
            ...(options.headers || {})
        }
    });

    let data;

    try {
        data = await response.json();
    } catch {
        throw new Error("Server থেকে সঠিক response পাওয়া যায়নি।");
    }

    if (!response.ok || data.success === false) {
        throw new Error(
            data.message || `Request failed (${response.status})`
        );
    }

    return data;
}

// =====================================
// LOAD PATIENTS
// =====================================

async function loadPatients(searchText = "") {

    try {

        const data = await apiRequest("/patients");

        patients = data.patients || [];

        displayPatients(searchText);

        updateDashboardStats();

    } catch (error) {

        console.error("Load Patients:", error);

        alert(`Patient load হয়নি: ${error.message}`);
    }
}

// =====================================
// LOAD DOCTORS
// =====================================

async function loadDoctors(searchText = "") {

    try {

        const data = await apiRequest("/doctors");

        doctors = data.doctors || [];

        displayDoctors(searchText);

        updateDashboardStats();

    } catch (error) {

        console.error("Load Doctors:", error);

        alert(`Doctor load হয়নি: ${error.message}`);
    }
}

// =====================================
// LOAD APPOINTMENTS
// =====================================

async function loadAppointments() {

    try {

        const data = await apiRequest("/appointments");

        appointments = data.appointments || [];

        displayAppointments();

        updateDashboardStats();

    } catch (error) {

        console.error("Load Appointments:", error);

        alert(`Appointment load হয়নি: ${error.message}`);
    }
}

// =====================================
// LOGIN
// =====================================

loginForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const username =
        document.getElementById("username").value.trim();

    const password =
        document.getElementById("password").value;

    // DEMO LOGIN ONLY
    if (username !== "admin" || password !== "12345") {

        alert("Invalid Username or Password!");

        return;
    }

    document.getElementById("loginPage")
        .classList.add("hidden");

    document.getElementById("dashboardPage")
        .classList.remove("hidden");

    await Promise.all([
        loadPatients(),
        loadDoctors(),
        loadAppointments()
    ]);

});

// =====================================
// LOGOUT
// =====================================

function logout() {

    document.getElementById("dashboardPage")
        .classList.add("hidden");

    document.getElementById("loginPage")
        .classList.remove("hidden");

    loginForm.reset();
}

// =====================================
// PATIENT MANAGEMENT
// =====================================

// ADD PATIENT

document.getElementById("patientForm")
.addEventListener("submit", async function(event) {

    event.preventDefault();

    const patient = {

        name: document.getElementById("patientName")
            .value.trim(),

        phone: document.getElementById("patientPhone")
            .value.trim(),

        age: document.getElementById("patientAge")
            .value,

        gender: document.getElementById("patientGender")
            .value

    };

    try {

        await apiRequest("/patients", {

            method: "POST",

            body: JSON.stringify(patient)

        });

        this.reset();

        await loadPatients();

        alert("Patient Added Successfully!");

    } catch (error) {

        console.error("Add Patient:", error);

        alert(`Patient যোগ হয়নি: ${error.message}`);
    }

});

// DISPLAY PATIENTS

function displayPatients(searchText = "") {

    const patientList =
        document.getElementById("patientList");

    patientList.innerHTML = "";

    const filteredPatients = patients.filter(patient => {

        return String(patient.name || "")
            .toLowerCase()
            .includes(searchText.trim().toLowerCase());

    });

    filteredPatients.forEach(patient => {

        const row = document.createElement("tr");

        [
            patient.name,
            patient.phone,
            patient.age,
            patient.gender
        ].forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value ?? "";

            row.appendChild(cell);

        });

        const actionCell = document.createElement("td");

        const deleteButton =
            document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function() {

            deletePatient(patient.id);

        });

        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);

        patientList.appendChild(row);

    });

    document.getElementById("totalPatients")
        .textContent = patients.length;

}

// DELETE PATIENT

async function deletePatient(id) {

    if (!confirm("Are you sure you want to delete this patient?")) {
        return;
    }

    try {

        await apiRequest(`/patients/${id}`, {
            method: "DELETE"
        });

        await loadPatients();

        await loadAppointments();

        alert("Patient Deleted Successfully!");

    } catch (error) {

        console.error("Delete Patient:", error);

        alert(`Patient delete হয়নি: ${error.message}`);
    }
}

// PATIENT SEARCH

document.getElementById("patientSearch")
.addEventListener("input", function() {

    displayPatients(this.value);

});

// =====================================
// DOCTOR MANAGEMENT
// =====================================

// ADD DOCTOR

document.getElementById("doctorForm")
.addEventListener("submit", async function(event) {

    event.preventDefault();

    const doctor = {

        name: document.getElementById("doctorName")
            .value.trim(),

        specialty: document.getElementById("doctorSpecialty")
            .value,

        phone: document.getElementById("doctorPhone")
            .value.trim(),

        time: document.getElementById("doctorTime")
            .value.trim()

    };

    try {

        await apiRequest("/doctors", {

            method: "POST",

            body: JSON.stringify(doctor)

        });

        this.reset();

        await loadDoctors();

        alert("Doctor Added Successfully!");

    } catch (error) {

        console.error("Add Doctor:", error);

        alert(`Doctor যোগ হয়নি: ${error.message}`);
    }

});

// DISPLAY DOCTORS

function displayDoctors(searchText = "") {

    const doctorList =
        document.getElementById("doctorList");

    doctorList.innerHTML = "";

    const filteredDoctors = doctors.filter(doctor => {

        return String(doctor.name || "")
            .toLowerCase()
            .includes(searchText.trim().toLowerCase());

    });

    filteredDoctors.forEach(doctor => {

        const row = document.createElement("tr");

        [

            doctor.name,

            doctor.specialization ?? doctor.specialty,

            doctor.phone,

            doctor.available_time ?? doctor.time

        ].forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value ?? "";

            row.appendChild(cell);

        });

        const actionCell = document.createElement("td");

        const deleteButton =
            document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function() {

            deleteDoctor(doctor.id);

        });

        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);

        doctorList.appendChild(row);

    });

    document.getElementById("totalDoctors")
        .textContent = doctors.length;

}

// DELETE DOCTOR

async function deleteDoctor(id) {

    if (!confirm("Are you sure you want to delete this doctor?")) {
        return;
    }

    try {

        await apiRequest(`/doctors/${id}`, {
            method: "DELETE"
        });

        await loadDoctors();

        await loadAppointments();

        alert("Doctor Deleted Successfully!");

    } catch (error) {

        console.error("Delete Doctor:", error);

        alert(`Doctor delete হয়নি: ${error.message}`);
    }
}

// DOCTOR SEARCH

document.getElementById("doctorSearch")
.addEventListener("input", function() {

    displayDoctors(this.value);

});

// =====================================
// APPOINTMENT MANAGEMENT
// =====================================

// LOAD PATIENT AND DOCTOR OPTIONS

function loadAppointmentOptions() {

    const patientSelect =
        document.getElementById("appointmentPatient");

    const doctorSelect =
        document.getElementById("appointmentDoctor");

    patientSelect.innerHTML =
        '<option value="">Select Patient</option>';

    doctorSelect.innerHTML =
        '<option value="">Select Doctor</option>';

    patients.forEach(patient => {

        const option = document.createElement("option");

        option.value = patient.id;

        option.textContent = patient.name;

        patientSelect.appendChild(option);

    });

    doctors.forEach(doctor => {

        const option = document.createElement("option");

        option.value = doctor.id;

        option.textContent = doctor.name;

        doctorSelect.appendChild(option);

    });

}

// BOOK APPOINTMENT

document.getElementById("appointmentForm")
.addEventListener("submit", async function(event) {

    event.preventDefault();

    const patientId =
        document.getElementById("appointmentPatient").value;

    const doctorId =
        document.getElementById("appointmentDoctor").value;

    const date =
        document.getElementById("appointmentDate").value;

    const time =
        document.getElementById("appointmentTime").value;

    if (!patientId || !doctorId || !date || !time) {

        alert("সব appointment field পূরণ করো।");

        return;
    }

    try {

        await apiRequest("/appointments", {

            method: "POST",

            body: JSON.stringify({

                patient_id: Number(patientId),

                doctor_id: Number(doctorId),

                appointment_date: date,

                appointment_time: time

            })

        });

        this.reset();

        await loadAppointments();

        alert("Appointment Booked Successfully!");

    } catch (error) {

        console.error("Book Appointment:", error);

        alert(`Appointment book হয়নি: ${error.message}`);
    }

});

// DISPLAY APPOINTMENTS

function displayAppointments() {

    const list =
        document.getElementById("appointmentList");

    list.innerHTML = "";

    appointments.forEach((item, index) => {

        const row = document.createElement("tr");

        [

            index + 1,

            item.patient_name ?? "",

            item.doctor_name ?? "",

            item.appointment_date ?? "",

            String(item.appointment_time ?? "").slice(0, 5)

        ].forEach(value => {

            const cell = document.createElement("td");

            cell.textContent = value ?? "";

            row.appendChild(cell);

        });

        const actionCell = document.createElement("td");

        const deleteButton =
            document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function() {

            deleteAppointment(item.id);

        });

        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);

        list.appendChild(row);

    });

    document.getElementById("totalAppointments")
        .textContent = appointments.length;

}

// DELETE APPOINTMENT

async function deleteAppointment(id) {

    if (!confirm("Are you sure you want to delete this appointment?")) {
        return;
    }

    try {

        await apiRequest(`/appointments/${id}`, {
            method: "DELETE"
        });

        await loadAppointments();

        alert("Appointment Deleted Successfully!");

    } catch (error) {

        console.error("Delete Appointment:", error);

        alert(`Appointment delete হয়নি: ${error.message}`);
    }
}

// =====================================
// SECTION NAVIGATION
// =====================================

function showSection(sectionName) {

    const sections = [

        "dashboardSection",

        "patientsSection",

        "doctorsSection",

        "appointmentsSection"

    ];

    sections.forEach(id => {

        document.getElementById(id)
            .classList.add("hidden");

    });

    if (sectionName === "dashboard") {

        document.getElementById("dashboardSection")
            .classList.remove("hidden");

        updateDashboardStats();

    }

    else if (sectionName === "patients") {

        document.getElementById("patientsSection")
            .classList.remove("hidden");

        loadPatients();

    }

    else if (sectionName === "doctors") {

        document.getElementById("doctorsSection")
            .classList.remove("hidden");

        loadDoctors();

    }

    else if (sectionName === "appointments") {

        document.getElementById("appointmentsSection")
            .classList.remove("hidden");

        loadAppointmentOptions();

        loadAppointments();

    }

}

// =====================================
// DASHBOARD STATISTICS
// =====================================

function updateDashboardStats() {

    document.getElementById("totalPatients")
        .textContent = patients.length;

    document.getElementById("totalDoctors")
        .textContent = doctors.length;

    document.getElementById("totalAppointments")
        .textContent = appointments.length;

}
