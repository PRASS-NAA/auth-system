import userModel from "../models/user.js";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import config from "../config/config.js";

export const register = async (req,res) => 
{
    const {username, email, password } = req.body;

    const isUserExist = await userModel.findOne({ 
        $or: [
            { userName: username},
            { email: email}
        ]
    });

    if (isUserExist) {
        return res.status(409).json({message: "Username or email exists ! Try Login "})
    }

    let newUser;
    try{
        newUser = await userModel.create({
        userName: username,
        email: email,
        password: crypto.createHash("sha256").update(password).digest("hex")
    })
    }catch(err)
    {
        /*
        this is how eeror obj would be
        err = {
        name: "ValidationError",
         errors: {
         name: {
        message: "Path `name` is required."
        },
        age: {
        message: "Path `age` (-5) is less than minimum allowed value (0)."
            }
        }
        }
        */
       
        return res.status(400).json({message:'invalid input values', data: Object.values(err.errors).map(e => e.message)});
    }

    const accessToken = jwt.sign({id: newUser._id},config.JWT_SECRET_KEY, {expiresIn: '15m'})

    const refreshToken = jwt.sign({id: newUser._id}, config.JWT_SECRET_KEY, { expiresIn: '7d'})

    res.cookie("token", refreshToken, {
        httpOnly: true
    });

    return res.status(201).json({
        message: 'User created succesfully !',
        data: {username: username, token: accessToken},
    })
}


export const login = async(req,res) =>
{
    const { username, email, password } = req.body;

    const userExist = await userModel.findOne({
        $or: [
            {userName: username},
            {email: email}
        ]
    });

    if(!userExist)
    {
        return res.status(404).json({message:'User not Found ! '});
    }

    if(userExist.password == crypto.createHash("sha256").update(password).digest("hex"))
    {
        const refreshToken = jwt.sign({id: userExist._id},config.JWT_SECRET_KEY,{expiresIn:'7d'});

        const accessToken = jwt.sign({id: userExist._id},config.JWT_SECRET_KEY,{expiresIn:'15m'});

        res.cookie("token",refreshToken, {
            httpOnly: true
        });
        return res.status(200).json({message:'User log In successfull ! ', data:{token: accessToken}});
    }else{
        return res.status(400).json({message:'Invalid Password ! '})
    }
}


export const refreshToken = (req,res) =>
{
    const { token } = req.cookies;

    if(!token){
        return res.status(403).json({message:"refresh token not found ! "});
    }

    try{
        const decoded = jwt.verify(token,config.JWT_SECRET_KEY);

        const accessToken = jwt.sign(
            {
                id: decoded.id
            },
            config.JWT_SECRET_KEY,
            {
                expiresIn: '15m'
            }
        )

        const newRefreshToken = jwt.sign({id: decoded.id}, config.JWT_SECRET_KEY, { expiresIn: '7d'});

        res.cookie("token", newRefreshToken, {
            httpOnly: true
        })

        return res.status(200).json({message:"token refreshed !", data: {token: accessToken}});
    }catch(err){
        return res.status(401).json({message:"refresh token invalid or expired ! "});
    }
}