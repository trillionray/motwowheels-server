const mongoose = require("mongoose");


// =========================
// Repair Schema
// =========================

const repairSchema = new mongoose.Schema(
  {
    // =========================
    // User Reference
    // =========================

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },


    // =========================
    // Customer Information
    // =========================

    customerName: {
      type: String,
      required: true,
      trim: true
    },

    contactNumber: {
      type: String,
      required: true,
      trim: true
    },

    address: {
      type: String,
      required: true,
      trim: true
    },


    // =========================
    // Service Type
    // =========================

    serviceType: {
      type: String,
      enum: [
        "shop_schedule",
        "home_service",
        "emergency"
      ],
      required: true
    },


    // =========================
    // Repair Concern
    // =========================

    concern: {
      type: String,
      required: true,
      trim: true
    },


    // =========================
    // Status
    // =========================

    status: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "in_progress",
        "completed",
        "cancelled"
      ],
      default: "pending"
    }

  },
  {
    timestamps: true
  }
);


module.exports = mongoose.model(
  "Repair",
  repairSchema
);