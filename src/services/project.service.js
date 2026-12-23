import pool from "../config/database.js";

// ========================================
// GET ALL PROJECTS
// Mengambil semua project milik user
// ========================================
export const findAllProjects = async (userId) => {
   const query = `
    SELECT
      p.id,
      p.user_id,
      p.name,
      p.description,
      p.created_at,
      u.name AS owner_name
    FROM projects p
    INNER JOIN users u ON p.user_id = u.id
    WHERE p.user_id = $1
    ORDER BY p.created_at DESC
  `;

   const result = await pool.query(query, [userId]);

   return result.rows;
};

// ========================================
// GET PROJECT BY ID
// Mengambil project berdasarkan ID dan pemilik
// ========================================
export const findProjectById = async (id, userId) => {
   const query = `
    SELECT
      p.id,
      p.user_id,
      p.name,
      p.description,
      p.created_at,
      u.name AS owner_name
    FROM projects p
    INNER JOIN users u ON p.user_id = u.id
    WHERE p.id = $1
      AND p.user_id = $2
  `;

   const result = await pool.query(query, [
      id,
      userId,
   ]);

   return result.rows[0];
};

// ========================================
// CREATE PROJECT
// User ID berasal dari JWT
// ========================================
export const createProject = async ({
   userId,
   name,
   description,
}) => {
   const query = `
    INSERT INTO projects (
      user_id,
      name,
      description
    )
    VALUES ($1, $2, $3)
    RETURNING
      id,
      user_id,
      name,
      description,
      created_at
  `;

   const result = await pool.query(query, [
      userId,
      name,
      description,
   ]);

   return result.rows[0];
};

// ========================================
// UPDATE PROJECT
// Hanya pemilik project yang boleh mengubah
// ========================================
export const updateProject = async ({
   id,
   userId,
   name,
   description,
}) => {
   const query = `
    UPDATE projects
    SET
      name = $1,
      description = $2
    WHERE id = $3
      AND user_id = $4
    RETURNING
      id,
      user_id,
      name,
      description,
      created_at
  `;

   const result = await pool.query(query, [
      name,
      description,
      id,
      userId,
   ]);

   return result.rows[0];
};

// ========================================
// DELETE PROJECT
// Hanya pemilik project yang boleh menghapus
// ========================================
export const deleteProject = async (id, userId) => {
   const query = `
    DELETE FROM projects
    WHERE id = $1
      AND user_id = $2
    RETURNING id
  `;

   const result = await pool.query(query, [
      id,
      userId,
   ]);

   return result.rows[0];
};