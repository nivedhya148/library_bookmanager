import express from "express";
import Book from "../models/Book.js";
import Loan from "../models/Loan.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    const [
      totalTitles,
      copyResult,
      issuedCopies,
      overdueLoans,
      fineResult
    ] = await Promise.all([
      Book.countDocuments(),

      Book.aggregate([
        { $group: { _id: null, total: { $sum: "$totalCopies" } } }
      ]),

      Loan.countDocuments({ returnDate: null }),

      Loan.countDocuments({
        returnDate: null,
        dueDate: { $lt: today }
      }),

      Loan.aggregate([
        { $match: { returnDate: { $ne: null } } },
        { $group: { _id: null, total: { $sum: "$fine" } } }
      ])
    ]);

    res.status(200).json({
      success: true,
      message: "Statistics fetched successfully",
      data: {
        totalTitles,
        totalCopies: copyResult[0]?.total || 0,
        issuedCopies,
        overdueLoans,
        totalFineCollected: fineResult[0]?.total || 0
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
      data: null
    });
  }
});

export default router;
