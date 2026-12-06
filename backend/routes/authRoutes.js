
const express = require("express");

const {
    registerUser,
    loginUser,
    logoutUser
} = require("../controllers/authController");

const router = express.Router();

// Customer registration
router.post("/register", registerUser);

// User login
router.post("/login", loginUser);

// User logout
router.post("/logout", logoutUser);

module.exports = router;
