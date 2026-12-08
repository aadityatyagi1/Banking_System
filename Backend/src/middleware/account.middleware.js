const userModel=require("../../models/user.model")
const accountModel=require("../../models/account.model")

const blacklistTokenModel=require("../../models/blacklist.model")


const jwt=require("jsonwebtoken")



async function verifyUser(req,res,next){
    console.log("request comming to middleware")
    const token=req.cookies?.token|| req.headers.authorization?.split(" ")[1]

    if(!token){
        return res.status(400).json({
            message:"For creating account token is required and for token you should Login or Register ",
            status:"failed"
        })
    }

    const tokenData=await blacklistTokenModel.findOne({token:token})

    if(tokenData){
        return res.status(400).json({
            message:"This token is not valid please create another token for login or regisatration"
        })
    }
    
    try{

        const userVerify= await jwt.verify(token,process.env.JWT_KEY)
        console.log("userVerify -----",userVerify)

        const user=await userModel.findById(userVerify.userId)
        console.log("verify user")
        console.log(user)

        req.user=user

        next()
            

    }catch(err){
        console.log(err)
        return res.status(400).json({
            message:"Invalid token",
            status:"failed"
        })
    }
    

}


async function verifySystemAccount(req,res,next){
    console.log("request is comming in middleware verify system account")
    const token=req.cookies?.token|| req.headers.authorization?.split(" ")[1]

    if(!token){
        return res.status(400).json({
            message:"For assesing the account you neeed to login or register",
            status:"failed"
        })
    }

     const tokenData=await blacklistTokenModel.findOne({token:token})

    if(tokenData){
        return res.status(400).json({
            message:"This token is not valid please create another token for login or regisatration"
        })
    }

    
    try{
        const systemVerify= jwt.verify(token,process.env.JWT_KEY)
        
        
       
        const systemAccount=await accountModel.findOne({user:systemVerify.userId}).select('+systemAccount')
       
        
        if(!systemAccount){
            return res.status(400).json({
                message:"System account not found"
            })
        }
       
        if(!systemAccount.systemAccount){
            return res.status(403).json({
                message:"You are a normal user not a syatem user!"
            })
        }
        req.user=systemAccount
        console.log(req.user)
       next()

    }catch(err){
        console.log(err)
        return res.status(400).json({
            message:"Invalid token",
            status:"failed"
        })

    }
    


}


module.exports={verifyUser,verifySystemAccount}