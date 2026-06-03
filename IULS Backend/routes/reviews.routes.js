import express from "express";
import { CreateReviews, GetReviews, GetReviewsById, UpdateReviews } from "../controllers/reviews.controller.js";

const router = express.Router();

router.post("/", CreateReviews);
router.get("/", GetReviews)
router.get("/reviews/:id", GetReviewsById)
router.put("/reviews/:id", UpdateReviews);


export default router;

