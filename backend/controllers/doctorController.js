const Doctor = require("../models/Doctor");
const doctorCache = require("../cache/doctorCache");

const CACHE_KEY = "doctors";

const getDoctors = async (req, res, next) => {
    try {
        const cachedDoctors = doctorCache.get(CACHE_KEY);

        if (cachedDoctors) {
            res.set("X-Cache", "HIT");
            return res.json(cachedDoctors);
        }

        const doctors = await Doctor.find().sort({ name: 1 }).lean();

        doctorCache.set(CACHE_KEY, doctors);

        res.set("X-Cache", "MISS");
        return res.json(doctors);
    } catch (error) {
        return next(error);
    }
};

const updateDoctor = async (req, res, next) => {
    try {
        const allowedFields = ["name", "specialization", "consultationFee", "isAvailable"];
        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        const doctor = await Doctor.findByIdAndUpdate(
            req.params.id,
            updates,
            { new: true, runValidators: true }
        );

        if (!doctor) {
            return res.status(404).json({ message: "Doctor not found" });
        }

        doctorCache.del(CACHE_KEY);

        return res.json({
            message: "Doctor updated successfully",
            doctor
        });
    } catch (error) {
        return next(error);
    }
};

module.exports = { getDoctors, updateDoctor };
