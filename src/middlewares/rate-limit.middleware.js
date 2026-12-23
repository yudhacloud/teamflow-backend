import { rateLimit } from "express-rate-limit";

const windowMs = 15 * 60 * 1000;

export const generalLimiter = rateLimit({
   windowMs,
   limit: 100,
   standardHeaders: true,
   legacyHeaders: false,
   message: {
      status: "fail",
      message: "Terlalu banyak permintaan. Coba lagi dalam 15 menit.",
   },
});

export const authLimiter = rateLimit({
   windowMs,
   limit: 10,
   standardHeaders: true,
   legacyHeaders: false,
   message: {
      status: "fail",
      message:
         "Terlalu banyak percobaan autentikasi. Coba lagi dalam 15 menit.",
   },
});
