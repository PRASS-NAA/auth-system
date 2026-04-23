import { Router } from "express";
import * as authController from "../controllers/auth.controller.js"
import { authMiddleware } from "../middlewares/auth.middleware.js";

const authRouter = Router();


authRouter.post("/register", authController.register);

authController/get("/protected", authMiddleware, authController.login);

export default authRouter;