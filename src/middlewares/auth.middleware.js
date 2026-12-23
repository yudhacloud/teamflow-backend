import jwt from "jsonwebtoken";
import pool from "../config/database.js";

export const authenticate = async (req, res, next) => {
   try {
      const authHeader = req.headers.authorization;

      // Periksa apakah Authorization header tersedia
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
         return res.status(401).json({
            message: "Access denied. Token tidak ditemukan.",
         });
      }

      // Ambil token dari Bearer Token
      const token = authHeader.split(" ")[1];

      if (!token) {
         return res.status(401).json({
            message: "Access denied. Token tidak ditemukan.",
         });
      }

      // Validasi token
      const decoded = jwt.verify(
         token,
         process.env.JWT_SECRET
      );

      if (
         !decoded ||
         typeof decoded !== "object" ||
         !/^[1-9]\d*$/.test(String(decoded.sub))
      ) {
         return res.status(401).json({
            message: "Token tidak valid atau sudah kedaluwarsa.",
         });
      }

      const result = await pool.query(
         "SELECT id, role FROM users WHERE id = $1",
         [decoded.sub]
      );
      const user = result.rows[0];

      if (!user) {
         return res.status(401).json({
            message: "User tidak ditemukan.",
         });
      }

      req.user = {
         id: user.id,
         role: user.role,
      };

      next();
   } catch (error) {
      if (
         error.name === "TokenExpiredError" ||
         error.name === "JsonWebTokenError"
      ) {
         return res.status(401).json({
            message: "Token tidak valid atau sudah kedaluwarsa.",
         });
      }

      console.error("Authentication error:", error);

      return res.status(500).json({
         message: "Terjadi kesalahan pada server.",
      });
   }
};