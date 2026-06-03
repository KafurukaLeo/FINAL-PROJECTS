import pool from "../config/iuls.js";


//  CREATE REVIEW
 
export const CreateReviews = async (req, res) => {
    const {bookId, userId, userName, rating,comment} = req.body;
    try{
        const result = await pool.query(`
             INSERT INTO reviews
            (bookId, userId, userName, rating, comment)  
            VALUE(? ,? ,?  ,? ,?)        
             `,[bookId,userId,userName,rating,comment])

       res.status(201).json({message: "Reviews recorded successfully"})
    }catch(error){
        console.error(error)
        res.status(500).json({message: "Internal server error"})
    }
}

 // GET ALL REVIEWS
export const GetReviews = async (req ,  res) => {
   try {
      const [result] = await pool.query(`
         SELECT * FROM reviews
         `)

       res.status(201).json(result)  
   } catch (error) {
      console.error(error)
      res.status(500).json({message : "internal server error"});
   }
}



export const GetReviewsById = async (req ,  res) => {
   const id = req.params.id;
   try {
      const [result] = await pool.query(`
         SELECT * FROM reviews
         WHERE id = ?
         `,[id])
       res.status(201).json(result)  
   } catch (error) {
      console.error(error)
      res.status(500).json({message : "internal server error"});
   }
}

export const UpdateReviews = async(req , res) =>{
    const {bookId, userId, userName, rating, comment} = req.body;
    const id = req.params.id
    try{
        const rows = await pool.query(`
            UPDATE reviews SET
            bookId = ? ,
            userId = ? ,
            userName = ?,
            rating = ? ,
            comment = ? ,
            WHERE id = ?           
            `, [bookId, userId, userName, rating, comment])
            res.status(201).json({message: "reviews recorded successfully"})
    }catch(error){
        console.error(error)
        res.status(500).json({message: "Internal server error"})
    }

}