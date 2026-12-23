
const errorHandler = (err, req, res, next) => {
   let statusCode = err.statusCode || 500;
   let message = err.message || "Terjadi kesalahan pada server.";

   if (err.type === "entity.too.large") {
      statusCode = 413;
      message = "Ukuran request body melebihi batas maksimum 100 KB.";
   }

   // Error dari PostgreSQL: unique violation.
   else if (err.code === "23505") {
      statusCode = 409;
      message = "Data sudah tersedia.";
   }

   // Error dari PostgreSQL: foreign key violation.
   else if (err.code === "23503") {
      statusCode = 400;
      message = "Referensi data tidak valid.";
   }

   // Error dari PostgreSQL: check constraint violation.
   else if (err.code === "23514") {
      statusCode = 400;
      message = "Data tidak memenuhi aturan yang ditentukan.";
   }

   // Error dari PostgreSQL: not-null violation.
   else if (err.code === "23502") {
      statusCode = 400;
      message = "Field wajib belum diisi.";
   }

   console.error("API Error:", {
      message: err.message,
      code: err.code,
      path: req.originalUrl,
      method: req.method,
   });

   return res.status(statusCode).json({
      status: statusCode >= 500 ? "error" : "fail",
      message:
         statusCode >= 500
            ? "Terjadi kesalahan pada server."
            : message,
   });
};

export default errorHandler;
