import pool from "../config/iuls.js"


export const CreatePermissions = async(req , res) => {
     const {name ,description ,category} = req.body;
    try{
        const result = await pool.query(`
            INSERT INTO Permissions
            (name ,description ,category)
            VALUE(? ,? ,?)          
             `,[name ,description ,category])
             res.status(201).json({message: "Permissions recorded successfuly"})
    }catch(error){
        console.error(error)
        res.status(500).json({message: "Internal serve error"});
    }

}


export const GetPermissions = async(req , res) => {
    try{
    const [result] = await pool.query(`
        SELECT * FROM permissions       
         `)
         res.status(201).json(result)
}catch(error){
    res.status(500).json({message: "Message server error"})
}
    
}


export const GetPermissionsById = async(req , res) => {
    const id = req.params.id

    try {
        const [result] = await pool.query(`
        SELECT * FROM Permissions
        WHERE id = ?       
        `, [id])
        res.status(201).json(result)
    } catch (error) {
        res.status(500).json({ message: "Internal server error" })
    }
    
}


export const UpdatePermissions = async(req , res) => {
    const {name ,description ,category} = req.body;
 const id = req.params.id;
 try {
    const result = await pool.query(`
        UPDATE Permissions SET
        name = ? ,
        description = ?,
        category  = ?
        WHERE id = ?
       `,[name ,description ,category, id])
        res.status(201).json({message:"Permissions Updated successfully"})
}catch(error){
    console.error(error)
    res.status(500).json({message:"Internal serve error"})

}
    
}