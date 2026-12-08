import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppointmentCard from "../components/AppointmentCard";
import { useAuth } from "../context/AuthContext";
import { apiRequest } from "../services/api";

function MyAppointmentsPage() {
    const { token, logout } = useAuth();
    const navigate = useNavigate();

    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [visitTypeFilter, setVisitTypeFilter] = useState("all");
    const [cancellingId, setCancellingId] = useState(null);

    useEffect(() => {
        let active = true;

        async function fetchAppointments() {
            setLoading(true);
            setError("");
            try {
                const { data } = await apiRequest("/api/v1/appointments/my", { token });
                if (!active) return;
                setAppointments(data);
            } catch (err) {
                if (!active) return;
                if (err.status === 401) {
                    logout();
                    navigate("/login", { replace: true });
                    return;
                }
                setError(err.message || "Failed to load appointments");
            } finally {
                if (active) setLoading(false);
            }
        }

        fetchAppointments();
        return () => {
            active = false;
        };
    }, [token, logout, navigate]);

    const handleCancel = async (appointmentId) => {
        setCancellingId(appointmentId);
        setError("");
        try {
            const { data } = await apiRequest(`/api/v1/appointments/${appointmentId}/cancel`, {
                method: "PATCH",
                token
            });
            setAppointments((prev) =>
                prev.map((item) =>
                    item._id === appointmentId ? { ...item, status: data.appointment.status } : item
                )
            );
        } catch (err) {
            if (err.status === 401) {
                logout();
                navigate("/login", { replace: true });
                return;
            }
            setError(err.message || "Failed to cancel appointment");
        } finally {
            setCancellingId(null);
        }
    };

    const filteredAppointments = appointments.filter((item) => {
        const matchesStatus = statusFilter === "all" || item.status === statusFilter;
        const matchesVisitType = visitTypeFilter === "all" || item.visitType === visitTypeFilter;
        return matchesStatus && matchesVisitType;
    });

    return (
        <div className="page-section">
            <div className="page-header">
                <div>
                    <h1>My Appointments</h1>
                    <p className="subtitle">View, filter, and manage your scheduled clinic visits.</p>
                </div>
                <Link to="/book" className="btn btn-primary">
                    + Book Appointment
                </Link>
            </div>

            <div className="card filter-bar">
                <label className="field filter-field">
                    <span>Status</span>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="all">All Statuses</option>
                        <option value="booked">Booked</option>
                        <option value="checked-in">Checked In</option>
                        <option value="in-consultation">In Consultation</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                </label>

                <label className="field filter-field">
                    <span>Visit Type</span>
                    <select
                        value={visitTypeFilter}
                        onChange={(e) => setVisitTypeFilter(e.target.value)}
                    >
                        <option value="all">All Visit Types</option>
                        <option value="in-person">In-Person</option>
                        <option value="video">Video</option>
                    </select>
                </label>

                <div className="filter-meta">
                    <span>
                        Showing {filteredAppointments.length} of {appointments.length}
                    </span>
                    {(statusFilter !== "all" || visitTypeFilter !== "all") && (
                        <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => {
                                setStatusFilter("all");
                                setVisitTypeFilter("all");
                            }}
                        >
                            Reset
                        </button>
                    )}
                </div>
            </div>

            {loading && <div className="state-box">Loading your appointments...</div>}
            {error && <div className="alert alert-error">{error}</div>}

            {!loading && !error && filteredAppointments.length === 0 && (
                <div className="card state-box">
                    <p>No appointments match the selected filters.</p>
                </div>
            )}

            {!loading && filteredAppointments.length > 0 && (
                <div className="cards-grid">
                    {filteredAppointments.map((apt) => (
                        <AppointmentCard
                            key={apt._id}
                            appointmentNo={apt.appointmentNo}
                            doctorName={apt.doctorId?.name || "Doctor"}
                            date={apt.date}
                            timeSlot={apt.timeSlot}
                            visitType={apt.visitType}
                            status={apt.status}
                            fee={apt.fee}
                            cancelling={cancellingId === apt._id}
                            onCancel={() => handleCancel(apt._id)}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

export default MyAppointmentsPage;
