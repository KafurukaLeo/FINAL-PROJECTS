import pool from "../config/iuls.js"


// CREATE REVIEW

export const CreateNotices = async (req, res) => {
    try {
        const {
            title,
            content,
            universityId,
            postedBy,
            postedByName } = req.body;
        const result = await pool.query(`
              INSERT INTO notices
          (title, content , universityId, postedBy, postedByName)
          VALUES(? ,? ,? ,? ,?)
              `, [title, content, universityId, postedBy, postedByName])
        res.status(201).json({ message: "Notices recorded successfully" })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: "Internal server error" })
    }
}
// GET ALL REVIEWS

export const GetNotices = async (req, res) => {
    try {
        let query = 'SELECT * FROM notices';
        const params = [];
        
        if (req.query.universityId) {
            query += ' WHERE universityId = ?';
            params.push(req.query.universityId);
        }
        
        const [result] = await pool.query(query, params);
        res.status(200).json(result);
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: "Internal server error" })
    }
}

export const GetNoticesById = async (req, res) => {
    const id = req.params.id

    try {
        const [result] = await pool.query(`
        SELECT * FROM notices
        WHERE id = ?       
        `, [id])
        res.status(201).json(result)
    } catch (error) {
        res.status(500).json({ message: "Internal server error" })
    }
}

export const UpdateNotices = async (req, res) => {
    const { title, content, universityId, postedBy, postedByName } = req.body;
    const id = req.params.id

    try {
        const rows = await pool.query(`
        UPDATE notices SET
        title = ?,
        content = ?,
        universityId = ?,
        postedBy = ?,
        postedByName = ?
        WHERE id = ?
   `, [title, content, universityId, postedBy, postedByName, id])
        res.status(201).json({ message: "Notice updated successfully" })
    } catch (error) {
        console.error(error)
        res.status(500).json({ message: "Internal server error" })
    }

}