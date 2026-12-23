
import express from "express";

import {
   register,
   login,
} from "../controllers/auth.controller.js";

import validate from "../middlewares/validate.middleware.js";

import {
   registerValidator,
   loginValidator,
} from "../validators/auth.validator.js";
import { authLimiter } from "../middlewares/rate-limit.middleware.js";

const router = express.Router();

router.post(
   "/register",
   authLimiter,
   registerValidator,
   validate,
   register
);

router.post(
   "/login",
   authLimiter,
   loginValidator,
   validate,
   login
);

export default router;
