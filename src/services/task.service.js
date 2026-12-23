import pool from "../config/database.js";

// ========================================
// GET ALL TASKS
// Mengambil task dari project milik user
// ========================================
export const findAllTasks = async (userId) => {
   const query = `
    SELECT
      t.id,
      t.project_id,
      t.category_id,
      t.title,
      t.description,
      t.status,
      t.priority,
      t.due_date,
      t.created_at,
      p.name AS project_name,
      c.name AS category_name
    FROM tasks t
    INNER JOIN projects p
      ON t.project_id = p.id
    LEFT JOIN categories c
      ON t.category_id = c.id
    WHERE p.user_id = $1
    ORDER BY t.created_at DESC
  `;

   const result = await pool.query(query, [userId]);

   return result.rows;
};

// ========================================
// GET TASK BY ID
// Memeriksa kepemilikan project
// ========================================
export const findTaskById = async (id, userId) => {
   const query = `
    SELECT
      t.id,
      t.project_id,
      t.category_id,
      t.title,
      t.description,
      t.status,
      t.priority,
      t.due_date,
      t.created_at,
      p.name AS project_name,
      c.name AS category_name
    FROM tasks t
    INNER JOIN projects p
      ON t.project_id = p.id
    LEFT JOIN categories c
      ON t.category_id = c.id
    WHERE t.id = $1
      AND p.user_id = $2
  `;

   const result = await pool.query(query, [
      id,
      userId,
   ]);

   return result.rows[0];
};

// ========================================
// CREATE TASK
// Hanya boleh membuat task pada project sendiri
// ========================================
export const createTask = async ({
   userId,
   projectId,
   categoryId,
   title,
   description,
   status,
   priority,
   dueDate,
}) => {
   const query = `
    INSERT INTO tasks (
      project_id,
      category_id,
      title,
      description,
      status,
      priority,
      due_date
    )
    SELECT
      p.id,
      $3,
      $4,
      $5,
      $6,
      $7,
      $8
    FROM projects p
    WHERE p.id = $1
      AND p.user_id = $2
    RETURNING
      id,
      project_id,
      category_id,
      title,
      description,
      status,
      priority,
      due_date,
      created_at
  `;

   const result = await pool.query(query, [
      projectId,
      userId,
      categoryId,
      title,
      description,
      status,
      priority,
      dueDate,
   ]);

   return result.rows[0];
};

// ========================================
// UPDATE TASK
// Memeriksa project asal dan tujuan
// ========================================
export const updateTask = async ({
   id,
   userId,
   projectId,
   categoryId,
   title,
   description,
   status,
   priority,
   dueDate,
}) => {
   const query = `
    UPDATE tasks t
    SET
      project_id = target_project.id,
      category_id = $4,
      title = $5,
      description = $6,
      status = $7,
      priority = $8,
      due_date = $9
    FROM projects old_project,
         projects target_project
    WHERE t.id = $1
      AND t.project_id = old_project.id
      AND old_project.user_id = $2
      AND target_project.id = $3
      AND target_project.user_id = $2
    RETURNING
      t.id,
      t.project_id,
      t.category_id,
      t.title,
      t.description,
      t.status,
      t.priority,
      t.due_date,
      t.created_at
  `;

   const result = await pool.query(query, [
      id,
      userId,
      projectId,
      categoryId,
      title,
      description,
      status,
      priority,
      dueDate,
   ]);

   return result.rows[0];
};

// ========================================
// DELETE TASK
// Hanya pemilik project yang boleh menghapus
// ========================================
export const deleteTask = async (id, userId) => {
   const query = `
    DELETE FROM tasks t
    USING projects p
    WHERE t.id = $1
      AND t.project_id = p.id
      AND p.user_id = $2
    RETURNING t.id
  `;

   const result = await pool.query(query, [
      id,
      userId,
   ]);

   return result.rows[0];
};