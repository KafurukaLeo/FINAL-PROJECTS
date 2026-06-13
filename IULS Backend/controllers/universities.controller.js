 import  pool from "../config/iuls.js"

export const CreateUniversity = async (req , res) => {
  const { name , logo , primarycolor, location } = req.body;
  const logoUrl = logo || ""

  // Validate required fields
  if (!name || !name.trim()) {
     return res.status(400).json({ message: "University name is required" });
  }

  // Location MUST be Kigali
  if (!location || location.trim() === "") {
     return res.status(400).json({ message: "Location is required" });
  }

  if (location.trim().toLowerCase() !== 'kigali') {
     return res.status(400).json({ message: "REJECTED: Only universities physically located in Kigali City are allowed to register. Non-Kigali universities are not permitted in this system." });
  }

  try {
     // Check if university with same name already exists
     const [existingUniversity] = await pool.query(`
         SELECT id FROM universities WHERE LOWER(name) = LOWER(?)
     `, [name.trim()]);

     if (existingUniversity.length > 0) {
         return res.status(409).json({ message: "REJECTED: University with this name already exists. Each university can only register once." });
     }

     // Insert university
     const result = await pool.query(`
         INSERT INTO universities
         (name, logo, primarycolor, location)
         VALUES (?, ?, ?, ?)
     `, [name.trim(), logoUrl, primarycolor, location.trim()]);
     
     res.status(201).json({
       message: "University registered successfully",
       location: location.trim()
     });
  } catch (error) {
     console.error(error);
     if (error.code === 'ER_DUP_ENTRY') {
       return res.status(409).json({ message: "REJECTED: University name already exists. Must be unique." });
     }
     res.status(500).json({ message: "Internal server error" });
  }     
}

export const GetUniversities = async (req ,  res) => {
    try {
       const [result] = await pool.query(`
          SELECT * FROM universities
          `)

        res.status(200).json(result)  
    } catch (error) {
       console.error(error)
       res.status(500).json({message : "internal server error"});
    }
 }
//delete university by location
export const DeleteUniversity = async (req , res) => {
   const location = req.params.location;  
   try {
      const result = await pool.query(`
         DELETE FROM universities
         WHERE location = ?
         `,[location .trim()  .toLowerCase()])
       res.status(201).json({message: "university deleted success full"})  
   } catch (error) {
      console.error(error)
      res.status(500).json({message : "internal server error"});
   }
}

//delete university by ID (for admin dashboard)
export const DeleteUniversityById = async (req , res) => {
   const id = req.params.id;
   
   if (!id) {
      return res.status(400).json({ message: "University ID is required" });
   }

   try {
      // Check if university exists first
      const [university] = await pool.query(`
         SELECT id FROM universities WHERE id = ?
      `, [id]);

      if (university.length === 0) {
         return res.status(404).json({ message: "University not found" });
      }

      // Delete in correct order: child tables first, then parents
      await pool.query('SET FOREIGN_KEY_CHECKS=0');
      await pool.query(`DELETE FROM downloads WHERE bookId IN (SELECT id FROM books WHERE universityId = ?)`, [id]);
      await pool.query(`DELETE FROM reviews WHERE bookId IN (SELECT id FROM books WHERE universityId = ?)`, [id]);
      await pool.query(`DELETE FROM books WHERE universityId = ?`, [id]);
      await pool.query(`DELETE FROM notices WHERE universityId = ?`, [id]);
      await pool.query(`DELETE FROM users WHERE universityId = ?`, [id]);
      await pool.query(`DELETE FROM universities WHERE id = ?`, [id]);
      await pool.query('SET FOREIGN_KEY_CHECKS=1');

      res.status(200).json({ message: "University deleted successfully" });
   } catch (error) {
      await pool.query('SET FOREIGN_KEY_CHECKS=1');
      console.error("Delete error:", error);
      res.status(500).json({ message: "Internal server error", error: error.message });
   }
 }

export const GetUniversitiesById = async (req ,  res) => {
    const id = req.params.id;
    try {
       const [result] = await pool.query(`
          SELECT * FROM universities
          WHERE id = ?
          `,[id])
        res.status(200).json(result[0] || null)  
    } catch (error) {
       console.error(error)
       res.status(500).json({message : "internal server error"});
    }
 }


export const UpdateUniversity = async (req , res) => {
  const { name , logo , primarycolor, location } = req.body;
  const id = req.params.id;
  const logoUrl = logo || ""

  // Location MUST be Kigali
  if (!location || location.trim() === "") {
     return res.status(400).json({ message: "Location is required" });
  }

  if (location.trim().toLowerCase() !== 'kigali') {
     return res.status(400).json({ message: "REJECTED: Only universities physically located in Kigali City are allowed. Non-Kigali universities cannot be registered." });
  }

  try {
     const result = await pool.query(`
         UPDATE universities SET
         name = ? ,
         logo = ? ,
         primarycolor = ?,
         location = ?
         WHERE id = ?
     `, [name.trim(), logoUrl, primarycolor, location.trim(), id]);

     if (result.affectedRows === 0) {
       return res.status(404).json({ message: "University not found" });
     }

     res.status(200).json({ 
       message: "University updated successfully",
       location: location.trim()
     });
  } catch (error) {
     console.error(error);
     res.status(500).json({ message: "Internal server error" });
  }     
}