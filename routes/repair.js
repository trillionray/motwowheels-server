const express = require("express");

const router = express.Router();

const repairController = require("../controllers/repair");

const {verify, verifyAdmin} = require("../auth");


// =========================
// Customer Routes
// =========================

// Create repair request
router.post("/",verify,repairController.createRepair);


// Get logged-in customer's repairs
router.get(
  "/my",
  verify,
  repairController.getMyRepairs
);


// Get single repair
router.get(
  "/:repairId",
  verify,
  repairController.getRepair
);


// =========================
// Admin Routes
// =========================

// Get all repairs
// =========================
// Admin Routes
// =========================

// Get all repair bookings
router.get(
  "/",
  verify,
  verifyAdmin,
  repairController.getAllRepairs
);


// Get specific repair booking
router.get(
  "/:repairId",
  verify,
  verifyAdmin,
  repairController.getRepair
);


// Update repair status
router.patch(
  "/:repairId/status",
  verify,
  verifyAdmin,
  repairController.updateRepairStatus
);


// Delete repair booking
router.delete(
  "/:repairId",
  verify,
  verifyAdmin,
  repairController.deleteRepair
);





module.exports = router;

