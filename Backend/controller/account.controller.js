const accountModel=require("../models/account.model")


async function creatingAccount(req,res){
    const user=req.user
    console.log(user)

    const account=await accountModel.create({
        user:user._id
    })


    return res.status(200).json({
        account
    })
}


async function getAccountBalance(req,res){
    const {accountId}=req.params
    const user=req.user
    

    const account=await accountModel.findOne({
        _id:accountId,
        user:user._id
    })
   

    if(!account){
        return res.status(404).json({
            message:"Account with this detail is not found",
            status:"Failed"
        })
    }
    const balance=await account.getBalance()
    console.log(balance)
    

    return res.status(200).json({
        message:"Your currenct balance",
        balance:balance
        
    })
}




async function getUserAccount(req,res){
    const user=req.user

    const allAccount=await accountModel.find({user:user._id})

    if(!allAccount){
        return res.status(400).json({
            message:"No account is found for this user please create account first"
        })
    }

    return res.status(200).json({
        allAccount:allAccount
    })
}


module.exports={creatingAccount,getAccountBalance,getUserAccount}