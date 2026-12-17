
const jwt = require("jsonwebtoken");

function authenticateUser(req, res, next) {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({
            message: "Please sign in first."
        });
    }

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.user = decoded;

        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired session."
        });
    }
}

function requireArchitect(req, res, next) {
    if (!req.user || req.user.role !== "architect") {
        return res.status(403).json({
            message: "Architect access required."
        });
    }

    next();
}

module.exports = {
    authenticateUser,
    requireArchitect
};
