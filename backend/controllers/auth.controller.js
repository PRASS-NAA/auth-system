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

    const token = jwt.sign({id: newUser._id},config.JWT_SECRET_KEY, {expiresIn: '1h'})

    res.cookie("token", token, {
        httpOnly: true
    });
    return res.status(201).json({
        message: 'User created succesfully !',
        data: {username: username},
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
        const token = jwt.sign({id: userExist._id},config.JWT_SECRET_KEY,{expiresIn:'1h'});

        res.cookie("token",token, {
            httpOnly: true
        });
        return res.status(200).json({message:'User log In successfull ! '})
    }else{
        return res.status(400).json({message:'Invalid Password ! '})
    }
}
