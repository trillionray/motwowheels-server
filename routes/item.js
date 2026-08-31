const express = require('express');
const itemController = require('../controllers/item');

const router = express.Router();

const { verify, verifyAdmin } = require("../auth");
const upload = require("../middleware/upload");

// Create item
router.post(
  "/",
  verify,
  upload.single("image"),
  itemController.createItem
);

// Get all items
router.get("/", itemController.getAllItems);

// Get single item
router.get("/:itemId", itemController.getItem);

// Update item
router.put(
  "/:itemId",
  verify,
  upload.single("image"),
  itemController.updateItem
);

// Delete item
router.delete(
  "/:itemId",
  verify,
  itemController.deleteItem
);

module.exports = router;

