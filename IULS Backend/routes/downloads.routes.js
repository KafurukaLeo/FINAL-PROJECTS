import express from "express"

import{ Createdownloads, Getdownloads, GetDownloadsById, Updatedownloads, DownloadFile, ReadFile } from "../controllers/downloads.controller.js"


const  router = express.Router();



router.post('/', Createdownloads)
router.get('/',Getdownloads)
router.get('/file/download/:filePath', DownloadFile)
// router.get('/file/read/:filePath', ReadFile)
router.get('/:id',GetDownloadsById)
router.put('/:id',Updatedownloads)

export  default router;
