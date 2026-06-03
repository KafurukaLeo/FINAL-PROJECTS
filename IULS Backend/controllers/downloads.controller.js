import pool from "../config/iuls.js"
import path from 'path';
import fs from 'fs';

export const DownloadFile = async (req, res) => {
    try {
        const { filePath: requestedPath } = req.params;
        
        // Validate and construct safe file path
        const uploadsDir = path.join(process.cwd(), 'uploads');
        const fullPath = path.join(uploadsDir, requestedPath);
        
        // Prevent directory traversal attacks
        if (!fullPath.startsWith(uploadsDir)) {
            return res.status(403).json({ message: "Access denied" });
        }
        
        // Check if file exists
        if (!fs.existsSync(fullPath)) {
            return res.status(404).json({ message: "File not found" });
        }
        
        // Check if it's a file (not a directory)
        const stat = fs.statSync(fullPath);
        if (!stat.isFile()) {
            return res.status(400).json({ message: "Invalid file path" });
        }
        
        // Get filename for download
        const filename = path.basename(fullPath);
        
        // Set headers to force download
        res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
        res.setHeader('Content-Type', 'application/octet-stream');
        
        // Stream the file
        const fileStream = fs.createReadStream(fullPath);
        fileStream.pipe(res);
        
        fileStream.on('error', (error) => {
            console.error('File streaming error:', error);
            res.status(500).json({ message: "Error downloading file" });
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const ReadFile = async (req, res) => {
    try {
        const { filePath: requestedPath } = req.params;
        
        // Validate and construct safe file path
        const uploadsDir = path.join(process.cwd(), 'uploads');
        const fullPath = path.join(uploadsDir, requestedPath);
        
        // Prevent directory traversal attacks
        if (!fullPath.startsWith(uploadsDir)) {
            return res.status(403).json({ message: "Access denied" });
        }
        
        // Check if file exists
        if (!fs.existsSync(fullPath)) {
            return res.status(404).json({ message: "File not found" });
        }
        
        // Check if it's a file (not a directory)
        const stat = fs.statSync(fullPath);
        if (!stat.isFile()) {
            return res.status(400).json({ message: "Invalid file path" });
        }
        
        // Stream the file for viewing inline
        res.setHeader('Content-Type', 'application/pdf');
        const fileStream = fs.createReadStream(fullPath);
        fileStream.pipe(res);
        
        fileStream.on('error', (error) => {
            console.error('File streaming error:', error);
            res.status(500).json({ message: "Error reading file" });
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const Createdownloads = async(req ,res) =>{
    const {bookId, userId} = req.body;
    try{
        const result = await pool.query(`
            INSERT INTO Downloads
            (userid ,bookid)
            VALUE(? ,?)          
             `,[userId, bookId])
             res.status(201).json({message: "dowloads recorded successfuly"})
    }catch(error){
        console.error(error)
        res.status(500).json({message: "Internal serve error"});
    }
}


export const GetDownloadsById= async (req, res) => {
    const id = req.params.id

    try {
        const [result] = await pool.query(`
        SELECT * FROM Downloads
        WHERE id = ?       
        `, [id])
        res.status(201).json(result)
    } catch (error) {
        res.status(500).json({ message: "Internal server error" })
    }
}

export const Getdownloads = async(req ,res) =>{

try{
    const [result] = await pool.query(`
        SELECT * FROM downloads       
         `)
         res.status(201).json(result)
}catch(error){
    res.status(500).json({message: "Message server error"})
}
}

export const Updatedownloads = async(req , res) =>{

 const {bookId, userId} = req.body;
 const id = req.params.id;
 try {
    const result = await pool.query(`
        UPDATE Downloads SET
        bookId = ? ,
         userId = ?
        WHERE id = ?
       `,[bookId, userId ,id])
        res.status(201).json({message:"downloads Updated successfully"})
}catch(error){
    console.error(error)
    res.status(500).json({message:"Internal serve error"})

}
}
