const Item = require("../models/Item");
const cloudinary = require("../config/cloudinary");


const createItem = async (req, res) => {
  try {

  	console.log(req.body)
  	
    const {
      name,
      description,
      price,
      category,
      isActive
    } = req.body || {};


    // Check required fields
    if (!name || !description || !price || !category) {
      return res.status(400).json({
        message: "Please provide all required fields."
      });
    }


    // Create item
    const item = await Item.create({
      name,
      description,
      price,
      category,

      // Cloudinary information
      image: req.file ? req.file.path : null,
      imagePublicId: req.file ? req.file.filename : null
    });


    res.status(201).json({
      message: "Item created successfully.",
      item
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Failed to create item."
    });

  }
};



const getAllItems = async (req, res) => {
  try {

    const items = await Item.find()
      .sort({ createdAt: -1 });


    res.status(200).json({
      items
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Failed to retrieve items."
    });

  }
};


const getItem = async (req, res) => {
  try {

    const { itemId } = req.params;


    const item = await Item.findById(itemId);


    if (!item) {
      return res.status(404).json({
        message: "Item not found."
      });
    }


    res.status(200).json({
      item
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Failed to retrieve item."
    });

  }
};

const updateItem = async (req, res) => {
  try {

    const { itemId } = req.params;


    const item = await Item.findById(itemId);


    if (!item) {
      return res.status(404).json({
        message: "Item not found."
      });
    }


    // Update text fields
    item.name =
      req.body.name !== undefined
        ? req.body.name
        : item.name;

    item.description =
      req.body.description !== undefined
        ? req.body.description
        : item.description;

    item.price =
      req.body.price !== undefined
        ? req.body.price
        : item.price;

    item.category =
      req.body.category !== undefined
        ? req.body.category
        : item.category;

    item.isActive =
      req.body.isActive !== undefined
        ? req.body.isActive
        : item.isActive;


    // If a new image was uploaded
    if (req.file) {

      // Delete old image from Cloudinary
      if (item.imagePublicId) {
        await cloudinary.uploader.destroy(
          item.imagePublicId
        );
      }


      // Save new image information
      item.image = req.file.path;
      item.imagePublicId = req.file.filename;
    }


    await item.save();


    res.status(200).json({
      message: "Item updated successfully.",
      item
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Failed to update item."
    });

  }
};

const deleteItem = async (req, res) => {
  try {

    const { itemId } = req.params;


    const item = await Item.findById(itemId);


    if (!item) {
      return res.status(404).json({
        message: "Item not found."
      });
    }


    // Delete image from Cloudinary
    if (item.imagePublicId) {

      await cloudinary.uploader.destroy(
        item.imagePublicId
      );

    }


    // Delete item from MongoDB
    await Item.findByIdAndDelete(itemId);


    res.status(200).json({
      message: "Item deleted successfully."
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      message: "Failed to delete item."
    });

  }
};


module.exports = {
  createItem,
  getAllItems,
  getItem,
  updateItem,
  deleteItem
};

