const mongoose = require("mongoose");
require("dotenv").config();

const Doctor = require("../models/Doctor");

const doctors = [
    {
        name: "Dr. Rahul Shah",
        specialization: "Cardiologist",
        consultationFee: 800,
        isAvailable: true
    },
    {
        name: "Dr. Neha Patel",
        specialization: "Dermatologist",
        consultationFee: 600,
        isAvailable: true
    },
    {
        name: "Dr. Amit Desai",
        specialization: "Neurologist",
        consultationFee: 1000,
        isAvailable: false
    }
];

const seedDoctors = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        await Doctor.deleteMany({});
        await Doctor.insertMany(doctors);

        console.log("Doctors seeded successfully");

        await mongoose.disconnect();
    } catch (error) {
        console.log(error.message);
        process.exit(1);
    }
};

seedDoctors();