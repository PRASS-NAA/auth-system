import jwt from "jsonwebtoken";
import config from "../config/config.js";
import userModel from "../models/user.js";


export const authMiddleware = async (req,res,next) =>
{
    const token = req.headers.authorization?.split(" ")[1];

    if(!token)
    {
        return res.status(403).json({message:'No token !'});
    }

    try{
        const decoded = jwt.verify(token,config.JWT_SECRET_KEY);

        const user = await userModel.findById(decoded.id);

        if(!user)
        {
            return res.status(404).json({message:'User Not Found'});
        }

        req.user = user;
        next();
    }catch(err)
    {
        return res.status(403).json({message:'Invalid or expired Token'});
    }
}