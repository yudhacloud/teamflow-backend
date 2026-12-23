import pool from "../config/database.js";

// GET ALL CATEGORIES
export const findAllCategories = async () => {
   const result = await pool.query(`
        SELECT id, name
        FROM categories
        ORDER BY id ASC
    `);

   return result.rows;
};

// GET CATEGORY BY ID
export const findCategoryById = async (id) => {
   const result = await pool.query(
      `
        SELECT id, name
        FROM categories
        WHERE id = $1
        `,
      [id]
   );

   return result.rows[0] || null;
};

// CREATE CATEGORY
export const createCategory = async (name) => {
   const result = await pool.query(
      `
        INSERT INTO categories (name)
        VALUES ($1)
        RETURNING id, name
        `,
      [name]
   );

   return result.rows[0];
};

// UPDATE CATEGORY
export const updateCategory = async (id, name) => {
   const result = await pool.query(
      `
        UPDATE categories
        SET name = $1
        WHERE id = $2
        RETURNING id, name
        `,
      [name, id]
   );

   return result.rows[0] || null;
};

// DELETE CATEGORY
export const deleteCategory = async (id) => {
   const result = await pool.query(
      `
        DELETE FROM categories
        WHERE id = $1
        RETURNING id, name
        `,
      [id]
   );

   return result.rows[0] || null;
};