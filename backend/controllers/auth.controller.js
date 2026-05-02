import userModel from "../models/user.js";
import crypto from "crypto";
import jwt from "jsonwebtoken";
import config from "../config/config.js";
import sessionModel from "../models/session.js";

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

    const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex")

    const session = await sessionModel.create({
        userId: newUser._id,
        refreshToken: refreshTokenHash,
        ip: req.ip,
        userAgent: req.headers["user-agent"]
    })

    res.cookie("token", refreshToken, {
        httpOnly: true
    });

    return res.status(201).json({
        message: 'User created succesfully !',
        data: {username: username, token: accessToken, sessionId: session}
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

        const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex")

        const session = await sessionModel.create({
            userId: newUser._id,
            refreshToken: refreshTokenHash,
            ip: req.ip,
            userAgent: req.headers["user-agent"]
        })

        const accessToken = jwt.sign({id: userExist._id,session: session},config.JWT_SECRET_KEY,{expiresIn:'15m'});


        res.cookie("token",refreshToken, {
            httpOnly: true
        });
        return res.status(200).json({message:'User log In successfull ! ', data:{token: accessToken}});
    }else{
        return res.status(400).json({message:'Invalid Password ! '})
    }
}


export const refreshToken = async (req,res) =>
{
    const { token } = req.cookies;

    if(!token){
        return res.status(403).json({message:"refresh token not found ! "});
    }

    try{
        const decoded = jwt.verify(token,config.JWT_SECRET_KEY);

        const refreshTokenHash = crypto.createHash("sha256").update(token).digest("hex")

        const session = await sessionModel.findOne({
            refreshToken: refreshTokenHash,
            revoke: false
        })

        if(!session){
            return res.status(404).json({message:'session not found'})
        }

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

        const newRefreshTokenHash = crypto.createHash("sha256").update(newRefreshToken).digest("hex")

        session.refreshToken = newRefreshTokenHash

        session.save()

        res.cookie("token", newRefreshToken, {
            httpOnly: true
        })

        return res.status(200).json({message:"token refreshed !", data: {token: accessToken}});
    }catch(err){
        return res.status(401).json({message:"refresh token invalid or expired ! "});
    }
}


export const logout = async (req,res) =>
{
    const refreshToken = req.cookies.token;   

    if(!refreshToken){
        return res.status(400).json({message:'token not found'})
    }

    const refreshTokenHash = crypto.createHash("sha256").update(refreshToken).digest("hex")

    const session = await sessionModel.findOne({
        refreshToken: refreshTokenHash,
        revoked: false
    })

    if(!session){
        return res.status(400).json({message:'session not found'})
    }

    session.revoked = true

    await session.save()

    res.clearCookie("token")

    res.status(200).json({message: 'logout successfull'})
}

export const logoutAllDevices = async (req,res) =>
{
    const refreshToken = req.cookie.token

    if(!refreshToken){
        return res.status(400).json({message:"token not found"})
    }

    try{
        const decoded = jwt.verify(refreshToken, config.JWT_SECRET_KEY)

    }catch(err)
    {
        return res.status(400).json({message: " token expired or invalod "})
    }

    await sessionModel.updateMany({
            userId: decoded.id,
            revoked: false
        }, {
            revoked: true
        })
    
        res.clearCookie("token")
2
        res.status(200).json({
            message: "successfully logged out of all devices "
        })
} 