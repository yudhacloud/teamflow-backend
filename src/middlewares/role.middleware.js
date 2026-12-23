export const authorizeRoles = (...allowedRoles) => {
   return (req, res, next) => {
      // Pastikan user sudah terautentikasi
      if (!req.user) {
         return res.status(401).json({
            message: "Authentication required.",
         });
      }

      // Periksa apakah role user diizinkan
      if (!allowedRoles.includes(req.user.role)) {
         return res.status(403).json({
            message: "Forbidden. Kamu tidak memiliki izin.",
         });
      }

      next();
   };
};