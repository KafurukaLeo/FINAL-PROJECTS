import { json } from 'express';
import pool from '../config/iuls.js'
import bcrypt from 'bcrypt'
import { generateToken } from "../utils/jwt.js";
import { randomBytes } from "crypto";



export const RegisterUser = async (req, res) => {
  const { email, password, name, universityId } = req.body;
  const role = req.body.role || "student";

  try {
    if (!name || !password || !email) {
      return res.status(400).json({ message: "Please fill all required fields" });
    }

    const [existingUser] = await pool.query(
      "SELECT id FROM users WHERE email = ?",
      [email]
    );

    if (existingUser.length > 0) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashPassword = await bcrypt.hash(password, 12);

    await pool.query(
      `INSERT INTO users (email, password, name, role, universityid)
       VALUES (?, ?, ?, ?, ?)`,
      [email, hashPassword, name, role, universityId]
    );

    res.status(201).json({ message: "User registered successfully" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const [rows] = await pool.query(
      `SELECT u.*, r.permissions 
       FROM users u 
       LEFT JOIN roles r ON u.role = r.name 
       WHERE u.email = ?`,
      [email]
    );

    const user = rows[0];

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    if (!user.isActive) {
      return res.status(403).json({
        message: "Account is deactivated. Contact admin."
      });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = generateToken(user);

    // Permissions handling
    let permissions = [];
    try {
      permissions = user.permissions ? JSON.parse(user.permissions) : [];
    } catch (e) {
      permissions = [];
    }

    if (permissions.length === 0) {
      switch (user.role) {
        case 'admin':
          permissions = ['manage_users', 'manage_books', 'manage_universities', 'manage_roles', 'download_books', 'post_reviews', 'manage_notices', 'view_reports'];
          break;
        case 'staff':
          permissions = ['manage_books', 'manage_notices', 'download_books', 'post_reviews', 'view_reports'];
          break;
        default:
          permissions = ['download_books', 'post_reviews'];
      }
    }

    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        universityid: user.universityid,
        permissions,
      },
    });

  } catch (error) {
    console.error("Login Error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const [rows] = await pool.query(
      `SELECT u.*, r.permissions 
       FROM users u 
       LEFT JOIN roles r ON u.role = r.name 
       WHERE u.id = ?`,
      [userId]
    );

    const user = rows[0];

    // Parse permissions JSON or provide default permissions
    let permissions = [];
    try {
      permissions = user.permissions ? JSON.parse(user.permissions) : [];
    } catch (e) {
      permissions = [];
    }

    // Default permissions based on role if no role permissions found
    if (permissions.length === 0) {
      switch (user.role) {
        case 'admin':
          permissions = ['manage_users', 'manage_books', 'manage_universities', 'manage_roles', 'download_books', 'post_reviews', 'manage_notices', 'view_reports'];
          break;
        case 'staff':
          permissions = ['manage_books', 'manage_notices', 'download_books', 'post_reviews', 'view_reports'];
          break;
        case 'student':
        default:
          permissions = ['download_books', 'post_reviews'];
          break;
      }
    }

    res.status(200).json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      universityid: user.universityid,
      permissions: permissions,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const forgotPassword = async (req, res) => {
  const { email } = req.body;

  try {
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const [rows] = await pool.query(
      "SELECT id FROM users WHERE email = ?",
      [email]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    const resetToken = randomBytes(32).toString("hex");
    const expiry = Date.now() + 15 * 60 * 1000; // 15 minutes

    await pool.query(
      `UPDATE users
       SET reset_token = ?, reset_token_expiry = ?
       WHERE email = ?`,
      [resetToken, expiry, email]
    );

    res.status(200).json({
      message: "Password reset token generated",
      resetToken, // return only for testing
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};


export const resetPassword = async (req, res) => {
  const { token, newPassword } = req.body;

  try {
    if (!token || !newPassword) {
      return res.status(400).json({ message: "Token and new password required" });
    }

    const [rows] = await pool.query(
      `SELECT id, reset_token_expiry 
       FROM users 
       WHERE reset_token = ?`,
      [token]
    );

    if (rows.length === 0) {
      return res.status(400).json({ message: "Invalid token" });
    }

    const user = rows[0];

    if (Date.now() > user.reset_token_expiry) {
      return res.status(400).json({ message: "Token expired" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    await pool.query(
      `UPDATE users 
       SET password = ?, reset_token = NULL, reset_token_expiry = NULL
       WHERE id = ?`,
      [hashedPassword, user.id]
    );

    res.status(200).json({ message: "Password reset successful" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};


