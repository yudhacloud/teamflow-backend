import jwt from "jsonwebtoken";

export const authenticate = (req, res, next) => {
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

      // Simpan identitas user ke request
      req.user = {
         id: decoded.sub,
         role: decoded.role,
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