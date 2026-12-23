import pool from "../config/database.js";

export const findUserByEmail = async (email) => {
   const query = `
    SELECT id, name, email, password, role, created_at
    FROM users
    WHERE email = $1
  `;

   const result = await pool.query(query, [email]);

   return result.rows[0];
};

export const createUser = async ({ name, email, password }) => {
   const query = `
     INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, 'MEMBER')
    RETURNING id, name, email, role, created_at
  `;

   const result = await pool.query(query, [
      name,
      email,
      password,
   ]);

   return result.rows[0];
};