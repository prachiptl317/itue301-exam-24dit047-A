const appointmentEvents = require("../events/appointmentEvents");

appointmentEvents.on("appointment-booked", async (payload) => {
    const { appointmentNo, doctorName, date, timeSlot } = payload || {};
    const formattedDate = date ? new Date(date).toISOString().split("T")[0] : "N/A";

    console.log(
        `[REMINDER] start | Appointment: ${appointmentNo} | Doctor: ${doctorName} | Date: ${formattedDate} | Slot: ${timeSlot} | ${new Date().toISOString()}`
    );

    try {
        await new Promise((resolve) => setTimeout(resolve, 2000));

        console.log(
            `[REMINDER] done | Appointment: ${appointmentNo} | Doctor: ${doctorName} | Date: ${formattedDate} | Slot: ${timeSlot} | ${new Date().toISOString()}`
        );
    } catch (error) {
        console.error(
            `[REMINDER] error | Appointment: ${appointmentNo} | ${error.message} | ${new Date().toISOString()}`
        );
    }
});
