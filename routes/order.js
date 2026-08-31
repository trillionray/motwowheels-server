
const express = require("express");

const orderController =
  require("../controllers/order");

const router = express.Router();

const { verify, verifyAdmin } = require("../auth");


router.post(
  "/",
  verify,
  orderController.createOrder
);


// =========================
// Get My Orders
// =========================

router.get(
  "/my",
  verify,
  orderController.getMyOrders
);


// =========================
// Get Specific Order
// =========================

router.get(
  "/:orderId",
  verify,
  orderController.getMyOrder
);


router.get("/", verify, verifyAdmin , orderController.getAllOrders);

router.patch(
  "/:orderId/status",
  verify,
  verifyAdmin,
  orderController.updateOrderStatus
);


module.exports = router;

