import pool from "../config/iuls.js";

/**
 * GET ALL USERS
 */
export const getAllUsers = async (req, res) => {
  try {
    const [users] = await pool.query("SELECT * FROM users");

    return res.status(200).json(users);
  } catch (error) {
    console.error("Get All Users Error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};


/**
 * GET USER BY ID
 */
export const getUserById = async (req, res) => {
  const { id } = req.params;

  try {
    const [users] = await pool.query(
      "SELECT * FROM users WHERE id = ?",
      [id]
    );

    if (users.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json(users[0]);
  } catch (error) {
    console.error("Get User By ID Error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};


/**
 * UPDATE USER STATUS (Activate / Deactivate)
 */
export const updateUserStatus = async (req, res) => {
  const { id } = req.params;
  const { isActive } = req.body;

  try {
    
    if (typeof isActive !== "boolean") {
      return res.status(400).json({ message: "isActive must be true or false" });
    }

    const [result] = await pool.query(
      "UPDATE users SET isActive = ? WHERE id = ?",
      [isActive, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      message: `User ${isActive ? "activated" : "deactivated"} successfully`,
    });

  } catch (error) {
    console.error("Update User Status Error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};


/**
 * UPDATE USER ROLE
 */
export const updateUserRole = async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;

  try {
    //  Validate input
    if (!role) {
      return res.status(400).json({ message: "Role is required" });
    }

    const allowedRoles = ["admin", "staff", "student"];
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const [result] = await pool.query(
      "UPDATE users SET role = ? WHERE id = ?",
      [role, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json({
      message: "User role updated successfully",
    });

  } catch (error) {
    console.error("Update Role Error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};