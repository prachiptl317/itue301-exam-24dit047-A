import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiRequest, formatDateDDMMYYYY } from "../services/api";

const NEXT_STATUS = {
    "booked": "checked-in",
    "checked-in": "in-consultation",
    "in-consultation": "completed"
};

const ACTION_LABELS = {
    "booked": "Mark Checked-In",
    "checked-in": "Start Consultation",
    "in-consultation": "Mark Completed"
};

function DoctorPanel() {
    const { token, logout } = useAuth();
    const navigate = useNavigate();

    const [doctors, setDoctors] = useState([]);
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [busyId, setBusyId] = useState(null);
    const [cacheNotice, setCacheNotice] = useState("");

    const handleAuthError = (err) => {
        if (err.status === 401) {
            logout();
            navigate("/login", { replace: true });
            return true;
        }
        return false;
    };

    useEffect(() => {
        let active = true;

        async function loadPanelData() {
            setLoading(true);
            setError("");
            try {
                const [doctorsRes, appointmentsRes] = await Promise.all([
                    apiRequest("/api/v1/doctors", { token }),
                    apiRequest("/api/v1/appointments", { token })
                ]);
                if (!active) return;
                setDoctors(doctorsRes.data);
                setAppointments(appointmentsRes.data);
                if (doctorsRes.cacheStatus) {
                    setCacheNotice(`GET /api/v1/doctors X-Cache: ${doctorsRes.cacheStatus}`);
                }
            } catch (err) {
                if (!active) return;
                if (err.status === 401) {
                    logout();
                    navigate("/login", { replace: true });
                    return;
                }
                setError(err.message || "Failed to load doctor panel data");
            } finally {
                if (active) setLoading(false);
            }
        }

        loadPanelData();
        return () => {
            active = false;
        };
    }, [token, logout, navigate]);

    const toggleDoctorAvailability = async (doctor) => {
        setBusyId(doctor._id);
        setError("");
        try {
            const { data } = await apiRequest(`/api/v1/doctors/${doctor._id}`, {
                method: "PATCH",
                token,
                body: { isAvailable: !doctor.isAvailable }
            });
            setDoctors((prev) =>
                prev.map((d) => (d._id === doctor._id ? data.doctor : d))
            );
            setCacheNotice("Doctor availability updated — server doctor cache invalidated.");
        } catch (err) {
            if (handleAuthError(err)) return;
            setError(err.message || "Failed to update doctor availability");
        } finally {
            setBusyId(null);
        }
    };

    const advanceAppointmentStatus = async (appointment) => {
        const nextStatus = NEXT_STATUS[appointment.status];
        if (!nextStatus) return;

        setBusyId(appointment._id);
        setError("");
        try {
            const { data } = await apiRequest(`/api/v1/appointments/${appointment._id}/status`, {
                method: "PATCH",
                token,
                body: { status: nextStatus }
            });
            setAppointments((prev) =>
                prev.map((a) => (a._id === appointment._id ? data.appointment : a))
            );
        } catch (err) {
            if (handleAuthError(err)) return;
            setError(err.message || "Failed to update appointment status");
        } finally {
            setBusyId(null);
        }
    };

    return (
        <div className="page-section">
            <div className="page-header">
                <div>
                    <h1>Doctor Panel</h1>
                    <p className="subtitle">Manage doctor availability and advance patient consultation status.</p>
                </div>
                {cacheNotice && <span className="cache-pill">{cacheNotice}</span>}
            </div>

            {error && <div className="alert alert-error">{error}</div>}
            {loading && <div className="state-box">Loading doctor panel...</div>}

            {!loading && (
                <>
                    <section className="panel-block">
                        <h2>Doctors & Availability</h2>
                        <div className="cards-grid">
                            {doctors.map((doc) => (
                                <div key={doc._id} className="card doctor-admin-card">
                                    <div className="card-header">
                                        <div>
                                            <h3>{doc.name}</h3>
                                            <p className="subtitle">{doc.specialization} · ₹{doc.consultationFee}</p>
                                        </div>
                                        <span className={`status-badge ${doc.isAvailable ? "status-completed" : "status-cancelled"}`}>
                                            {doc.isAvailable ? "Available" : "Unavailable"}
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        className="btn btn-outline btn-sm"
                                        disabled={busyId === doc._id}
                                        onClick={() => toggleDoctorAvailability(doc)}
                                    >
                                        {busyId === doc._id
                                            ? "Updating..."
                                            : doc.isAvailable
                                            ? "Mark Unavailable"
                                            : "Mark Available"}
                                    </button>
                                </div>
                            ))}
                        </div>
                    </section>

                    <section className="panel-block">
                        <h2>Appointments Queue ({appointments.length})</h2>
                        {appointments.length === 0 ? (
                            <div className="card state-box">No appointments scheduled yet.</div>
                        ) : (
                            <div className="table-wrap card">
                                <table className="data-table">
                                    <thead>
                                        <tr>
                                            <th>Appt No</th>
                                            <th>Patient</th>
                                            <th>Doctor</th>
                                            <th>Date</th>
                                            <th>Slot</th>
                                            <th>Visit</th>
                                            <th>Fee</th>
                                            <th>Status</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {appointments.map((apt) => (
                                            <tr key={apt._id}>
                                                <td><code>{apt.appointmentNo}</code></td>
                                                <td>{apt.patientId?.name || "Patient"}</td>
                                                <td>{apt.doctorId?.name || "Doctor"}</td>
                                                <td>{formatDateDDMMYYYY(apt.date)}</td>
                                                <td>{apt.timeSlot}</td>
                                                <td>
                                                    {apt.visitType === "video" ? (
                                                        <span className="video-tag">VIDEO</span>
                                                    ) : (
                                                        "In-Person"
                                                    )}
                                                </td>
                                                <td>₹{apt.fee}</td>
                                                <td>
                                                    <span className={`status-badge status-${apt.status}`}>
                                                        {apt.status}
                                                    </span>
                                                </td>
                                                <td>
                                                    {NEXT_STATUS[apt.status] ? (
                                                        <button
                                                            type="button"
                                                            className="btn btn-primary btn-sm"
                                                            disabled={busyId === apt._id}
                                                            onClick={() => advanceAppointmentStatus(apt)}
                                                        >
                                                            {busyId === apt._id
                                                                ? "Updating..."
                                                                : ACTION_LABELS[apt.status]}
                                                        </button>
                                                    ) : (
                                                        <span className="muted">—</span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </section>
                </>
            )}
        </div>
    );
}

export default DoctorPanel;
