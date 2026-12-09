const accountModel=require("../models/account.model")
const ladgerModel = require("../models/ladger.model")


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

async function getCompleteTransactionHistory(req,res){
    const {accountId}=req.params

    const ladgerEntry=await ladgerModel.findMany({account:accountId})

}


// getting all ladger transaction for user

async function getAccountHistory(req,res){
    console.log("request comming to getaccountHistory----------------->")
    const {accountId}=req.params
    const user=req.user;
    

    if(!accountId || !user){
        return res.status(400).json({
            message:"AccountId And user details are required"
        })
    }

    try{
        const account=await accountModel.findOne({
            _id:accountId,
            user:user._id
        })

        if(!account){
            return res.status(401).json({
                message:"Account not find with this account id and user detail"
            })
        }

        const ladgerEntries=await ladgerModel.find({
            account:account._id,

        })
        .sort({createdAt:-1})
        .limit(60);
        console.log(ladgerEntries)

        return res.status(200).json({
            ladgerEntries
        });

    }catch(err){
        res.status(500).json({message:err.message})

    }
}


module.exports={creatingAccount,getAccountBalance,getUserAccount,getAccountHistory}