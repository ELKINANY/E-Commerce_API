const mongoose = require('mongoose');

const brandSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  image:{
    type: String,
    required: false,
    default: "https://coffective.com/wp-content/uploads/2018/06/default-featured-image.png.jpg"
  }
})

module.exports = mongoose.model('Brand', brandSchema);