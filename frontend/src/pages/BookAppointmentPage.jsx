import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiRequest, formatDateDDMMYYYY, getTodayInputDate } from "../services/api";

const TIME_SLOTS = [
    "09:00", "09:30", "10:00", "10:30",
    "11:00", "11:30", "12:00", "12:30"
];

function BookAppointmentPage() {
    const { token, logout } = useAuth();
    const navigate = useNavigate();

    const [doctors, setDoctors] = useState([]);
    const [loadingDoctors, setLoadingDoctors] = useState(true);
    const [doctorId, setDoctorId] = useState("");
    const [date, setDate] = useState(getTodayInputDate());
    const [timeSlot, setTimeSlot] = useState("09:00");
    const [visitType, setVisitType] = useState("in-person");

    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [bookedAppointment, setBookedAppointment] = useState(null);

    useEffect(() => {
        let active = true;

        async function loadDoctors() {
            setLoadingDoctors(true);
            setError("");
            try {
                const { data } = await apiRequest("/api/v1/doctors", { token });
                if (!active) return;
                setDoctors(data);
                const firstAvailable = data.find((d) => d.isAvailable) || data[0];
                if (firstAvailable) {
                    setDoctorId(firstAvailable._id);
                }
            } catch (err) {
                if (!active) return;
                if (err.status === 401) {
                    logout();
                    navigate("/login", { replace: true });
                    return;
                }
                setError(err.message || "Failed to load doctors");
            } finally {
                if (active) setLoadingDoctors(false);
            }
        }

        loadDoctors();
        return () => {
            active = false;
        };
    }, [token, logout, navigate]);

    const selectedDoctor = doctors.find((d) => d._id === doctorId);
    const baseFee = selectedDoctor ? selectedDoctor.consultationFee : 0;
    const payableFee =
        visitType === "video" ? Math.round(baseFee * 0.8) : baseFee;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setBookedAppointment(null);
        setSubmitting(true);

        try {
            const { data } = await apiRequest("/api/v1/appointments", {
                method: "POST",
                token,
                body: {
                    doctorId,
                    date,
                    timeSlot,
                    visitType
                }
            });
            setBookedAppointment(data.appointment);
        } catch (err) {
            if (err.status === 401) {
                logout();
                navigate("/login", { replace: true });
                return;
            }
            setError(err.message || "Failed to book appointment");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="page-section">
            <div className="page-header">
                <div>
                    <h1>Book Appointment</h1>
                    <p className="subtitle">Choose a specialist, preferred slot, and visit mode.</p>
                </div>
            </div>

            {error && <div className="alert alert-error">{error}</div>}

            {bookedAppointment && (
                <div className="alert alert-success booking-confirmation">
                    <div>
                        <strong>Appointment Confirmed!</strong>
                        <p>
                            Appointment No: <code>{bookedAppointment.appointmentNo}</code> | Date:{" "}
                            {formatDateDDMMYYYY(bookedAppointment.date)} | Slot: {bookedAppointment.timeSlot} |{" "}
                            Fee: ₹{bookedAppointment.fee}
                        </p>
                    </div>
                    <Link to="/appointments" className="btn btn-primary btn-sm">
                        View My Appointments
                    </Link>
                </div>
            )}

            <div className="booking-grid">
                <form onSubmit={handleSubmit} className="card form-stack">
                    <label className="field">
                        <span>Doctor</span>
                        <select
                            value={doctorId}
                            onChange={(e) => setDoctorId(e.target.value)}
                            disabled={loadingDoctors || doctors.length === 0}
                            required
                        >
                            {loadingDoctors && <option value="">Loading doctors...</option>}
                            {doctors.map((doc) => (
                                <option key={doc._id} value={doc._id}>
                                    {doc.name} — {doc.specialization} (₹{doc.consultationFee})
                                    {doc.isAvailable ? "" : " [Unavailable]"}
                                </option>
                            ))}
                        </select>
                    </label>

                    <label className="field">
                        <span>Appointment Date</span>
                        <input
                            type="date"
                            value={date}
                            min={getTodayInputDate()}
                            onChange={(e) => setDate(e.target.value)}
                            required
                        />
                    </label>

                    <label className="field">
                        <span>Time Slot</span>
                        <select
                            value={timeSlot}
                            onChange={(e) => setTimeSlot(e.target.value)}
                            required
                        >
                            {TIME_SLOTS.map((slot) => (
                                <option key={slot} value={slot}>
                                    {slot}
                                </option>
                            ))}
                        </select>
                    </label>

                    <div className="field">
                        <span>Visit Type</span>
                        <div className="radio-group">
                            <label className={`radio-card ${visitType === "in-person" ? "selected" : ""}`}>
                                <input
                                    type="radio"
                                    name="visitType"
                                    value="in-person"
                                    checked={visitType === "in-person"}
                                    onChange={(e) => setVisitType(e.target.value)}
                                />
                                <div>
                                    <strong>In-Person</strong>
                                    <span>100% standard fee</span>
                                </div>
                            </label>

                            <label className={`radio-card ${visitType === "video" ? "selected" : ""}`}>
                                <input
                                    type="radio"
                                    name="visitType"
                                    value="video"
                                    checked={visitType === "video"}
                                    onChange={(e) => setVisitType(e.target.value)}
                                />
                                <div>
                                    <strong>Video Consultation</strong>
                                    <span>80% fee (20% discount)</span>
                                </div>
                            </label>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={submitting || loadingDoctors || !doctorId}
                    >
                        {submitting ? "Booking..." : "Confirm Booking"}
                    </button>
                </form>

                <aside className="card summary-card">
                    <h2>Fee Summary</h2>
                    {selectedDoctor ? (
                        <dl className="card-details">
                            <div className="detail-row">
                                <dt>Doctor</dt>
                                <dd>{selectedDoctor.name}</dd>
                            </div>
                            <div className="detail-row">
                                <dt>Specialization</dt>
                                <dd>{selectedDoctor.specialization}</dd>
                            </div>
                            <div className="detail-row">
                                <dt>Availability</dt>
                                <dd>
                                    <span className={`status-badge ${selectedDoctor.isAvailable ? "status-completed" : "status-cancelled"}`}>
                                        {selectedDoctor.isAvailable ? "Available" : "Unavailable"}
                                    </span>
                                </dd>
                            </div>
                            <div className="detail-row">
                                <dt>Consultation Fee</dt>
                                <dd>₹{baseFee}</dd>
                            </div>
                            <div className="detail-row">
                                <dt>Visit Type</dt>
                                <dd>{visitType === "video" ? "Video (80%)" : "In-Person (100%)"}</dd>
                            </div>
                            <div className="detail-row total-row">
                                <dt>Payable Fee</dt>
                                <dd className="fee-total">₹{payableFee}</dd>
                            </div>
                        </dl>
                    ) : (
                        <p className="subtitle">Select a doctor to view fee details.</p>
                    )}
                </aside>
            </div>
        </div>
    );
}

export default BookAppointmentPage;
