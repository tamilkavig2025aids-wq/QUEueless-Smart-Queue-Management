
const express = require("express");

const {
    registerUser,
    loginUser,
    logoutUser
} = require("../controllers/authController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

const router = express.Router();

// Customer registration
router.post("/register", registerUser);

// User login
router.post("/login", loginUser);

// User logout
router.post("/logout", logoutUser);

// Protected profile API
router.get("/profile", protect, (req, res) => {
    res.status(200).json({
        success: true,
        message: "Authenticated user profile",
        user: {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email,
            role: req.user.role
        }
    });
});
// Admin-only test API


module.exports = router;
