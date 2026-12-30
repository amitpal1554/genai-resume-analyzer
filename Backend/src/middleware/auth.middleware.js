const jwt= require('jsonwebtoken');
const tokenBlacklistModel=require("../models/blacklist.model")
const User = require("../models/user.model")





async function authUser(req,res,next){
    // const token=req.cookies.token;

const token =
    req.cookies.token ||
    req.headers.authorization?.split(" ")[1];


    if(!token){
        return res.status(401).json(
            {message:"Access denied. No token provided."}
        );
    }

    const isTokenBlacklisted= await tokenBlacklistModel.findOne({token});
    if(isTokenBlacklisted){
        return res.status(401).json(
            {message:"token is invalided"}
        );
    }   

    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
        return res.status(400).json({message:"Invalid token."});
    }
    const user = await User.findById(decoded.id, 'sessionVersion');
    if (!user || (decoded.sessionVersion ?? 0) !== user.sessionVersion) {
        return res.status(401).json({ message: "Please sign in again." });
    }
    req.user = decoded;
    next();
}

module.exports = { authUser };
