const mongoose=require("mongoose");


const userSchema=new mongoose.Schema({
    username:{
        type:String,
        unique:[true,"username already taken"],
        required:true
    },
    email:{
        type:String,
        unique:[true,"Account already exists with this email address"],
        required:true,
    },
    oauthId: { type: String, unique: true, sparse: true },
    password:{
        type:String,
        required: function () { return !this.oauthId },

    }
});

const userModel=mongoose.model("users", userSchema)
module.exports=userModel;
