import pool from "../config/database.js";

// GET ALL TASKS
export const findAllTasks = async () => {
   const result = await pool.query(`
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
        INNER JOIN projects p ON t.project_id = p.id
        LEFT JOIN categories c ON t.category_id = c.id
        ORDER BY t.id ASC
    `);

   return result.rows;
};

// GET TASK BY ID
export const findTaskById = async (id) => {
   const result = await pool.query(
      `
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
        INNER JOIN projects p ON t.project_id = p.id
        LEFT JOIN categories c ON t.category_id = c.id
        WHERE t.id = $1
        `,
      [id]
   );

   return result.rows[0] || null;
};

// CREATE TASK
export const createTask = async (data) => {
   const {
      project_id,
      category_id,
      title,
      description,
      status,
      priority,
      due_date,
   } = data;

   const result = await pool.query(
      `
        INSERT INTO tasks (
            project_id,
            category_id,
            title,
            description,
            status,
            priority,
            due_date
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
        `,
      [
         project_id,
         category_id,
         title,
         description,
         status,
         priority,
         due_date,
      ]
   );

   return result.rows[0];
};

// UPDATE TASK
export const updateTask = async (id, data) => {
   const {
      project_id,
      category_id,
      title,
      description,
      status,
      priority,
      due_date,
   } = data;

   const result = await pool.query(
      `
        UPDATE tasks
        SET
            project_id = $1,
            category_id = $2,
            title = $3,
            description = $4,
            status = $5,
            priority = $6,
            due_date = $7
        WHERE id = $8
        RETURNING *
        `,
      [
         project_id,
         category_id,
         title,
         description,
         status,
         priority,
         due_date,
         id,
      ]
   );

   return result.rows[0] || null;
};

// DELETE TASK
export const deleteTask = async (id) => {
   const result = await pool.query(
      `
        DELETE FROM tasks
        WHERE id = $1
        RETURNING id, title
        `,
      [id]
   );

   return result.rows[0] || null;
};