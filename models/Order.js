const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    customerName: {
      type: String,
      required: true,
      trim: true
    },

    customerEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true
    },

    contactNumber: {
      type: String,
      required: true,
      trim: true
    },

    orderType: {
      type: String,
      enum: [
        "delivery",
        "pickup"
      ],
      required: true
    },

    deliveryAddress: {
      type: String,
      trim: true,
      default: ""
    },

    items: [
      {
        itemId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Item",
          required: true
        },

        name: {
          type: String,
          required: true
        },

        image: {
          type: String,
          default: ""
        },

        price: {
          type: Number,
          required: true,
          min: 0
        },

        quantity: {
          type: Number,
          required: true,
          min: 1
        },

        subtotal: {
          type: Number,
          required: true,
          min: 0
        }
      }
    ],
    subtotal: {
      type: Number,
      required: true,
      min: 0
    },
    deliveryFee: {
      type: Number,
      default: 0,
      min: 0
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0
    },
    paymentMethod: {
      type: String,
      enum: [
        "cash_on_delivery",
        "cash_on_pickup",
        "gcash"
      ],
      required: true
    },
    paymentStatus: {
      type: String,
      enum: [
        "unpaid",
        "paid",
        "refunded"
      ],
      default: "unpaid"
    },
    status: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "preparing",
        "ready",
        "out_for_delivery",
        "completed",
        "cancelled"
      ],
      default: "pending"
    },
    notes: {
      type: String,
      trim: true,
      default: ""
    }

  },

  {
    timestamps: true
  }
);


module.exports = mongoose.model(
  "Order",
  orderSchema
);