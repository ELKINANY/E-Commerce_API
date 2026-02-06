const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  image: {
    type: String,
    required: false,
    default:
      "https://coffective.com/wp-content/uploads/2018/06/default-featured-image.png.jpg",
  },
});

module.exports = mongoose.model("Category", categorySchema);
