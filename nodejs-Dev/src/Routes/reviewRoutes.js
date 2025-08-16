import ReviewController from "../controller/reviewController.js";
import express from "express";

const router = express.Router();

router.post("/create", ReviewController.createReview);
router.post("/getreviewbyid", ReviewController.getReviewsByUserId);
router.post("/getreviewbybookid", ReviewController.getReviewsByBookId);

export default router;