const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./config/db");
const requestLogger = require("./middleware/requestLogger");
const notFoundHandler = require("./middleware/notFoundHandler");
const errorHandler = require("./middleware/errorHandler");

require("./listeners/reminderListener");

const app = express();

app.use(
    cors({
        exposedHeaders: ["X-Cache"]
    })
);
app.use(express.json());
app.use(requestLogger);

app.get("/", (req, res) => {
    res.json({
        message: "Welcome to MediSlot API"
    });
});

app.use("/api/v1/auth", require("./routes/authRoutes"));
app.use("/api/v1/doctors", require("./routes/doctorRoutes"));
app.use("/api/v1/appointments", require("./routes/appointmentRoutes"));

app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

if (require.main === module) {
    connectDB().then(() => {
        app.listen(PORT, () => {
            console.log(`MediSlot server running on port ${PORT}`);
        });
    });
}

module.exports = app;
