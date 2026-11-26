import mongoose from "mongoose";

const bookSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  author: {
    type: String,
    required: true,
    trim: true
  },
  isbn: {
    type: String,
    required: true,
    unique: true,
    match: /^(\d{10}|\d{13})$/
  },
  category: {
    type: String,
    required: true,
    enum: [
      "Fiction",
      "Science",
      "History",
      "Technology",
      "Biography",
      "Other"
    ]
  },
  bookCode: {
    type: String,
    required: true,
    unique: true,
    immutable: true
  },
  totalCopies: {
    type: Number,
    required: true,
    min: 1,
    max: 20
  },
  availableCopies: {
    type: Number,
    required: true,
    min: 0
  }
}, { timestamps: true });

export default mongoose.model("Book", bookSchema);
