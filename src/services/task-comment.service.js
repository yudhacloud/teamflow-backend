
import pool from "../config/database.js";

// Returns comments only when the caller can access the task.
export const findCommentsByTask = async (taskId, userId, role) => {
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
      AND (
        $3 = 'ADMIN'
        OR ($3 = 'PROJECT_OWNER' AND p.user_id = $2)
        OR (
          $3 = 'MEMBER'
          AND EXISTS (
            SELECT 1
            FROM task_assignees ta
            WHERE ta.task_id = t.id
              AND ta.user_id = $2
          )
        )
      )
    ORDER BY tc.created_at ASC
    `,
      [taskId, userId, role]
   );

   return result.rows;
};

// Membuat komentar menggunakan identitas user dari JWT.
export const createTaskComment = async ({
   taskId,
   userId,
   role,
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
      AND (
        $4 = 'ADMIN'
        OR ($4 = 'PROJECT_OWNER' AND p.user_id = $2)
        OR (
          $4 = 'MEMBER'
          AND EXISTS (
            SELECT 1
            FROM task_assignees ta
            WHERE ta.task_id = t.id
              AND ta.user_id = $2
          )
        )
      )
    RETURNING *
    `,
      [taskId, userId, comment, role]
   );

   return result.rows[0];
};

// Admins may delete any comment; other roles may delete only their own comments on accessible tasks.
export const deleteTaskComment = async (commentId, userId, role) => {
   const result = await pool.query(
      `
    DELETE FROM task_comments tc
    USING tasks t, projects p
    WHERE tc.id = $1
      AND tc.task_id = t.id
      AND t.project_id = p.id
      AND (
        $3 = 'ADMIN'
        OR ($3 = 'PROJECT_OWNER' AND p.user_id = $2)
        OR (
          $3 = 'MEMBER'
          AND EXISTS (
            SELECT 1
            FROM task_assignees ta
            WHERE ta.task_id = t.id
              AND ta.user_id = $2
          )
        )
      )
      AND ($3 = 'ADMIN' OR tc.user_id = $2)
    RETURNING tc.*
    `,
      [commentId, userId, role]
   );

   return result.rows[0];
};
