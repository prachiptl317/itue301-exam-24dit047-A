const errorHandler = (err, req, res, next) => {
    if (err.name === "ValidationError") {
        const messages = Object.values(err.errors).map((item) => item.message);
        return res.status(400).json({
            message: messages.join(", ") || "Validation error"
        });
    }

    if (err.code === 11000) {
        const fields = Object.keys(err.keyPattern || {});
        const fieldText = fields.length > 0 ? fields.join(", ") : "resource";
        return res.status(409).json({
            message: `Duplicate value for ${fieldText}`
        });
    }

    if (err.name === "CastError") {
        return res.status(400).json({
            message: `Invalid ${err.path}: ${err.value}`
        });
    }

    if (err.name === "JsonWebTokenError" || err.name === "TokenExpiredError") {
        return res.status(401).json({
            message: "Invalid or expired token."
        });
    }

    const statusCode = err.statusCode || 500;
    if (statusCode >= 500) {
        console.error(err.stack || err.message);
    }

    return res.status(statusCode).json({
        message: statusCode >= 500 ? "Internal server error" : err.message
    });
};

module.exports = errorHandler;
