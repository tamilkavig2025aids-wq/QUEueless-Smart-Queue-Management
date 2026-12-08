
const express = require("express");

const router = express.Router();

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    createToken,
    getMyTokens
} = require("../controllers/tokenController");

// Customer generates a token
router.post(
    "/",
    protect,
    authorizeRoles("customer"),
    createToken
);

// Customer views their own tokens
router.get(
    "/my-tokens",
    protect,
    authorizeRoles("customer"),
    getMyTokens
);

module.exports = router;
