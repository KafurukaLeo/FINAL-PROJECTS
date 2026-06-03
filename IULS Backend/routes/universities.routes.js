import express from "express"
import { CreateUniversity, GetUniversities, GetUniversitiesById, UpdateUniversity, DeleteUniversityById, VerifyRegistrationCode } from "../controllers/universities.controller.js"
import { protect, adminOnly } from "../middleware/authMiddleware.js"

const router = express.Router();

router.post("/verify-code", VerifyRegistrationCode)
router.post("/", protect, adminOnly, CreateUniversity)
router.get("/", GetUniversities)
router.put("/:id", protect, adminOnly, UpdateUniversity)
router.delete("/:id", protect, adminOnly, DeleteUniversityById)
router.get("/:id", GetUniversitiesById)

export default router;