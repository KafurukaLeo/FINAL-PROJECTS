import express from "express";
import {getAllUsers, getUserById, updateUserRole, updateUserStatus } from "../controllers/user.controller.js";



const router = express.Router();

router.get("/", getAllUsers);
router.get("/:id", getUserById);
router.put("/:id", updateUserRole);
router.put("/status/:id", updateUserStatus)

export default router;