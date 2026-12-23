
import pool from "../config/database.js";

// Memastikan task dimiliki oleh user yang sedang login.
export const isTaskOwnedByUser = async (taskId, userId) => {
   const result = await pool.query(
      `
    SELECT t.id
    FROM tasks t
    JOIN projects p ON p.id = t.project_id
    WHERE t.id = $1
      AND p.user_id = $2
    `,
      [taskId, userId]
   );

   return result.rows.length > 0;
};

// Mengambil seluruh komentar dari task milik user.
export const findCommentsByTask = async (taskId, userId) => {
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
    JOIN users u ON u.id = tc.user_id
    JOIN tasks t ON t.id = tc.task_id
    JOIN projects p ON p.id = t.project_id
    WHERE tc.task_id = $1
      AND p.user_id = $2
    ORDER BY tc.created_at ASC
    `,
      [taskId, userId]
   );

   return result.rows;
};

// Membuat komentar menggunakan identitas user dari JWT.
export const createTaskComment = async ({
   taskId,
   userId,
   comment,
}) => {
   const result = await pool.query(
      `
    INSERT INTO task_comments (
      task_id,
      user_id,
      comment
    )
    SELECT
      t.id,
      $2,
      $3
    FROM tasks t
    JOIN projects p ON p.id = t.project_id
    WHERE t.id = $1
      AND p.user_id = $2
    RETURNING *
    `,
      [taskId, userId, comment]
   );

   return result.rows[0];
};

// Menghapus komentar hanya jika:
// 1. Komentar dibuat oleh user yang sedang login.
// 2. Task terkait dimiliki oleh user tersebut.
export const deleteTaskComment = async (commentId, userId) => {
   const result = await pool.query(
      `
    DELETE FROM task_comments tc
    USING tasks t, projects p
    WHERE tc.id = $1
      AND tc.user_id = $2
      AND tc.task_id = t.id
      AND t.project_id = p.id
      AND p.user_id = $2
    RETURNING tc.*
    `,
      [commentId, userId]
   );

   return result.rows[0];
};
