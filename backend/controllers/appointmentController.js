const crypto = require("crypto");
const Appointment = require("../models/Appointment");
const Doctor = require("../models/Doctor");
const appointmentEvents = require("../events/appointmentEvents");
const { normalizeDate } = require("../utils/dateUtils");

const VALID_TRANSITIONS = {
    "booked": "checked-in",
    "checked-in": "in-consultation",
    "in-consultation": "completed"
};

const calculateFee = (consultationFee, visitType) => {
    if (visitType === "video") {
        return Math.round(consultationFee * 0.8);
    }
    return consultationFee;
};

const bookAppointment = async (req, res, next) => {
    try {
        const { doctorId, date, timeSlot, visitType } = req.body;

        const doctor = await Doctor.findById(doctorId);

        if (!doctor || !doctor.isAvailable) {
            return res.status(400).json({
                message: "Doctor is unavailable or does not exist"
            });
        }

        const appointmentDate = req.normalizedDate || normalizeDate(date);

        const conflict = await Appointment.findOne({
            doctorId,
            date: appointmentDate,
            timeSlot,
            status: { $ne: "cancelled" }
        });

        if (conflict) {
            return res.status(409).json({
                message: "This time slot is already booked"
            });
        }

        const fee = calculateFee(doctor.consultationFee, visitType);

        const appointment = await Appointment.create({
            appointmentNo: "MED-" + crypto.randomBytes(4).toString("hex").toUpperCase(),
            patientId: req.user.id,
            doctorId,
            date: appointmentDate,
            timeSlot,
            visitType,
            fee
        });

        res.status(201).json({
            message: "Appointment booked successfully",
            appointment
        });

        appointmentEvents.emit("appointment-booked", {
            appointmentNo: appointment.appointmentNo,
            doctorName: doctor.name,
            date: appointment.date,
            timeSlot: appointment.timeSlot
        });
    } catch (error) {
        return next(error);
    }
};

const getMyAppointments = async (req, res, next) => {
    try {
        const appointments = await Appointment.find({
            patientId: req.user.id
        })
            .populate("doctorId", "name specialization consultationFee")
            .sort({ date: -1, createdAt: -1 });

        return res.json(appointments);
    } catch (error) {
        return next(error);
    }
};

const getAllAppointments = async (req, res, next) => {
    try {
        const appointments = await Appointment.find()
            .populate("patientId", "name email phone")
            .populate("doctorId", "name specialization consultationFee")
            .sort({ date: -1, timeSlot: 1 });

        return res.json(appointments);
    } catch (error) {
        return next(error);
    }
};

const cancelAppointment = async (req, res, next) => {
    try {
        const appointment = await Appointment.findOne({
            _id: req.params.id,
            patientId: req.user.id
        });

        if (!appointment) {
            return res.status(404).json({ message: "Appointment not found" });
        }

        if (appointment.status !== "booked") {
            return res.status(400).json({
                message: "Only booked appointments can be cancelled"
            });
        }

        appointment.status = "cancelled";
        await appointment.save();

        return res.json({
            message: "Appointment cancelled successfully",
            appointment
        });
    } catch (error) {
        return next(error);
    }
};

const updateAppointmentStatus = async (req, res, next) => {
    try {
        const { status } = req.body;

        const appointment = await Appointment.findById(req.params.id);

        if (!appointment) {
            return res.status(404).json({ message: "Appointment not found" });
        }

        if (VALID_TRANSITIONS[appointment.status] !== status) {
            return res.status(400).json({
                message: `Invalid appointment status transition from ${appointment.status} to ${status}`
            });
        }

        appointment.status = status;
        await appointment.save();

        await appointment.populate("patientId", "name email phone");
        await appointment.populate("doctorId", "name specialization consultationFee");

        return res.json({
            message: "Appointment status updated",
            appointment
        });
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    bookAppointment,
    getMyAppointments,
    getAllAppointments,
    cancelAppointment,
    updateAppointmentStatus
};
