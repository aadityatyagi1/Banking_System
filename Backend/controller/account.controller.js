const accountModel=require("../models/account.model")
const ladgerModel = require("../models/ladger.model")
const mongoose=require('mongoose')
const transactionModel=require("../models/transation.model")


// async function creatingAccount(req,res){
//     const user=req.user
    

//     const account=await accountModel.create({
//         user:user._id,
        
        
//     })
    
//     if(account){
//         const initialFundind=await ladgerModel.create({
//             account:account._id,

//         })
//     }


//     return res.status(200).json({
//         account
//     })
// }



async function creatingAccount(req, res) {
    const user = req.user;

    const session = await mongoose.startSession();

    try {
        session.startTransaction();

        // 1. Find system account
        const systemAccount = await accountModel.findOne({
            systemAccount: true,
            status: "ACTIVE"
        }).session(session);

        if (!systemAccount) {
            throw new Error("System account not found");
        }

        // 2. Create user account
        const [account] = await accountModel.create([{
            user: user._id,
            currency: "INR",
            status: "ACTIVE"
        }], { session });

        // 3. Create transaction
        const [transaction] = await transactionModel.create([{
            fromAccount: systemAccount._id,
            toAccount: account._id,
            ammount: 10000,
            status: "COMPLETE",
            idempotencyKey: `INITIAL_FUNDING_${account._id}`
        }], { session });

        // 4. Create debit ledger entry
        await ladgerModel.create([{
            account: systemAccount._id,
            transaction: transaction._id,
            ammount: 10000,
            type: "DEBIT"
        }], { session });

        // 5. Create credit ledger entry
        await ladgerModel.create([{
            account: account._id,
            transaction: transaction._id,
            ammount: 10000,
            type: "CREDIT"
        }], { session });

        await session.commitTransaction();

        return res.status(201).json({
            message: "Account created successfully with ₹1,000 initial funding",
            account
        });

    } catch (error) {

        await session.abortTransaction();

        return res.status(500).json({
            message: error.message
        });

    } finally {
        await session.endSession();
    }
}


async function getAccountBalance(req,res){
    const {accountId}=req.params
    const user=req.user
    console.log("request comming to get balance")
    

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