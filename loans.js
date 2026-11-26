import express from "express";
import mongoose from "mongoose";
import Book from "../models/Book.js";
import Loan from "../models/Loan.js";

const router = express.Router();

function sendError(res, status, message) {
  return res.status(status).json({
    success: false,
    message,
    data: null
  });
}


router.post("/issue", async (req, res) => {
  try {
    const { bookId, memberName, memberId, issueDate } = req.body;

    if (!bookId || !memberName?.trim() ||
        !memberId?.trim() || !issueDate) {
      return sendError(res, 400, "All fields are required");
    }

    if (!mongoose.isValidObjectId(bookId))
      return sendError(res, 400, "Invalid book ID");

    const date = new Date(`${issueDate}T00:00:00.000Z`);

    if (Number.isNaN(date.getTime()))
      return sendError(res, 400, "Invalid issue date");

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    if (date > today)
      return sendError(res, 400, "Issue date cannot be in the future");

    const book = await Book.findById(bookId);

    if (!book) return sendError(res, 404, "Book not found");

    const existingLoan = await Loan.findOne({
      book: bookId,
      memberId: memberId.trim(),
      returnDate: null
    });

    if (existingLoan)
      return sendError(res, 400, "This member already holds this book");

   
    const updatedBook = await Book.findOneAndUpdate(
      { _id: bookId, availableCopies: { $gt: 0 } },
      { $inc: { availableCopies: -1 } },
      { new: true }
    );

    if (!updatedBook)
      return sendError(res, 400, "No copies available");

    const dueDate = new Date(date);
    dueDate.setUTCDate(dueDate.getUTCDate() + 14);

    try {
      const loan = await Loan.create({
        book: bookId,
        memberName: memberName.trim(),
        memberId: memberId.trim(),
        issueDate: date,
        dueDate,
        returnDate: null,
        fine: 0
      });

      res.status(201).json({
        success: true,
        message: "Book issued successfully",
        data: loan
      });
    } catch (error) {
      await Book.updateOne(
        { _id: bookId },
        { $inc: { availableCopies: 1 } }
      );
      throw error;
    }
  } catch (error) {
    sendError(res, 400, error.message);
  }
});


router.put("/return/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return sendError(res, 400, "Invalid loan ID");

    const loan = await Loan.findById(req.params.id);

    if (!loan) return sendError(res, 404, "Loan not found");

    if (loan.returnDate)
      return sendError(res, 400, "Book already returned");

    const now = new Date();
    const returnDate = new Date(Date.UTC(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    ));

    const due = new Date(loan.dueDate);
    due.setUTCHours(0, 0, 0, 0);

    const lateDays = Math.max(
      0,
      Math.floor((returnDate - due) / 86400000)
    );

    const fine = lateDays * 5;

    
    const updatedLoan = await Loan.findOneAndUpdate(
      { _id: loan._id, returnDate: null },
      { $set: { returnDate, fine } },
      { new: true }
    );

    if (!updatedLoan)
      return sendError(res, 400, "Book already returned");

    const updatedBook = await Book.updateOne(
      { _id: loan.book, $expr: { $lt: ["$availableCopies", "$totalCopies"] } },
      { $inc: { availableCopies: 1 } }
    );

    if (updatedBook.modifiedCount !== 1) {
      await Loan.updateOne(
        { _id: loan._id },
        { $set: { returnDate: null, fine: 0 } }
      );
      return sendError(res, 400, "Book availability update failed");
    }

    res.status(200).json({
      success: true,
      message: `Book returned successfully. Fine: ₹${fine}`,
      data: updatedLoan
    });
  } catch (error) {
    sendError(res, 400, error.message);
  }
});


router.get("/book/:bookId", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.bookId))
      return sendError(res, 400, "Invalid book ID");

    const loans = await Loan.find({
      book: req.params.bookId
    }).sort({ issueDate: -1 });

    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const result = loans.map(loan => ({
      ...loan.toObject(),
      status: loan.returnDate ? "Returned" : "Issued",
      isOverdue: !loan.returnDate &&
        new Date(loan.dueDate) < today
    }));

    res.status(200).json({
      success: true,
      message: "Loan history fetched successfully",
      data: result
    });
  } catch (error) {
    sendError(res, 400, error.message);
  }
});

export default router;
