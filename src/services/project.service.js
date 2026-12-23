import pool from "../config/database.js";

// GET ALL PROJECTS
export const findAllProjects = async () => {
   const result = await pool.query(`
        SELECT
            p.id,
            p.user_id,
            p.name,
            p.description,
            p.created_at,
            u.name AS owner_name
        FROM projects p
        INNER JOIN users u ON p.user_id = u.id
        ORDER BY p.id ASC
    `);

   return result.rows;
};

// GET PROJECT BY ID
export const findProjectById = async (id) => {
   const result = await pool.query(
      `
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
        `,
      [id]
   );

   return result.rows[0] || null;
};

// CREATE PROJECT
export const createProject = async (data) => {
   const { user_id, name, description } = data;

   const result = await pool.query(
      `
        INSERT INTO projects (user_id, name, description)
        VALUES ($1, $2, $3)
        RETURNING id, user_id, name, description, created_at
        `,
      [user_id, name, description]
   );

   return result.rows[0];
};

// UPDATE PROJECT
export const updateProject = async (id, data) => {
   const { name, description } = data;

   const result = await pool.query(
      `
        UPDATE projects
        SET name = $1, description = $2
        WHERE id = $3
        RETURNING id, user_id, name, description, created_at
        `,
      [name, description, id]
   );

   return result.rows[0] || null;
};

// DELETE PROJECT
export const deleteProject = async (id) => {
   const result = await pool.query(
      `
        DELETE FROM projects
        WHERE id = $1
        RETURNING id, user_id, name
        `,
      [id]
   );

   return result.rows[0] || null;
};