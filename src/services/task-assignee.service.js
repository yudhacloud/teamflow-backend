
import pool from "../config/database.js";

// Memastikan user yang akan ditugaskan tersedia.
export const isUserExists = async (userId) => {
   const result = await pool.query(
      `
    SELECT id
    FROM users
    WHERE id = $1
      AND role = 'MEMBER'
    `,
      [userId]
   );

   return result.rows.length > 0;
};

// Mengambil seluruh anggota yang ditugaskan pada task.
export const findAssigneesByTask = async (taskId, userId, role) => {
   const result = await pool.query(
      `
    SELECT
      ta.task_id,
      ta.user_id,
      ta.assigned_at,
      u.name AS user_name,
      u.email AS user_email
    FROM task_assignees ta
    JOIN users u ON u.id = ta.user_id
    JOIN tasks t ON t.id = ta.task_id
    JOIN projects p ON p.id = t.project_id
    WHERE ta.task_id = $1
      AND (
        $3 = 'ADMIN'
        OR ($3 = 'PROJECT_OWNER' AND p.user_id = $2)
        OR (
          $3 = 'MEMBER'
          AND EXISTS (
            SELECT 1
            FROM task_assignees own_assignment
            WHERE own_assignment.task_id = t.id
              AND own_assignment.user_id = $2
          )
        )
      )
    ORDER BY ta.assigned_at ASC
    `,
      [taskId, userId, role]
   );

   return result.rows;
};

// Menambahkan anggota ke task.
export const assignUserToTask = async ({
   taskId,
   ownerId,
   ownerRole,
   assigneeId,
}) => {
   const result = await pool.query(
      `
    INSERT INTO task_assignees (
      task_id,
      user_id
    )
    SELECT
      t.id,
      u.id
    FROM tasks t
    JOIN projects p ON p.id = t.project_id
    CROSS JOIN users u
    WHERE t.id = $1
      AND ($4 = 'ADMIN' OR p.user_id = $2)
      AND u.id = $3
      AND u.role = 'MEMBER'
    ON CONFLICT (task_id, user_id) DO NOTHING
    RETURNING *
    `,
      [taskId, ownerId, assigneeId, ownerRole]
   );

   return result.rows[0];
};

// Menghapus anggota dari task.
export const removeUserFromTask = async ({
   taskId,
   ownerId,
   ownerRole,
   assigneeId,
}) => {
   const result = await pool.query(
      `
    DELETE FROM task_assignees ta
    USING tasks t, projects p
    WHERE ta.task_id = $1
      AND ta.user_id = $3
      AND ta.task_id = t.id
      AND t.project_id = p.id
      AND ($4 = 'ADMIN' OR p.user_id = $2)
    RETURNING ta.*
    `,
      [taskId, ownerId, assigneeId, ownerRole]
   );

   return result.rows[0];
};
