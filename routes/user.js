const express = require('express');
const userController = require('../controllers/user');

const router = express.Router();

const { verify } = require("../auth");

// Check if email already exists
router.post("/check-email", userController.checkEmailIfNotExist);

// Register
router.post("/register", userController.registerUser);

// Login
router.post("/login", userController.loginUser);

// Get profile
router.get("/details", verify, userController.getProfile);


router.post(
  "/google-login",
  userController.googleLogin
);

module.exports = router;