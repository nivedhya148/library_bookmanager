import express from "express";
import mongoose from "mongoose";
import Book from "../models/Book.js";
import Loan from "../models/Loan.js";


const counterSchema = new mongoose.Schema({
  _id: String,
  seq: { type: Number, default: 0 }
});

const Counter =
  mongoose.models.Counter ||
  mongoose.model("Counter", counterSchema);

const router = express.Router();

const categories = [
  "Fiction", "Science", "History",
  "Technology", "Biography", "Other"
];

function sendError(res, status, message) {
  return res.status(status).json({
    success: false,
    message,
    data: null
  });
}


router.get("/", async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = 5;

    const filter = {};

    if (req.query.category) {
      if (!categories.includes(req.query.category))
        return sendError(res, 400, "Invalid category");

      filter.category = req.query.category;
    }

    if (req.query.availableOnly === "true") {
      filter.availableCopies = { $gt: 0 };
    }

    if (req.query.search) {
      filter.$or = [
        { title: { $regex: req.query.search, $options: "i" } },
        { author: { $regex: req.query.search, $options: "i" } }
      ];
    }

    const totalBooks = await Book.countDocuments(filter);

    const books = await Book.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    res.status(200).json({
      success: true,
      message: "Books fetched successfully",
      data: {
        books,
        currentPage: page,
        totalPages: Math.ceil(totalBooks / limit),
        totalBooks
      }
    });
  } catch (error) {
    sendError(res, 400, error.message);
  }
});


router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return sendError(res, 400, "Invalid book ID");

    const book = await Book.findById(req.params.id);

    if (!book) return sendError(res, 404, "Book not found");

    res.status(200).json({
      success: true,
      message: "Book details fetched",
      data: book
    });
  } catch (error) {
    sendError(res, 400, error.message);
  }
});


router.post("/", async (req, res) => {
  try {
    const { title, author, isbn, category, totalCopies } = req.body;

    if (!title?.trim() || !author?.trim() ||
        !isbn || !category || totalCopies === undefined) {
      return sendError(res, 400, "All fields are required");
    }

    if (!/^(\d{10}|\d{13})$/.test(String(isbn)))
      return sendError(res, 400, "ISBN must contain exactly 10 or 13 digits");

    if (!categories.includes(category))
      return sendError(res, 400, "Invalid category");

    if (!Number.isInteger(Number(totalCopies)) ||
        Number(totalCopies) < 1 || Number(totalCopies) > 20) {
      return sendError(res, 400, "Total copies must be between 1 and 20");
    }

    if (await Book.findOne({ isbn: String(isbn) }))
      return sendError(res, 409, "A book with this ISBN already exists");

    
   
    const counter = await Counter.findByIdAndUpdate(
      category,
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );

    const prefix = category.substring(0, 3).toUpperCase();
    const bookCode = `LB-${prefix}-${String(counter.seq).padStart(3, "0")}`;

    const book = await Book.create({
      title: title.trim(),
      author: author.trim(),
      isbn: String(isbn),
      category,
      bookCode,
      totalCopies: Number(totalCopies),
      availableCopies: Number(totalCopies)
    });

    res.status(201).json({
      success: true,
      message: "Book added successfully",
      data: book
    });
  } catch (error) {
    if (error.code === 11000)
      return sendError(res, 409, "Duplicate ISBN or book code");

    sendError(res, 400, error.message);
  }
});

// EDIT BOOK
router.put("/:id", async (req, res) => {
  try {
    const { title, author, totalCopies } = req.body;

    if (!mongoose.isValidObjectId(req.params.id))
      return sendError(res, 400, "Invalid book ID");

    if (Object.keys(req.body).some(
      key => !["title", "author", "totalCopies"].includes(key)
    )) {
      return sendError(res, 400, "Only title, author and totalCopies can be edited");
    }

    const book = await Book.findById(req.params.id);

    if (!book) return sendError(res, 404, "Book not found");

    if (title !== undefined && !title.trim())
      return sendError(res, 400, "Title cannot be empty");

    if (author !== undefined && !author.trim())
      return sendError(res, 400, "Author cannot be empty");

    const issuedCopies = book.totalCopies - book.availableCopies;

    if (totalCopies !== undefined) {
      if (!Number.isInteger(Number(totalCopies)) ||
          Number(totalCopies) < 1 || Number(totalCopies) > 20) {
        return sendError(res, 400, "Total copies must be between 1 and 20");
      }

      if (Number(totalCopies) < issuedCopies)
        return sendError(res, 400, "Total copies cannot be less than issued copies");

      book.totalCopies = Number(totalCopies);
      book.availableCopies = Number(totalCopies) - issuedCopies;
    }

    if (title !== undefined) book.title = title.trim();
    if (author !== undefined) book.author = author.trim();

    await book.save();

    res.status(200).json({
      success: true,
      message: "Book updated successfully",
      data: book
    });
  } catch (error) {
    sendError(res, 400, error.message);
  }
});

// DELETE BOOK
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return sendError(res, 400, "Invalid book ID");

    const book = await Book.findById(req.params.id);

    if (!book) return sendError(res, 404, "Book not found");

    const activeLoan = await Loan.findOne({
      book: book._id,
      returnDate: null
    });

    if (activeLoan)
      return sendError(res, 400, "Cannot delete a book with active loans");

    await Book.findByIdAndDelete(book._id);

    res.status(200).json({
      success: true,
      message: "Book deleted successfully",
      data: book
    });
  } catch (error) {
    sendError(res, 400, error.message);
  }
});

export default router;
