import express from "express";

import { CreateRoles, GetRoles, GetRolesById, UpdateRoles } from "../controllers/roles.controller.js"




const router = express.Router();


router.post("/", CreateRoles)
router.get("/", GetRoles)
router.get("/", GetRolesById)
router.put("/", UpdateRoles)









export default router;