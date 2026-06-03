 import  pool from "../config/iuls.js"

export const CreateUniversity = async (req , res) => {
 const { name , logo , primarycolor, location, registrationCode } = req.body;
 const logoUrl = logo || ""

 // Validate required fields - STRICT VALIDATION
 if (!name || !name.trim()) {
    return res.status(400).json({ message: "University name is required" });
 }

 // CRITICAL: Location MUST be Kigali
 if (!location || location.trim() === "") {
    return res.status(400).json({ message: "Location is required" });
 }

 if (location.trim().toLowerCase() !== 'kigali') {
    return res.status(400).json({ message: "REJECTED: Only universities physically located in Kigali City are allowed to register. Non-Kigali universities are not permitted in this system." });
 }

 // CRITICAL: Registration Code MUST be provided (unique identifier from admin)
 if (!registrationCode || registrationCode.trim() === "") {
    return res.status(400).json({ message: "REJECTED: Registration code is mandatory. Only admin-assigned universities with unique codes can register. Contact your admin for a code." });
 }

 if (registrationCode.trim().length < 3) {
    return res.status(400).json({ message: "Registration code must be at least 3 characters long" });
 }

 try {
    // Check if university with same name already exists
    const [existingUniversity] = await pool.query(`
        SELECT id FROM universities WHERE LOWER(name) = LOWER(?)
    `, [name.trim()]);

    if (existingUniversity.length > 0) {
        return res.status(409).json({ message: "REJECTED: University with this name already exists. Each university can only register once." });
    }

    // CRITICAL: Check if registration code already exists (UNIQUE constraint)
    const [existingCode] = await pool.query(`
        SELECT id, name FROM universities WHERE registrationCode = ?
    `, [registrationCode.trim()]);

    if (existingCode.length > 0) {
        return res.status(409).json({ 
          message: "REJECTED: This registration code is already in use by another university. Each code is unique and can only be used once. Contact admin for a new unique code.",
          conflictingUniversity: existingCode[0].name
        });
    }

    // All validations passed - Insert university
    const result = await pool.query(`
        INSERT INTO universities
        (name, registrationCode, logo, primarycolor, location)
        VALUES (?, ?, ?, ?, ?)
    `, [name.trim(), registrationCode.trim(), logoUrl, primarycolor, location.trim()]);
    
    res.status(201).json({
      message: "University registered successfully",
      registrationCode: registrationCode.trim(),
      location: location.trim()
    });
 } catch (error) {
    console.error(error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: "REJECTED: This code or university name already exists. Must be unique." });
    }
    res.status(500).json({ message: "Internal server error" });
 }     
}

export const GetUniversities = async (req ,  res) => {
   try {
      const [result] = await pool.query(`
         SELECT * FROM universities
         `)

       res.status(201).json(result)  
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

      // Delete the university
      await pool.query(`
         DELETE FROM universities
         WHERE id = ?
      `, [id]);

      res.status(200).json({ message: "University deleted successfully" });
   } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Internal server error" });
   }
}

export const VerifyRegistrationCode = async (req, res) => {
   const { registrationCode } = req.body;

   if (!registrationCode || registrationCode.trim() === "") {
      return res.status(400).json({ message: "REJECTED: Registration code is required" });
   }

   if (registrationCode.trim().length < 3) {
      return res.status(400).json({ message: "REJECTED: Invalid code format. Code must be at least 3 characters." });
   }

   try {
      // Query with strict validation: Code MUST exist AND university MUST be in Kigali
      const [university] = await pool.query(`
         SELECT id, name, logo, primarycolor, location FROM universities 
         WHERE registrationCode = ? AND LOWER(location) = 'kigali'
      `, [registrationCode.trim()]);

      if (university.length === 0) {
         // Check if code exists but university is not in Kigali
         const [invalidUniversity] = await pool.query(`
            SELECT id, name, location FROM universities WHERE registrationCode = ?
         `, [registrationCode.trim()]);

         if (invalidUniversity.length > 0) {
            return res.status(403).json({ 
              message: "REJECTED: This code belongs to a university not located in Kigali City. Only Kigali universities can register.",
              university: invalidUniversity[0].name,
              location: invalidUniversity[0].location
            });
         }

         // Code does not exist at all
         return res.status(404).json({ message: "REJECTED: Invalid registration code. This code is not registered in the system. Please verify the code with your university." });
      }

      // Code is valid and university is in Kigali
      res.status(200).json({
         message: "VERIFIED: Registration code is valid. University confirmed in Kigali City.",
         university: university[0],
         verified: true
      });
   } catch (error) {
      console.error(error);
      res.status(500).json({ message: "Internal server error during verification" });
   }
}
export const GetUniversitiesById = async (req ,  res) => {
   const id = req.params.id;
   try {
      const [result] = await pool.query(`
         SELECT * FROM universities
         WHERE id = ?
         `,[id])
       res.status(201).json(result)  
   } catch (error) {
      console.error(error)
      res.status(500).json({message : "internal server error"});
   }
}


export const UpdateUniversity = async (req , res) => {
 const { name , logo , primarycolor, location, registrationCode } = req.body;
 const id = req.params.id;
 const logoUrl = logo || ""

 // STRICT VALIDATION - Location MUST be Kigali
 if (!location || location.trim() === "") {
    return res.status(400).json({ message: "Location is required" });
 }

 if (location.trim().toLowerCase() !== 'kigali') {
    return res.status(400).json({ message: "REJECTED: Only universities physically located in Kigali City are allowed. Non-Kigali universities cannot be registered." });
 }

 // STRICT VALIDATION - Registration Code MUST exist and be unique
 if (!registrationCode || registrationCode.trim() === "") {
    return res.status(400).json({ message: "REJECTED: Registration code is mandatory and cannot be changed. Must be admin-assigned unique code." });
 }

 try {
    // Check if registration code is already used by another university (unique constraint)
    const [existingCode] = await pool.query(`
        SELECT id, name FROM universities WHERE registrationCode = ? AND id != ?
    `, [registrationCode.trim(), id]);

    if (existingCode.length > 0) {
        return res.status(409).json({ 
          message: "REJECTED: This registration code is already assigned to another university. Each code must be unique.",
          conflictingUniversity: existingCode[0].name
        });
    }

    const result = await pool.query(`
        UPDATE universities SET
        name = ? ,
        logo = ? ,
        primarycolor = ?,
        location = ?,
        registrationCode = ?
        WHERE id = ?
    `, [name.trim(), logoUrl, primarycolor, location.trim(), registrationCode.trim(), id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "University not found" });
    }

    res.status(200).json({ 
      message: "University updated successfully",
      location: location.trim(),
      registrationCode: registrationCode.trim()
    });
 } catch (error) {
    console.error(error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: "REJECTED: This registration code already exists. Codes must be unique." });
    }
    res.status(500).json({ message: "Internal server error" });
 }     
}