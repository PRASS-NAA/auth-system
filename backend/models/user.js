import mongoose from "mongoose";

import { Schema } from "mongoose";


const userSchema = new Schema({
    userName: {
        type: String,
        minLength: [6, 'Username must be atleat 6 characters long'],
        maxLength: [25, 'Username must not exceed 25 characters'],
        unique: true,
        required: [true, 'Username is required ! ']
    },

    email: {
        type: String,
        match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
        required: [true, 'email is required ! ']
    },

    password: {
        type: String,
        minLength: [6, 'Password must be atleat 6 characters long'],
        required: [true, 'password is required ! ']
    }
})

const userModel = mongoose.model("User", userSchema);


export default userModel;