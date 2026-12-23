import pool from "../config/database.js";

// ========================================
// GET ALL TASKS
// Admin sees all tasks, owners see project tasks, members see assigned tasks.
// ========================================
export const findAllTasks = async (userId, role) => {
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
    WHERE
      $2 = 'ADMIN'
      OR ($2 = 'PROJECT_OWNER' AND p.user_id = $1)
      OR (
        $2 = 'MEMBER'
        AND EXISTS (
          SELECT 1
          FROM task_assignees ta
          WHERE ta.task_id = t.id
            AND ta.user_id = $1
        )
      )
    ORDER BY t.created_at DESC
  `;

   const result = await pool.query(query, [userId, role]);

   return result.rows;
};

// ========================================
// GET TASK BY ID
// Memeriksa akses task berdasarkan role.
// ========================================
export const findTaskById = async (id, userId, role) => {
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
  `;

   const result = await pool.query(query, [
      id,
      userId,
      role,
   ]);

   return result.rows[0];
};

// ========================================
// CREATE TASK
// Project owners may create tasks in their projects; admins may create tasks anywhere.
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
   role,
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
      AND ($9 = 'ADMIN' OR p.user_id = $2)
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
      role,
   ]);

   return result.rows[0];
};

// ========================================
// UPDATE TASK
// Project owners may move tasks between their projects; admins may move any task.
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
   role,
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
      AND ($10 = 'ADMIN' OR old_project.user_id = $2)
      AND target_project.id = $3
      AND ($10 = 'ADMIN' OR target_project.user_id = $2)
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
      role,
   ]);

   return result.rows[0];
};

// ========================================
// UPDATE TASK STATUS
// ========================================
export const updateTaskStatus = async ({
   id,
   userId,
   role,
   status,
}) => {
   const result = await pool.query(
      `
    UPDATE tasks t
    SET status = $4
    FROM projects p
    WHERE t.id = $1
      AND p.id = t.project_id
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
    `,
      [id, userId, role, status]
   );

   return result.rows[0];
};

// Admins may delete any task; project owners may delete tasks in their projects.
export const deleteTask = async (id, userId, role) => {
   const query = `
    DELETE FROM tasks t
    USING projects p
    WHERE t.id = $1
      AND t.project_id = p.id
      AND ($3 = 'ADMIN' OR p.user_id = $2)
    RETURNING t.id
  `;

   const result = await pool.query(query, [
      id,
      userId,
      role,
   ]);

   return result.rows[0];
};