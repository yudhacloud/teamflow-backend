import pool from "../config/database.js";

export const isTaskAccessibleByUser = async (taskId, userId, role) => {
   const result = await pool.query(
      `
    SELECT t.id
    FROM tasks t
    JOIN projects p ON p.id = t.project_id
    WHERE t.id = $1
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
    `,
      [taskId, userId, role]
   );

   return result.rows.length > 0;
};
