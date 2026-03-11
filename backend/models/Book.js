const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a book title'],
      trim: true,
    },
    author: {
      type: String,
      required: [true, 'Please provide author name'],
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    isbn: {
      type: String,
      unique: true,
      sparse: true,
    },
    publishedDate: {
      type: Date,
    },
    category: {
      type: String,
      trim: true,
    },
    pages: {
      type: Number,
      min: 1,
    },
    language: {
      type: String,
      default: 'English',
    },
    price: {
      type: Number,
      min: 0,
    },
    coverImage: {
      type: String,
    },
    inventory: {
      type: Number,
      default: 1,
      min: 0,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Book', bookSchema);
