import jwt from "../jwt/jwt.js";
import book from "../models/book.js";
import review from "../models/review.js";
import transaction from "../models/transaction.js";

const ReviewController = {
    createReview: async (req, res) => {
        try {
            const { transactionId, token, reviewTitle, reviewText, rating } = req.body;
            if (!transactionId || !token || !reviewTitle || !reviewText || !rating) {
                return res.status(400).json({ success: false, message: "All fields are required" });
            }

            if (parseInt(rating) < 1 || parseInt(rating) > 5) {
                return res.status(400).json({ success: false, message: "Inappropriate data Feed" });
            }

            const userId = jwt.getUserIdFromToken(token);
            if (!userId) {
                return res.status(401).json({ success: false, message: "Unauthorized" });
            }

            const transactionToUpdate = await transaction.findOne({
                where: {
                    id: transactionId,
                }
            });
            if (!transactionToUpdate) {
                return res.status(404).json({ success: false, message: "Transaction not found" });
            }
            if (transactionToUpdate.borrowerId !== userId) {
                return res.status(403).json({ success: false, message: "You are not allowed to review this transaction" });
            }

            const alreadyReviewed = await review.findOne({
                where: {
                    userId: userId,
                    bookId: transactionToUpdate.bookId,
                    clubId: transactionToUpdate.clubId
                }
            });
            if (alreadyReviewed) {
                const updatedReview = await alreadyReviewed.update({
                    reviewTitle: reviewTitle,
                    reviewText: reviewText,
                    rating: rating
                });
                return res.status(200).json({ success: true, message: "Review updated successfully", review: updatedReview });
            }
            const newReview = await review.create({
                userId: userId,
                bookId: transactionToUpdate.bookId,
                clubId: transactionToUpdate.clubId,
                reviewTitle: reviewTitle,
                reviewText: reviewText,
                rating: rating
            });

            if (newReview) {
                return res.status(200).json({ success: true, message: "Review created successfully", review: newReview });
            } else {
                return res.status(400).json({ success: false, message: "Internal Server Error" });
            }
        } catch (error) {
            console.error("Error creating review:", error);
            res.status(500).json({ message: "Internal server error" });
        }
    },
    getReviewsByUserId: async (req, res) => {
        try {
            const { token } = req.body;
            if (!token) {
                return res.status(401).json({ success: false, message: "Unauthorized" });
            }
            const userId = jwt.getUserIdFromToken(token);
            if (!userId) {
                return res.status(401).json({ success: false, message: "Unauthorized" });
            }

            const reviews = await review.findAll({
                where: {
                    userId: userId
                }, include: [{
                    model: book,
                    attributes: ['title'],
                }]
            });

            if (reviews) {
                return res.status(200).json({ success: true, message: "Reviews fetched successfully", reviews: reviews });
            } else {
                return res.status(401).json({ success: false, message: "No reviews found" });
            }
        } catch (error) {
            console.error("Error fetching reviews:", error);
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    },
    getReviewsByBookId : async (req, res) => {
        try {
            const { token, bookId } = req.body;
            if (!token) {
                return res.status(401).json({ success: false, message: "Unauthorized" });
            }

            if (!bookId) {
                return res.status(400).json({ success: false, message: "Book ID is required" });
            }

            const userId = jwt.getUserIdFromToken(token);
            if (!userId) {
                return res.status(401).json({ success: false, message: "Unauthorized" });
            }

            console.log("Fetching reviews for bookId:", bookId, "and userId:", userId);
            const reviews = await review.findOne({
                where: {
                    userId: userId,
                    bookId: bookId
                }
            });

            console.log("Reviews fetched:", reviews);

            if (reviews) {
                return res.status(200).json({ success: true, message: "Reviews fetched successfully", reviews: reviews });
            } else {
                return res.status(404).json({ success: false, message: "No reviews found" });
            }
        } catch (error) {
            console.error("Error fetching reviews:", error);
            res.status(500).json({ success: false, message: "Internal server error" });
        }
    }   
}

export default ReviewController;
