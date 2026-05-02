import { Router } from "express";
import * as authController from "../controllers/auth.controller.js"
import { authMiddleware } from "../middlewares/auth.middleware.js";

const authRouter = Router();


authRouter.post("/register", authController.register);

authRouter.get("/protected", authController.login);

authRouter.get("/refresh", authController.refreshToken);

authRouter.get("/logout", authController.logout);

export default authRouter;