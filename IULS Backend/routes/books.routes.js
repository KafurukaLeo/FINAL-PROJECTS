import express from "express"
import multer from "multer"
import path from "path"
import { CreateBooks, GetBooks, GetBooksById, UpdateBooks , DeleteBooks } from "../controllers/books.controller.js"

const router = express.Router();

const uploadDir = path.join(process.cwd(), "uploads", "books")
const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => {
    const timestamp = Date.now()
    const extension = path.extname(file.originalname)
    cb(null, `${file.fieldname}-${timestamp}${extension}`)
  },
})

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB limit
  fileFilter: (req, file, cb) => {
    const allowedMimeTypes = ["application/pdf"]
    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error("Only PDF files are allowed"), false)
    }
  },
})

const pdfUpload = (req, res, next) => {
  const contentType = req.headers["content-type"] || ""
  if (contentType.startsWith("multipart/form-data")) {
    return upload.single("pdfFile")(req, res, next)
  }
  next()
}

router.post("/", pdfUpload, CreateBooks)
router.get("/", GetBooks)
router.get("/:id", GetBooksById)
router.put("/:id", pdfUpload, UpdateBooks)
router.delete("/:id", DeleteBooks);

export default router;