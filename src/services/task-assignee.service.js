import pool from "../config/database.js";

// GET ASSIGNEES BY TASK
export const findAssigneesByTask = async (taskId) => {
   const result = await pool.query(
      `
        SELECT
            u.id,
            u.name,
            u.email,
            ta.assigned_at
        FROM task_assignees ta
        INNER JOIN users u ON ta.user_id = u.id
        WHERE ta.task_id = $1
        ORDER BY ta.assigned_at ASC
        `,
      [taskId]
   );

   return result.rows;
};

// ASSIGN USER TO TASK
export const assignUserToTask = async (taskId, userId) => {
   const result = await pool.query(
      `
        INSERT INTO task_assignees (task_id, user_id)
        VALUES ($1, $2)
        RETURNING task_id, user_id, assigned_at
        `,
      [taskId, userId]
   );

   return result.rows[0];
};

// REMOVE USER FROM TASK
export const removeUserFromTask = async (taskId, userId) => {
   const result = await pool.query(
      `
        DELETE FROM task_assignees
        WHERE task_id = $1 AND user_id = $2
        RETURNING task_id, user_id
        `,
      [taskId, userId]
   );

   return result.rows[0] || null;
};