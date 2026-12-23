import pool from "../config/database.js";

// GET COMMENTS BY TASK
export const findCommentsByTask = async (taskId) => {
   const result = await pool.query(
      `
        SELECT
            tc.id,
            tc.task_id,
            tc.user_id,
            tc.comment,
            tc.created_at,
            u.name AS user_name
        FROM task_comments tc
        INNER JOIN users u ON tc.user_id = u.id
        WHERE tc.task_id = $1
        ORDER BY tc.created_at ASC
        `,
      [taskId]
   );

   return result.rows;
};

// CREATE COMMENT
export const createComment = async (data) => {
   const { task_id, user_id, comment } = data;

   const result = await pool.query(
      `
        INSERT INTO task_comments (task_id, user_id, comment)
        VALUES ($1, $2, $3)
        RETURNING *
        `,
      [task_id, user_id, comment]
   );

   return result.rows[0];
};

// DELETE COMMENT
export const deleteComment = async (id) => {
   const result = await pool.query(
      `
        DELETE FROM task_comments
        WHERE id = $1
        RETURNING *
        `,
      [id]
   );

   return result.rows[0] || null;
};