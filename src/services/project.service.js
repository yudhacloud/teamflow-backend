import pool from "../config/database.js";

// ========================================
// GET ALL PROJECTS
// Admin melihat semua project; project owner hanya melihat project miliknya.
// ========================================
export const findAllProjects = async (userId, role) => {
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
    WHERE $2 = 'ADMIN'
       OR p.user_id = $1
    ORDER BY p.created_at DESC
  `;

   const result = await pool.query(query, [userId, role]);

   return result.rows;
};

// ========================================
// GET PROJECT BY ID
// Mengambil project berdasarkan ID dan pemilik
// ========================================
export const findProjectById = async (id, userId, role) => {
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
      AND ($3 = 'ADMIN' OR p.user_id = $2)
  `;

   const result = await pool.query(query, [
      id,
      userId,
      role,
   ]);

   return result.rows[0];
};

// Project membership is derived from task assignments because the schema has no project_members table.
export const findProjectMembers = async (projectId, userId, role) => {
   const result = await pool.query(
      `
    SELECT DISTINCT
      u.id,
      u.name,
      u.email,
      u.role
    FROM task_assignees ta
    JOIN tasks t ON t.id = ta.task_id
    JOIN projects p ON p.id = t.project_id
    JOIN users u ON u.id = ta.user_id
    WHERE p.id = $1
      AND ($3 = 'ADMIN' OR p.user_id = $2)
      AND u.role = 'MEMBER'
    ORDER BY u.name ASC, u.id ASC
    `,
      [projectId, userId, role]
   );

   return result.rows;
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
// Admin may update any project; project owners may update only their own.
// ========================================
export const updateProject = async ({
   id,
   userId,
   role,
   name,
   description,
}) => {
   const query = `
    UPDATE projects
    SET
      name = $1,
      description = $2
    WHERE id = $3
      AND ($5 = 'ADMIN' OR user_id = $4)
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
      role,
   ]);

   return result.rows[0];
};

// ========================================
// DELETE PROJECT
// Admin may delete any project; project owners may delete only their own.
// ========================================
export const deleteProject = async (id, userId, role) => {
   const query = `
    DELETE FROM projects
    WHERE id = $1
      AND ($3 = 'ADMIN' OR user_id = $2)
    RETURNING id
  `;

   const result = await pool.query(query, [
      id,
      userId,
      role,
   ]);

   return result.rows[0];
};