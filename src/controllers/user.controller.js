import * as userService from "../services/user.service.js";

const allowedRoles = ["ADMIN", "PROJECT_OWNER", "MEMBER"];

const normalizeProfile = (name, email) => {
   if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      !name.trim() ||
      !email.trim()
   ) {
      return null;
   }

   return {
      name: name.trim(),
      email: email.trim().toLowerCase(),
   };
};

// GET ALL USERS
export const getUsers = async (req, res) => {
   try {
      const users = await userService.findAllUsers();

      res.status(200).json({
         success: true,
         message: "Users retrieved successfully",
         data: users,
      });
   } catch (error) {
      console.error("Get users error:", error);

      res.status(500).json({
         success: false,
         message: "Internal server error",
      });
   }
};

// GET CURRENT USER PROFILE
export const getProfile = async (req, res) => {
   try {
      const user = await userService.findUserById(req.user.id);

      if (!user) {
         return res.status(404).json({
            success: false,
            message: "User not found",
         });
      }

      return res.status(200).json({
         success: true,
         message: "Profile retrieved successfully",
         data: user,
      });
   } catch (error) {
      console.error("Get profile error:", error);

      return res.status(500).json({
         success: false,
         message: "Internal server error",
      });
   }
};

// UPDATE CURRENT USER PROFILE
export const updateProfile = async (req, res) => {
   try {
      const profile = normalizeProfile(req.body.name, req.body.email);

      if (!profile) {
         return res.status(400).json({
            success: false,
            message: "Valid name and email are required",
         });
      }

      const user = await userService.updateUser(req.user.id, profile);

      if (!user) {
         return res.status(404).json({
            success: false,
            message: "User not found",
         });
      }

      return res.status(200).json({
         success: true,
         message: "Profile updated successfully",
         data: user,
      });
   } catch (error) {
      console.error("Update profile error:", error);

      if (error.code === "23505") {
         return res.status(409).json({
            success: false,
            message: "Email already registered",
         });
      }

      return res.status(500).json({
         success: false,
         message: "Internal server error",
      });
   }
};

// GET USER BY ID
export const getUserById = async (req, res) => {
   try {
      const { id } = req.params;

      if (!/^[1-9]\d*$/.test(id)) {
         return res.status(400).json({
            success: false,
            message: "Invalid user ID",
         });
      }

      const user = await userService.findUserById(id);

      if (!user) {
         return res.status(404).json({
            success: false,
            message: "User not found",
         });
      }

      res.status(200).json({
         success: true,
         message: "User retrieved successfully",
         data: user,
      });
   } catch (error) {
      console.error("Get user error:", error);

      res.status(500).json({
         success: false,
         message: "Internal server error",
      });
   }
};

// CREATE USER
export const createUser = async (req, res) => {
   try {
      const {
         name,
         email,
         password,
         role = "MEMBER",
      } = req.body;

      if (!name || !email || !password) {
         return res.status(400).json({
            success: false,
            message: "Name, email, and password are required",
         });
      }

      if (typeof name !== "string" ||
         typeof email !== "string" ||
         typeof password !== "string") {
         return res.status(400).json({
            success: false,
            message: "Invalid input format",
         });
      }

      if (password.length < 8) {
         return res.status(400).json({
            success: false,
            message: "Password must be at least 8 characters",
         });
      }

      if (!allowedRoles.includes(role)) {
         return res.status(400).json({
            success: false,
            message: "Invalid user role",
         });
      }

      const user = await userService.createUser({
         name: name.trim(),
         email: email.trim().toLowerCase(),
         password,
         role,
      });

      res.status(201).json({
         success: true,
         message: "User created successfully",
         data: user,
      });
   } catch (error) {
      console.error("Create user error:", error);

      if (error.code === "23505") {
         return res.status(409).json({
            success: false,
            message: "Email already registered",
         });
      }

      res.status(500).json({
         success: false,
         message: "Internal server error",
      });
   }
};

// UPDATE USER
export const updateUser = async (req, res) => {
   try {
      const { id } = req.params;
      const { name, email } = req.body;

      if (!/^[1-9]\d*$/.test(id)) {
         return res.status(400).json({
            success: false,
            message: "Invalid user ID",
         });
      }

      const profile = normalizeProfile(name, email);

      if (!profile) {
         return res.status(400).json({
            success: false,
            message: "Valid name and email are required",
         });
      }

      const user = await userService.updateUser(id, {
         ...profile,
      });

      if (!user) {
         return res.status(404).json({
            success: false,
            message: "User not found",
         });
      }

      res.status(200).json({
         success: true,
         message: "User updated successfully",
         data: user,
      });
   } catch (error) {
      console.error("Update user error:", error);

      if (error.code === "23505") {
         return res.status(409).json({
            success: false,
            message: "Email already registered",
         });
      }

      res.status(500).json({
         success: false,
         message: "Internal server error",
      });
   }
};

// UPDATE USER ROLE
export const updateUserRole = async (req, res) => {
   try {
      const { id } = req.params;
      const { role } = req.body;

      if (!/^[1-9]\d*$/.test(id)) {
         return res.status(400).json({
            success: false,
            message: "Invalid user ID",
         });
      }

      if (!allowedRoles.includes(role)) {
         return res.status(400).json({
            success: false,
            message: "Invalid user role",
         });
      }

      const user = await userService.updateUserRole(id, role);

      if (!user) {
         return res.status(404).json({
            success: false,
            message: "User not found",
         });
      }

      return res.status(200).json({
         success: true,
         message: "User role updated successfully",
         data: user,
      });
   } catch (error) {
      console.error("Update user role error:", error);

      return res.status(500).json({
         success: false,
         message: "Internal server error",
      });
   }
};

// DELETE USER
export const deleteUser = async (req, res) => {
   try {
      const { id } = req.params;

      if (!/^[1-9]\d*$/.test(id)) {
         return res.status(400).json({
            success: false,
            message: "Invalid user ID",
         });
      }

      const user = await userService.deleteUser(id);

      if (!user) {
         return res.status(404).json({
            success: false,
            message: "User not found",
         });
      }

      res.status(200).json({
         success: true,
         message: "User deleted successfully",
         data: user,
      });
   } catch (error) {
      console.error("Delete user error:", error);

      res.status(500).json({
         success: false,
         message: "Internal server error",
      });
   }
};