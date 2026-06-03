import express from "express";
import { RegisterUser, login, getProfile, forgotPassword, resetPassword } from "../controllers/auth.controller.js";
import { protect } from "../middleware/authMiddleware.js";
;

const router = express.Router();

router.post("/register", RegisterUser);
router.post("/login", login);
router.get("/profile", protect, getProfile);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);


export default router;
