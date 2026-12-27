function validateReschedule(dateText, slot) {
    const today = new Date();

    // Get today's date in India
    const indiaDate = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(today);

    const requestedDate = new Date(indiaDate + "T12:00:00");

    if (dateText.toLowerCase() === "tomorrow") {
        requestedDate.setDate(requestedDate.getDate() + 1);
    } else if (dateText.toLowerCase() === "today") {
        // Keep today's date
    }  else if (dateText.toLowerCase() === "sunday") {
    return { valid: false, reason: "Sunday delivery is not allowed." };
    } else {
    return { valid: false, reason: "Please provide a clear delivery date." };
}

    const todayDate = new Date(indiaDate + "T12:00:00");
    const daysAhead = Math.round(
        (requestedDate - todayDate) / (1000 * 60 * 60 * 24)
    );

    if (daysAhead < 0 || daysAhead > 3) {
        return { valid: false, reason: "Delivery must be within 3 days." };
    }

    if (requestedDate.getDay() === 0) {
        return { valid: false, reason: "Sunday delivery is not allowed." };
    }

    const allowedSlots = ["morning", "afternoon", "evening"];

    if (!allowedSlots.includes(slot?.toLowerCase())) {
        return { valid: false, reason: "Please choose morning, afternoon or evening." };
    }

    return {
        valid: true,
        date: requestedDate.toISOString().split("T")[0],
        slot: slot.toLowerCase()
    };
}

module.exports = { validateReschedule };