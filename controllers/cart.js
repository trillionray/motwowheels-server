const Cart = require("../models/Cart");
const Item = require("../models/Item");
const { errorHandler } = require("../auth");


// =========================
// Get My Cart
// =========================

module.exports.getMyCart = (req, res) => {

    return Cart.findOne({
        userId: req.user.id
    })
        .populate("items.itemId")
        .then(cart => {

            if (!cart) {

                return res.status(200).send({
                    items: []
                });

            }

            return res.status(200).send(cart);

        })
        .catch(err =>
            errorHandler(err, req, res)
        );

};




// =========================
// Add Item To Cart
// =========================

module.exports.addToCart = async (req, res) => {

    try {

        const {
            itemId,
            quantity
        } = req.body;


        // Validate itemId
        if (!itemId) {

            return res.status(400).send({
                message: "Item ID is required."
            });

        }


        // Validate quantity
        const itemQuantity =
            Number(quantity) || 1;

        if (itemQuantity < 1) {

            return res.status(400).send({
                message: "Quantity must be at least 1."
            });

        }


        // Check if item exists
        const item =
            await Item.findById(itemId);

        if (!item) {

            return res.status(404).send({
                message: "Item not found."
            });

        }


        // Don't allow inactive items
        if (!item.isActive) {

            return res.status(400).send({
                message: "This item is currently unavailable."
            });

        }


        // Find customer's cart
        let cart =
            await Cart.findOne({
                userId: req.user.id
            });


        // Create cart if it doesn't exist
        if (!cart) {

            cart = new Cart({
                userId: req.user.id,
                items: [
                    {
                        itemId: itemId,
                        quantity: itemQuantity
                    }
                ]
            });

            await cart.save();

        } else {

            // Check if item already exists
            const existingItem =
                cart.items.find(
                    cartItem =>
                        cartItem.itemId.toString() ===
                        itemId
                );


            if (existingItem) {

                existingItem.quantity +=
                    itemQuantity;

            } else {

                cart.items.push({
                    itemId: itemId,
                    quantity: itemQuantity
                });

            }


            await cart.save();

        }


        // Return updated cart
        await cart.populate(
            "items.itemId"
        );


        return res.status(200).send({

            message:
                "Item added to cart successfully.",

            cart

        });

    } catch (err) {

        console.error(err);

        return errorHandler(
            err,
            req,
            res
        );

    }

};


// =========================
// Update Cart Item Quantity
// =========================

module.exports.updateCartItem = async (
    req,
    res
) => {

    try {

        const {
            itemId
        } = req.params;

        const {
            quantity
        } = req.body;


        const newQuantity =
            Number(quantity);


        if (
            !Number.isInteger(newQuantity) ||
            newQuantity < 1
        ) {

            return res.status(400).send({
                message:
                    "Quantity must be a whole number greater than 0."
            });

        }


        const cart =
            await Cart.findOne({
                userId: req.user.id
            });


        if (!cart) {

            return res.status(404).send({
                message: "Cart not found."
            });

        }


        const cartItem =
            cart.items.find(
                item =>
                    item.itemId.toString() ===
                    itemId
            );


        if (!cartItem) {

            return res.status(404).send({
                message:
                    "Item not found in cart."
            });

        }


        cartItem.quantity =
            newQuantity;


        await cart.save();


        await cart.populate(
            "items.itemId"
        );


        return res.status(200).send({

            message:
                "Cart updated successfully.",

            cart

        });

    } catch (err) {

        console.error(err);

        return errorHandler(
            err,
            req,
            res
        );

    }

};


// =========================
// Remove Item From Cart
// =========================

module.exports.removeFromCart = async (
    req,
    res
) => {

    try {

        const {
            itemId
        } = req.params;


        const cart =
            await Cart.findOne({
                userId: req.user.id
            });


        if (!cart) {

            return res.status(404).send({
                message: "Cart not found."
            });

        }


        const originalLength =
            cart.items.length;


        cart.items =
            cart.items.filter(
                item =>
                    item.itemId.toString() !==
                    itemId
            );


        if (
            cart.items.length ===
            originalLength
        ) {

            return res.status(404).send({
                message:
                    "Item not found in cart."
            });

        }


        await cart.save();


        await cart.populate(
            "items.itemId"
        );


        return res.status(200).send({

            message:
                "Item removed from cart.",

            cart

        });

    } catch (err) {

        console.error(err);

        return errorHandler(
            err,
            req,
            res
        );

    }

};


// =========================
// Clear Cart
// =========================

module.exports.clearCart = async (
    req,
    res
) => {

    try {

        const cart =
            await Cart.findOne({
                userId: req.user.id
            });


        if (!cart) {

            return res.status(404).send({
                message: "Cart not found."
            });

        }


        cart.items = [];

        await cart.save();


        return res.status(200).send({

            message:
                "Cart cleared successfully.",

            cart

        });

    } catch (err) {

        console.error(err);

        return errorHandler(
            err,
            req,
            res
        );

    }

};