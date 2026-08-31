const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Item = require("../models/Item");
const User = require("../models/User");

const { errorHandler } = require("../auth");



module.exports.createOrder = async (req, res) => {

    try {

        const {
          customerName,
          customerEmail,
          contactNumber,
          orderType,
          deliveryAddress,
          paymentMethod,
          notes
        } = req.body;


        // =========================
        // Get Customer
        // =========================

        const user = await User.findById(
            req.user.id
        );

        if (!user) {

            return res.status(404).send({
                message: "Customer not found."
            });

        }


        // =========================
        // Validate Contact Number
        // =========================

        if (!contactNumber) {

            return res.status(400).send({
                message: "Contact number is required."
            });

        }


        // =========================
        // Validate Order Type
        // =========================

        if (
            !orderType ||
            !["delivery", "pickup"].includes(orderType)
        ) {

            return res.status(400).send({
                message: "Invalid order type."
            });

        }


        // =========================
        // Validate Delivery Address
        // =========================

        if (
            orderType === "delivery" &&
            !deliveryAddress
        ) {

            return res.status(400).send({
                message: "Delivery address is required."
            });

        }


        // =========================
        // Validate Payment Method
        // =========================

        if (
            !paymentMethod ||
            ![
                "cash_on_delivery",
                "cash_on_pickup",
                "gcash"
            ].includes(paymentMethod)
        ) {

            return res.status(400).send({
                message: "Invalid payment method."
            });

        }


        // =========================
        // Get Customer Cart
        // =========================

        const cart = await Cart.findOne({
            userId: req.user.id
        });


        if (
            !cart ||
            !cart.items ||
            cart.items.length === 0
        ) {

            return res.status(400).send({
                message: "Your cart is empty."
            });

        }


        // =========================
        // Build Order Items
        // =========================

        const orderItems = [];

        let subtotal = 0;


        for (const cartItem of cart.items) {

            const item = await Item.findById(
                cartItem.itemId
            );


            if (!item) {

                return res.status(404).send({
                    message:
                        "One of the items in your cart no longer exists."
                });

            }


            // Item inactive
            if (!item.isActive) {

                return res.status(400).send({
                    message:
                        `${item.name} is no longer available.`
                });

            }


            const itemSubtotal =
                Number(item.price) *
                Number(cartItem.quantity);


            subtotal += itemSubtotal;


            orderItems.push({

                itemId: item._id,

                name: item.name,

                image: item.image || "",

                price: item.price,

                quantity: cartItem.quantity,

                subtotal: itemSubtotal

            });

        }


        // =========================
        // Delivery Fee
        // =========================

        const deliveryFee =
            orderType === "delivery"
                ? 0
                : 0;


        // =========================
        // Total
        // =========================

        const totalAmount =
            subtotal + deliveryFee;


        // =========================
        // Create Order
        // =========================

        const newOrder = new Order({

            userId: req.user.id,

            customerName:
                user.fullName,

            customerEmail:
                user.email,

            contactNumber,

            orderType,

            deliveryAddress:
                orderType === "delivery"
                    ? deliveryAddress
                    : "",

            items: orderItems,

            subtotal,

            deliveryFee,

            totalAmount,

            paymentMethod,

            notes: notes || ""

        });


        const savedOrder =
            await newOrder.save();


        // =========================
        // Clear Cart
        // =========================

        cart.items = [];

        await cart.save();


        // =========================
        // Response
        // =========================

        return res.status(201).send({

            message:
                "Order placed successfully.",

            order: savedOrder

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
// Get Previous Order Details
// =========================


module.exports.getMyOrders = async (req, res) => {

  try {

    const orders =
      await Order.find({
        userId: req.user.id
      })
      .sort({
        createdAt: -1
      });


    return res.status(200).send({

      orders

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


module.exports.getMyOrder = async (req, res) => {

  try {

    const order =
      await Order.findOne({

        _id: req.params.orderId,

        userId: req.user.id

      });


    if (!order) {

      return res.status(404).send({

        message: "Order not found."

      });

    }


    return res.status(200).send({

      order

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

module.exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("userId", "fullName email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      orders
    });

  } catch (error) {
    console.error("Failed to get all orders:", error);

    res.status(500).json({
      message: "Failed to load orders."
    });
  }
};


module.exports.updateOrderStatus = async (req, res) => {

  try {

    const {
      status
    } = req.body;


    // =========================
    // Validate Status
    // =========================

    const validStatuses = [
      "pending",
      "confirmed",
      "preparing",
      "ready",
      "out_for_delivery",
      "completed",
      "cancelled"
    ];


    if (!validStatuses.includes(status)) {

      return res.status(400).send({

        message: "Invalid order status."

      });

    }


    // =========================
    // Find Order
    // =========================

    const order =
      await Order.findById(
        req.params.orderId
      );


    if (!order) {

      return res.status(404).send({

        message: "Order not found."

      });

    }


    // =========================
    // Prevent Updating
    // Completed / Cancelled
    // =========================

    if (
      order.status === "completed" ||
      order.status === "cancelled"
    ) {

      return res.status(400).send({

        message:
          "This order can no longer be updated."

      });

    }


    // =========================
    // Update Status
    // =========================

    order.status = status;


    const updatedOrder =
      await order.save();


    // =========================
    // Response
    // =========================

    return res.status(200).send({

      message:
        "Order status updated successfully.",

      order: updatedOrder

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
