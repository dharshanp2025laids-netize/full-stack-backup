const reatelimit = require('express-rate-limit');

const limiter = reatelimit({
    
    windowsMs: 60*100,
    limit: 5,
    message: {
        success: "To many request try after sometime"
    },
    standardHeaders: "draft-8",
    legacyHeaders: false
})

module.exports = limiter;
