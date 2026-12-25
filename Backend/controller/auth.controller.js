const userModel=require("../models/user.model")


const {sendRegistrationEmail}=require("../src/services/email.service")

const blacklistTokenModel=require("../models/blacklist.model")


const jwt=require("jsonwebtoken")

/**
 * -Registration route
 
 * -Post route
 *
 */

async function userRegistration(req,res){
    const {email,name,password}=req.body;

    const isExist=await userModel.findOne({email:email})

    if(isExist){
        return res.status(422).json({
            message:"User with is email already exist!",
            status:"failed"
        })

    }
    const user=await userModel.create({
        email:email,
        name:name,
        password:password,
    })

    const token=jwt.sign(
        {userId:user._id},
        process.env.JWT_KEY,
        {expiresIn:"5d"}
    )

   res.cookie("token", token, {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    maxAge: 5 * 24 * 60 * 60 * 1000
});

    res.status(201).json({
        user:{
            _id:user._id,
            name:user.name,
            email:user.email
        },
        token
    })


    await sendRegistrationEmail(user.email,user.name)


}


/**
 * -Login Get router
 */

async function userLogin(req,res){
    console.log("request comming to login")
    const {password,email}=req.body
    


    const user=await userModel.findOne({email:email}).select("+password")

    

    

    if(!user){
        return res.status(404).json({
            message:"User not found with this email",
            status:"failed"

        })
    }

    const valid=await user.comparePassword(password)

    if(!valid){
        
        return res.status(404).json({
            message:"Password is wrong",
            status:"failed"
        })
    }
    console.log(user.password)

  



    const token=jwt.sign(
        {userId:user._id},
        process.env.JWT_KEY,
        {expiresIn:"5d"}
    )


   res.cookie("token", token, {
    httpOnly: true,
    secure: true,
    sameSite: "none",
    maxAge: 5 * 24 * 60 * 60 * 1000
});


     res.status(201).json({
        user:{
            _id:user._id,
            name:user.name,
            email:user.email
        },
        token
    })

}




async function userLogout(req,res){
    const token=req.cookies?.token || req.headers.authorization?.split(" ")[1]

    if(!token){
        return res.status(400).json({
            message:"You dont have token you are already logout"
        })
    }

    const blacklistToken=await blacklistTokenModel.create({
        token:token
    })
    res.clearCookie("token", {
    httpOnly: true,
    secure: true,
    sameSite: "none"
});

    return res.status(200).json({
        message:"Logout sucessfully"
    })

    
}


async function getUser(req,res){
    const user=req.user
    

    const userDetail=await userModel.findOne({_id:user._id})

    // console.log("userDetail-------->",userDetail)

    if(!userDetail){
        return res.status(400).json({
            message:"User with this information not found"
        })
    }

    return res.status(200).json({
        message:userDetail
    })
}
module.exports={userRegistration,userLogin,userLogout,getUser}