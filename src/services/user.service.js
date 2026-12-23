import pool from "../config/database.js";
import bcrypt from "bcryptjs";

// GET ALL USERS
export const findAllUsers = async () => {
   const result = await pool.query(`
        SELECT id, name, email, role, created_at
        FROM users
        ORDER BY id ASC
    `);

   return result.rows;
};

// GET USER BY ID
export const findUserById = async (id) => {
   const result = await pool.query(
      `
        SELECT id, name, email, role, created_at
        FROM users
        WHERE id = $1
        `,
      [id]
   );

   return result.rows[0] || null;
};

// CREATE USER
export const createUser = async (data) => {
   const { name, email, password, role = "MEMBER" } = data;

   const hashedPassword = await bcrypt.hash(password, 12);

   const result = await pool.query(
      `
        INSERT INTO users (name, email, password, role)
        VALUES ($1, $2, $3, $4)
        RETURNING id, name, email, role, created_at
        `,
      [name, email, hashedPassword, role]
   );

   return result.rows[0];
};

// UPDATE USER
export const updateUser = async (id, data) => {
   const { name, email } = data;

   const result = await pool.query(
      `
        UPDATE users
        SET name = $1, email = $2
        WHERE id = $3
        RETURNING id, name, email, role, created_at
        `,
      [name, email, id]
   );

   return result.rows[0] || null;
};

// UPDATE USER ROLE
export const updateUserRole = async (id, role) => {
   const result = await pool.query(
      `
        UPDATE users
        SET role = $1
        WHERE id = $2
        RETURNING id, name, email, role, created_at
        `,
      [role, id]
   );

   return result.rows[0] || null;
};

// DELETE USER
export const deleteUser = async (id) => {
   const result = await pool.query(
      `
        DELETE FROM users
        WHERE id = $1
        RETURNING id, name, email
        `,
      [id]
   );

   return result.rows[0] || null;
};