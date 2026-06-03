import pool from "../config/iuls.js";


   //CREATE BOOK
 
export const CreateBooks = async (req, res) => {
  const {
    title,
    author,
    isbn,
    summary,
    coverImage,
    universityId,
    uploadedBy,
    pdfUrl
  } = req.body;

  const coverImageUrl = coverImage || "";
  let pdfUrlValue = pdfUrl || "";

  if (req.file) {
    pdfUrlValue = `/uploads/books/${req.file.filename}`;
  }

  try {
    //  1. Basic validation
    if (!title || !author || !isbn) {
      return res.status(400).json({
        message: "Title, author, and ISBN are required",
      });
    }

    // 2. Check if book already exists (by ISBN OR title+author)
    const [existing] = await pool.query(
      `SELECT * FROM books WHERE isbn = ? OR (title = ? AND author = ?)`,
      [isbn, title, author]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        message: "Book already exists in the system",
      });
    }

    //  3. Insert new book
    await pool.query(
      `
      INSERT INTO books 
      (title, author, isbn, summary, coverImage, universityId, uploadedBy, pdfurl)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        title,
        author,
        isbn,
        summary,
        coverImageUrl,
        universityId,
        uploadedBy,
        pdfUrlValue,
      ]
    );

    //  4. Success response
    return res.status(201).json({
      message: "Book recorded successfully",
    });

  } catch (error) {
    console.error("CreateBooks Error:", error);

    return res.status(500).json({
      message: "Internal server error",
    });
  }
};

 //GET ALL BOOKS
 
export const GetBooks = async (req, res) => {
  const { query } = req.query;

  try {
    let sql = `SELECT * FROM books`;
    let params = [];

    //  If search query exists → filter results
    if (query) {
      sql += `
        WHERE title LIKE ? 
        OR author LIKE ? 
        OR isbn LIKE ?
        OR summary LIKE ?
      `;
      const searchValue = `%${query}%`;
      params = [searchValue, searchValue, searchValue, searchValue];
    }

    const [result] = await pool.query(sql, params);

    res.status(200).json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

 // GET BOOK BY ID
 
export const GetBooksById = async (req, res) => {
  const id = req.params.id;   // FIXED

  try {
    const [result] = await pool.query(`
      
      SELECT * FROM books
      WHERE id = ?
      `,
      [id]
    );

    if (result.length === 0) {
      return res.status(404).json({ message: "Book not found" });
    }

    res.status(200).json(result[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

//  DELETE BOOK
export const DeleteBooks = async (req, res) => {
  const id = req.params.id;

  try {
    // 1. Delete related downloads
    await pool.query(
      `DELETE FROM downloads WHERE bookId = ?`,
      [id]
    );

    // 2. Delete related reviews
    await pool.query(
      `DELETE FROM reviews WHERE bookId = ?`,
      [id]
    );

    // 3. Delete the book
    const [result] = await pool.query(
      `DELETE FROM books WHERE id = ?`,
      [id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Book not found" });
    }

    res.status(200).json({ message: "Book deleted successfully" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};
//  UPDATE BOOK
 export const UpdateBooks = async (req, res) => {
  const {
    title,
    author,
    isbn,
    summary,
    coverImage,
    universityId,
    uploadedBy,
    pdfUrl
  } = req.body;

  const id = req.params.id;   //  FIXED

  const coverImageUrl = coverImage || ""
  let pdfUrlValue = pdfUrl || ""

  if (req.file) {
    pdfUrlValue = `/uploads/books/${req.file.filename}`
  }

  try {
   const [result] = await pool.query(
  `
  UPDATE books SET
    title = ?,
    author = ?,
    isbn = ?,
    summary = ?,
    coverImage = ?,
    universityId = ?,
    uploadedBy = ?,
    pdfurl = ?
  WHERE id = ?
  `,
  [
    title,
    author,
    isbn,
    summary,
    coverImageUrl,
    universityId,
    uploadedBy,
    pdfUrlValue,
    id
  ]
);

    res.status(201).json({ message: "Book updated successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};
