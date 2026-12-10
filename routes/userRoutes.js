const express = require("express");
const { createUser } = require("../controllers/userController");
const { registerValidation } = require("../validator/userValidator");
const validateRequest = require("../middleware/validateRequest");

const router = express.Router();

router.post("/", registerValidation, validateRequest, createUser);

module.exports = router;
