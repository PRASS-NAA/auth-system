import mongoose from "mongoose";

import Schema from "mongoose";


const sessionSchema = new Schema({

    userId : {
        type: [Number, 'userId must be an integer'],
        ref: "users",
        required: [true, 'userId is mandatory']
    },

    refreshToken : {
        type: String,
        required: [true, 'refreshToken is mandatory']
    },

    ip : {
        type: String,
        required: [true, 'IP address is must']
    },

    userAgent: {
        type: String,
        required: [true, 'userAgent is must']
    },

    revoked: {
        type: Boolean,
        default: false
    }
}, { timestamps: true});


const sessionModel = mongoose.model("session",sessionSchema);

export default sessionModel;