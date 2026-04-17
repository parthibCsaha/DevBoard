import express      from "express";
import { register, login, refreshAccessToken, logout } from "../controllers/auth.controller.js";
import validate     from "../middleware/validate.middleware.js";
import { registerSchema, loginSchema } from "../validators/auth.validator.js";
import { protect }  from "../middleware/auth.middleware.js";
import { authLimiter } from "../middleware/rateLimiter.js";


const router = express.Router();

router.post("/register", authLimiter, validate(registerSchema), register);
router.post("/login",    authLimiter, validate(loginSchema),    login);
router.post("/refresh",  refreshAccessToken);
router.post("/logout",   protect, logout); // protect = auth guard

export default router;