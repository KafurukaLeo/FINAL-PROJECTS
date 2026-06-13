import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import multer from 'multer';

import universitiesroutes from './routes/universities.routes.js'
import booksroutes from './routes/books.routes.js'
import authroutes from './routes/auth.routes.js'
import downloadsroutes from './routes/downloads.routes.js'
import reviewsroutes from "./routes/reviews.routes.js"
import noticesroutes from "./routes/notices.routes.js"
import permissionsroutes from "./routes/permissions.routes.js"
import rolesroutes from "./routes/roles.routes.js"
import userroutes from "./routes/user.routes.js"

const app = express();
app.use(cors({ origin: ['http://localhost:3000', 'http://localhost:3001', 'http://127.0.0.1:3000', 'http://127.0.0.1:3001'] }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
dotenv.config();

const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const booksUploadDir = path.join(uploadsDir, 'books');
const universitiesUploadDir = path.join(uploadsDir, 'universities');
if (!fs.existsSync(booksUploadDir)) {
  fs.mkdirSync(booksUploadDir, { recursive: true });
}
if (!fs.existsSync(universitiesUploadDir)) {
  fs.mkdirSync(universitiesUploadDir, { recursive: true });
}

app.use('/api/uploads', express.static(uploadsDir));

app.use('/api/universities', universitiesroutes);
app.use('/api/books', booksroutes);
app.use('/api/auth', authroutes);
app.use('/api/downloads', downloadsroutes);
app.use("/api/reviews", reviewsroutes);
app.use("/api/notices", noticesroutes)
app.use("/api/permissions",permissionsroutes)
app.use("/api/roles"  ,rolesroutes)
app.use("/api/users", userroutes);


// Start server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});


