import express from "express";

import{ CreateNotices, GetNotices, GetNoticesById, UpdateNotices } from  "../controllers/notices.controller.js"



const router = express.Router();


router.post("/", CreateNotices)
router.get("/", GetNotices);
router.get("/:id", GetNoticesById)
router.put("/:id", UpdateNotices)


export default router;