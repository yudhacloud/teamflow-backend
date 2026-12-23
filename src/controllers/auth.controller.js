import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import {
   findUserByEmail,
   createUser,
} from "../services/auth.service.js";

export const register = async (req, res) => {
   try {
      const { name, email, password } = req.body;

      // Validasi input
      if (!name || !email || !password) {
         return res.status(400).json({
            message: "Name, email, dan password wajib diisi.",
         });
      }

      if (password.length < 8) {
         return res.status(400).json({
            message: "Password minimal 8 karakter.",
         });
      }

      const normalizedEmail = email.trim().toLowerCase();

      // Periksa apakah email sudah digunakan
      const existingUser = await findUserByEmail(normalizedEmail);

      if (existingUser) {
         return res.status(409).json({
            message: "Email sudah terdaftar.",
         });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 12);

      // Simpan user ke database
      const user = await createUser({
         name: name.trim(),
         email: normalizedEmail,
         password: hashedPassword,
      });

      return res.status(201).json({
         message: "Registrasi berhasil.",
         data: user,
      });
   } catch (error) {
      console.error("Register error:", error);

      return res.status(500).json({
         message: "Terjadi kesalahan pada server.",
      });
   }
};

export const login = async (req, res) => {
   try {
      const { email, password } = req.body;

      if (!email || !password) {
         return res.status(400).json({
            message: "Email dan password wajib diisi.",
         });
      }

      const normalizedEmail = email.trim().toLowerCase();

      // Cari user berdasarkan email
      const user = await findUserByEmail(normalizedEmail);

      if (!user) {
         return res.status(401).json({
            message: "Email atau password salah.",
         });
      }

      // Bandingkan password dengan hash di database
      const isPasswordValid = await bcrypt.compare(
         password,
         user.password
      );

      if (!isPasswordValid) {
         return res.status(401).json({
            message: "Email atau password salah.",
         });
      }

      if (!process.env.JWT_SECRET) {
         throw new Error("JWT_SECRET belum dikonfigurasi.");
      }

      // Buat JWT
      const token = jwt.sign(
         {
            sub: String(user.id),
            role: user.role,
         },
         process.env.JWT_SECRET,
         {
            expiresIn: process.env.JWT_EXPIRES_IN || "1d",
         }
      );

      return res.status(200).json({
         message: "Login berhasil.",
         token,
         user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
         },
      });
   } catch (error) {
      console.error("Login error:", error);

      return res.status(500).json({
         message: "Terjadi kesalahan pada server.",
      });
   }
};