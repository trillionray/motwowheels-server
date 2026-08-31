const express = require("express");

const cartController =
    require("../controllers/cart");

const router = express.Router();

const { verify } = require("../auth");


// Get my cart
router.get(
    "/",
    verify,
    cartController.getMyCart
);


// Add item to cart
router.post(
    "/add",
    verify,
    cartController.addToCart
);


// Update item quantity
router.patch(
    "/:itemId",
    verify,
    cartController.updateCartItem
);


// Remove item from cart
router.delete(
    "/:itemId",
    verify,
    cartController.removeFromCart
);


// Clear cart
router.delete(
    "/",
    verify,
    cartController.clearCart
);


module.exports = router;