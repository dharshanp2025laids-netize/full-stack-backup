const authorizedrole = (...allowedRoles) => {
    const normalizedAllowed = allowedRoles.map((role) => role.toLowerCase());

    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Authentication required"
            });
        }

        const userRole = (req.user.role || "").toLowerCase();
        if (!normalizedAllowed.includes(userRole)) {
            return res.status(403).json({
                success: false,
                message: "You don't have permission to access this resource"
            });
        }

        next();
    };
};

module.exports = authorizedrole;