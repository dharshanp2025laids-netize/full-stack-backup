const reatelimit = require("express-rate-limit");

const limiter = reatelimit({
    windowMs: 1*60*1000,
    limit: 5,
    message:{
        success: false,
        message: "To many requests try after sometime"
    },
    standardHeaders: "draft-8",
    legacyHeaders: true,
    validate: {
        forwardedHeader: false
    }
})

module.exports = limiter;