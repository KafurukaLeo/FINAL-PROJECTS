import express from "express"
import { CreateUniversity, GetUniversities, GetUniversitiesById, UpdateUniversity, DeleteUniversityById } from "../controllers/universities.controller.js"

const router = express.Router();

router.post("/", CreateUniversity)
router.get("/", GetUniversities)
router.put("/:id", UpdateUniversity)
router.delete("/:id", DeleteUniversityById)
router.get("/:id", GetUniversitiesById)

export default router;