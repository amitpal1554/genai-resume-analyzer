const jwt= require('jsonwebtoken');
const tokenBlacklistModel=require("../models/blacklist.model")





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

    try{
        const decoded=jwt.verify(token,process.env.JWT_SECRET);
        req.user=decoded;
        next();
    }catch(err){
        res.status(400).json({message:"Invalid token."});
    }
}

module.exports = { authUser };
