const normalizeDate = (dateInput) => {
    if (typeof dateInput === "string" && /^\d{4}-\d{2}-\d{2}$/.test(dateInput.trim())) {
        const [year, month, day] = dateInput.trim().split("-").map(Number);
        const parsed = new Date(Date.UTC(year, month - 1, day, 0, 0, 0, 0));
        if (
            parsed.getUTCFullYear() !== year ||
            parsed.getUTCMonth() !== month - 1 ||
            parsed.getUTCDate() !== day
        ) {
            return null;
        }
        return parsed;
    }

    const parsed = new Date(dateInput);
    if (Number.isNaN(parsed.getTime())) {
        return null;
    }

    return new Date(
        Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate(), 0, 0, 0, 0)
    );
};

const getTodayUTC = () => {
    const now = new Date();
    return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0));
};

module.exports = { normalizeDate, getTodayUTC };
