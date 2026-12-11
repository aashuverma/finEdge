const express = require("express");
const { createUser, login, getSession, } = require("../controllers/userController");
const { registerValidation, loginValidation, } = require("../validator/userValidator");
const validateRequest = require("../middleware/validateRequest");
const authenticateToken = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", registerValidation, validateRequest, createUser);
router.post("/login", loginValidation, validateRequest, login);
router.get("/session", authenticateToken, getSession);

module.exports = router;
