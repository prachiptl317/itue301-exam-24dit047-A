const mongoose = require("mongoose");
const { normalizeDate, getTodayUTC } = require("../utils/dateUtils");

const VALID_SLOTS = [
    "09:00", "09:30", "10:00", "10:30",
    "11:00", "11:30", "12:00", "12:30"
];

const validateAppointment = (req, res, next) => {
    const { doctorId, date, timeSlot, visitType } = req.body;

    if (!doctorId || !mongoose.Types.ObjectId.isValid(doctorId)) {
        return res.status(400).json({
            message: "Invalid doctor ID"
        });
    }

    const appointmentDate = date ? normalizeDate(date) : null;
    if (!appointmentDate) {
        return res.status(400).json({
            message: "Invalid appointment date"
        });
    }

    const today = getTodayUTC();
    if (appointmentDate < today) {
        return res.status(400).json({
            message: "Appointment date cannot be in the past"
        });
    }

    if (!VALID_SLOTS.includes(timeSlot)) {
        return res.status(400).json({
            message: "Invalid time slot"
        });
    }

    if (!["in-person", "video"].includes(visitType)) {
        return res.status(400).json({
            message: "Invalid visit type"
        });
    }

    req.normalizedDate = appointmentDate;
    next();
};

module.exports = validateAppointment;
