const express = require("express");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const { getDoctors, updateDoctor } = require("../controllers/doctorController");

const router = express.Router();

router.get("/", getDoctors);
router.patch("/:id", authGuard, authorize("doctor", "admin"), updateDoctor);

module.exports = router;
