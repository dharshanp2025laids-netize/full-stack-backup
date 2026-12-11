const reatelimit = require("express-rate-limit");

const limiter = reatelimit({
    windowMs: 1 * 60 * 1000,
    limit: 30,
    message: {
        success: false,
        message: "Too many requests, please try again after a minute"
    },
    standardHeaders: "draft-8",
    legacyHeaders: true,
    validate: {
        forwardedHeader: false
    }
});

module.exports = limiter;