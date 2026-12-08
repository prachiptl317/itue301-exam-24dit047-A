import { formatDateDDMMYYYY } from "../services/api";

const STATUS_LABELS = {
    "booked": "Booked",
    "checked-in": "Checked In",
    "in-consultation": "In Consultation",
    "completed": "Completed",
    "cancelled": "Cancelled"
};

function AppointmentCard({
    appointmentNo,
    doctorName,
    date,
    timeSlot,
    visitType,
    status,
    fee,
    onCancel,
    cancelling = false
}) {
    const isVideo = visitType === "video";
    const canCancel = status === "booked";

    return (
        <article className="appointment-card">
            <div className="card-header">
                <div className="card-id-group">
                    <span className="appointment-no">{appointmentNo}</span>
                    {isVideo && <span className="video-tag">VIDEO</span>}
                </div>
                <span className={`status-badge status-${status}`}>
                    {STATUS_LABELS[status] || status}
                </span>
            </div>

            <div className="card-body">
                <h3 className="doctor-title">{doctorName || "Assigned Doctor"}</h3>

                <dl className="card-details">
                    <div className="detail-row">
                        <dt>Date</dt>
                        <dd>{formatDateDDMMYYYY(date)}</dd>
                    </div>
                    <div className="detail-row">
                        <dt>Time Slot</dt>
                        <dd>{timeSlot}</dd>
                    </div>
                    <div className="detail-row">
                        <dt>Visit Type</dt>
                        <dd className="capitalize">{visitType === "video" ? "Video Consultation" : "In-Person Visit"}</dd>
                    </div>
                    <div className="detail-row">
                        <dt>Fee</dt>
                        <dd className="fee-value">₹{fee}</dd>
                    </div>
                </dl>
            </div>

            {canCancel && (
                <div className="card-footer">
                    <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={onCancel}
                        disabled={cancelling}
                    >
                        {cancelling ? "Cancelling..." : "Cancel"}
                    </button>
                </div>
            )}
        </article>
    );
}

export default AppointmentCard;
