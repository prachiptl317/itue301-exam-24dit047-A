const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
require("dotenv").config();

const User = require("../models/User");

const seedUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);

        const defaultUsers = [
            {
                name: "Dr. Rahul Shah",
                email: "doctor@medislot.com",
                password: await bcrypt.hash("Doctor@123", 10),
                phone: "9876543210",
                role: "doctor"
            },
            {
                name: "Aarav Mehta",
                email: "patient@medislot.com",
                password: await bcrypt.hash("Patient@123", 10),
                phone: "9876501234",
                role: "patient"
            }
        ];

        for (const u of defaultUsers) {
            const exists = await User.findOne({ email: u.email });
            if (!exists) {
                await User.create(u);
                console.log(`Seeded ${u.role}: ${u.email}`);
            } else {
                console.log(`User already exists: ${u.email} (${exists.role})`);
            }
        }

        await mongoose.disconnect();
    } catch (error) {
        console.error("Failed to seed users:", error.message);
        process.exit(1);
    }
};

seedUsers();
