import pool from "../config/iuls.js"

export const CreateRoles = async (req, res) => {
  const { name, description, permissions, isSystemy } = req.body;

  try {
    await pool.query(
      `
      INSERT INTO roles
      (name, description, permissions, isSystemy)
      VALUES  (? ,?  ,?  ,?);
      `,
      [name, description, permissions ,isSystemy]);

    res.status(201).json ({message: "Role recorded successfully"})    

  } catch (error) {
    console.error(error);
    res.status(500).json({message: "Internal server error"});
  }
}

export const GetRoles = async(req ,res) =>{
      try{
    const [result] = await pool.query(`
        SELECT * FROM roles      
         `)
         res.status(201).json(result)
}catch(error){
    res.status(500).json({message: "Message server error"})
}

}
export const GetRolesById = async(req ,res) =>{

     const id = req.params.id

    try {
        const [result] = await pool.query(`
        SELECT * FROM roles
        WHERE id = ?       
        `, [id])
        res.status(201).json(result)
    } catch (error) {
        res.status(500).json({ message: "Internal server error" })
    }
    

}
export const UpdateRoles = async(req ,res) =>{
     const {name ,description ,permissions ,isSystemy} = req.body;
 const id = req.params.id;
 try {
    const result = await pool.query(`
        UPDATE roles SET
        name = ? ,
        description = ?,
        category  = ?
        WHERE id = ?
       `,[name ,description , permissions ,isSystemy, id])
        res.status(201).json({message:"Roles Updated successfully"})
}catch(error){
    console.error(error)
    res.status(500).json({message:"Internal serve error"})

}
    
}