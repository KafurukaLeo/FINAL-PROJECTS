import  express from "express"

import{ CreatePermissions, GetPermissions, GetPermissionsById, UpdatePermissions } from "../controllers/permissions.controller.js"


const router = express.Router();

router.post('/', CreatePermissions)
router.get('/', GetPermissions)
router.get('/:id', GetPermissionsById)
router.put('/:id', UpdatePermissions)

export default router;