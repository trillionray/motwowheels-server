const Repair = require("../models/Repair");

const { errorHandler } = require("../auth");


// =========================
// Create Repair
// =========================

module.exports.createRepair = async (req, res) => {

  try {

    const {
      customerName,
      contactNumber,
      serviceType,
      address,
      concern
    } = req.body;


    // =========================
    // Validate Customer Name
    // =========================

    if (!customerName?.trim()) {

      return res.status(400).send({
        message: "Customer name is required."
      });

    }


    // =========================
    // Validate Contact Number
    // =========================

    if (!contactNumber?.trim()) {

      return res.status(400).send({
        message: "Contact number is required."
      });

    }


    // =========================
    // Validate Service Type
    // =========================

    const allowedServiceTypes = [
      "shop_schedule",
      "home_service",
      "emergency"
    ];

    if (
      !serviceType ||
      !allowedServiceTypes.includes(serviceType)
    ) {

      return res.status(400).send({
        message: "Invalid service type."
      });

    }


    // =========================
    // Validate Address
    // =========================

    if (
      (
        serviceType === "home_service" ||
        serviceType === "emergency"
      ) &&
      !address?.trim()
    ) {

      return res.status(400).send({
        message:
          "Address is required for home service and emergency bookings."
      });

    }


    // =========================
    // Validate Concern
    // =========================

    if (!concern?.trim()) {

      return res.status(400).send({
        message: "Repair concern is required."
      });

    }


    // =========================
    // Create Repair
    // =========================

    const newRepair = new Repair({

      userId: req.user.id,

      customerName: customerName.trim(),

      contactNumber: contactNumber.trim(),

      serviceType,

      address:
        serviceType === "shop_schedule"
          ? ""
          : address.trim(),

      concern: concern.trim()

    });


    const savedRepair =
      await newRepair.save();


    // =========================
    // Response
    // =========================

    return res.status(201).send({

      message:
        "Repair request submitted successfully.",

      repair: savedRepair

    });

  } catch (err) {

    console.error(
      "Create Repair Error:",
      err
    );

    return errorHandler(
      err,
      req,
      res
    );

  }

};


// =========================
// Get My Repairs
// =========================

module.exports.getMyRepairs = async (req, res) => {

  try {

    const repairs =
      await Repair.find({
        userId: req.user.id
      })
      .sort({
        createdAt: -1
      });


    return res.status(200).send({

      repairs

    });

  } catch (err) {

    console.error(
      "Get My Repairs Error:",
      err
    );

    return errorHandler(
      err,
      req,
      res
    );

  }

};


// =========================
// Get All Repairs - Admin
// =========================

module.exports.getAllRepairs = async (req, res) => {

  try {

    const repairs =
      await Repair.find()
        .populate(
          "userId",
          "fullName email"
        )
        .sort({
          createdAt: -1
        });


    return res.status(200).send({

      repairs

    });

  } catch (err) {

    console.error(
      "Get All Repairs Error:",
      err
    );

    return errorHandler(
      err,
      req,
      res
    );

  }

};


// =========================
// Get Single Repair
// =========================

module.exports.getRepair = async (req, res) => {

  try {

    const repair =
      await Repair.findById(
        req.params.repairId
      )
      .populate(
        "userId",
        "fullName email"
      );


    if (!repair) {

      return res.status(404).send({

        message:
          "Repair booking not found."

      });

    }


    return res.status(200).send({

      repair

    });

  } catch (err) {

    console.error(
      "Get Repair Error:",
      err
    );

    return errorHandler(
      err,
      req,
      res
    );

  }

};


// =========================
// Update Repair Status - Admin
// =========================

module.exports.updateRepairStatus = async (req, res) => {

  try {

    const { status } = req.body;


    // =========================
    // Validate Status
    // =========================

    const allowedStatuses = [
      "pending",
      "confirmed",
      "in_progress",
      "completed",
      "cancelled"
    ];


    if (
      !status ||
      !allowedStatuses.includes(status)
    ) {

      return res.status(400).send({

        message:
          "Invalid repair status."

      });

    }


    // =========================
    // Find Repair
    // =========================

    const repair =
      await Repair.findById(
        req.params.repairId
      );


    if (!repair) {

      return res.status(404).send({

        message:
          "Repair booking not found."

      });

    }


    // =========================
    // Update Status
    // =========================

    repair.status = status;

    await repair.save();


    return res.status(200).send({

      message:
        "Repair status updated successfully.",

      repair

    });

  } catch (err) {

    console.error(
      "Update Repair Status Error:",
      err
    );

    return errorHandler(
      err,
      req,
      res
    );

  }

};


// =========================
// Delete Repair - Admin
// =========================

module.exports.deleteRepair = async (req, res) => {

  try {

    const repair =
      await Repair.findById(
        req.params.repairId
      );


    if (!repair) {

      return res.status(404).send({

        message:
          "Repair booking not found."

      });

    }


    await Repair.findByIdAndDelete(
      req.params.repairId
    );


    return res.status(200).send({

      message:
        "Repair booking deleted successfully."

    });

  } catch (err) {

    console.error(
      "Delete Repair Error:",
      err
    );

    return errorHandler(
      err,
      req,
      res
    );

  }

};