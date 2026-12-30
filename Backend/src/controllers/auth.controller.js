const userModel = require("../models/user.model")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const tokenBlacklistModel = require("../models/blacklist.model")

function tokenCookieOptions(req) {
    const localRequest = ["localhost", "127.0.0.1", "[::1]"].includes(req.hostname);
    return {
        httpOnly: true,
        secure: !localRequest,
        sameSite: localRequest || process.env.VERCEL ? "lax" : "none"
    };
}






/**
 * 
 * @name registerUserController
 * @description Register a new user,expects username,email and password in the request body
 * @access Public
 */

async function registerUserController(req,res){

    const {username,email,password}=req.body;
    if(!username || !email || !password){
        return res.status(400).json({
            message:"All fields are required"
        })

}
const isUserAlreadyRegistered=await userModel.findOne({
    $or:[{username},{email}]
})
/* isUserAlreadyRegistered.username==username*/
if(isUserAlreadyRegistered){
    return res.status(400).json({
        message:"User already registered with this username or email"
    })
}

   const hashedPassword=await bcrypt.hash(password,10)
   const user=await userModel.create({
    username,
    email,
    password:hashedPassword
})
   const token=jwt.sign({id:user._id,username:user.username, sessionVersion:user.sessionVersion

   },process.env.JWT_SECRET,
   {
expiresIn:"1d"
})
res.cookie("token", token, {
    ...tokenCookieOptions(req),
    maxAge: 24 * 60 * 60 * 1000 // 1 din, jwt expiresIn se match karke
})
res.status(201).json({
    message:"User loggedIn successfully",
    user:{
        id:user._id,
        username:user.username,
        email:user.email
    }
 })


}


/**
 * @name loginUserController
 * @description login a user with email and password
 * @access Public
 */


async function loginUserController(req,res){
    const {email,password}=req.body;

    const user=await userModel.findOne({email}) 
    if(!user?.password || typeof password !== "string"){
        return res.status(400).json({
            message:"Invalid email or password"
        })
    }
    const isPasswordValid=await bcrypt.compare(password,user.password)
    if(!isPasswordValid){
        return res.status(400).json({
            message:"Invalid email or password"
        })
    }   


    const token=jwt.sign({id:user._id,username:user.username,sessionVersion:user.sessionVersion},process.env.JWT_SECRET,{
        expiresIn:"1d"
    })
res.cookie("token", token, {
    ...tokenCookieOptions(req),
    maxAge: 24 * 60 * 60 * 1000
})
res.status(200).json({
    message:"User logged in successfully",
    user:{
        id:user._id,
        username:user.username,
        email:user.email
    }
})
}


/**
    * @name logoutUserController
    * @description logout a user and blacklist the token
    * @access Public
 */

async function logoutUserController(req,res){
    const token=req.cookies.token;
    if(token){
        await tokenBlacklistModel.create({token})
    }
    res.clearCookie("token", tokenCookieOptions(req));
    return res.status(200).json({ message: "User logged out successfully" });
}




/**
 * @name getMeController
 * @description get the current logged in user details, expects token in request
 * @access private
 * 
 */

async function getMeController(req,res){
    const userId=req.user.id;
    const user=await userModel.findById(req.user.id)
    res.status(200).json({
        message:"User details fetched successfully",
        user:{
            id:user._id,
            username:user.username,
            email:user.email
        }
    })


}




module.exports={
    tokenCookieOptions,
    registerUserController,
    loginUserController,
    logoutUserController,
    getMeController
}
