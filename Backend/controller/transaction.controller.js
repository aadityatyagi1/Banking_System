const transactionModel=require("../models/transation.model")
const ladgerModel=require("../models/ladger.model")
const {sendTransitionEmail,sendTransitionFailedEmail}=require("../src/services/email.service")
const accountModel=require("../models/account.model")
const mongoose=require("mongoose")


/**
 * Create a new transaction
 * THE 10-STEP TRANSFER FLOW:
 *
 * 1. Validate request
 * 2. Validate idempotency key
 * 3. Check account status
 * 4. Derive sender balance from ledger
 * 5. Create transaction (PENDING)
 * 6. Create DEBIT ledger entry
 * 7. Create CREDIT ledger entry
 * 8. Mark transaction COMPLETED
 * 9. Commit MongoDB session
 * 10. Send email notification
 */



async function createTransactionController(req,res ){
    console.log("request is comming to transaction")
    let completed=false

    const {fromAccount,toAccount,ammount,idempotencyKey}=req.body;
    console.log("amount----->",ammount)
    console.log("fromAccount------>",fromAccount)
    console.log("toAccount------->",toAccount)
    console.log("key------->",idempotencyKey)


// 1. Validate request
    if(!fromAccount || !toAccount || !ammount || !idempotencyKey){
        return res.status(400).json({
            message:"The the data fromAccount,toAccount,amount,idempotencyKey is required",
            status:"Failed"
        })
    }

    const sendingAccount=await accountModel.findOne({_id:fromAccount})
    const recevingAccount=await accountModel.findOne({_id:toAccount})


    // console.log("sendingAccount----->",sendingAccount)
    // console.log("recevingAccount---->",recevingAccount)

    if(!sendingAccount || !recevingAccount){
        return res.status(400).json({
            message:"Sending and receving account is not valid",
            status:"Failed"
        })
    }

    // 2. Validate idempotency key

    const existingIdempotencyeyTransaction=await transactionModel.findOne({idempotencyKey:idempotencyKey})

    if(existingIdempotencyeyTransaction && existingIdempotencyeyTransaction.status==="COMPLETE"){
        return res.status(200).json({
            message:"Transtion with this idempotency key is completed",
            status:"Success"
        })
    }

    if(existingIdempotencyeyTransaction && existingIdempotencyeyTransaction.status==="PENDING"){
        return res.status(202).json({
            message:"Transaction with thie idempotency key is pendending",
            status:"Pending"
        })
    }

    if(existingIdempotencyeyTransaction && existingIdempotencyeyTransaction.status==="REVERSE"){
        return res.status(200).json({
            message:"Transaction faild and your money is send to your account please try again",
            status:"Failed"
        })
    }

    if(existingIdempotencyeyTransaction && existingIdempotencyeyTransaction.status==="FAILED"){
        return res.status(500).json({
            message:"Transaction failed please try again",
            status:"Failed"
        })
    }


    // 3. Check account status
    if(!sendingAccount.status==="ACTIVE" || !recevingAccount.status==="ACTIVE"){
        return res.status(400).json({
            message:"Bothe the account must be in active statte for performing the transaction",
            status:"Failed"
        })
    }


    // 4.Derive sender balance from ledger
    const balance=await sendingAccount.getBalance()

    if(balance<ammount){
        return res.status(400).json({
            message:`Your account is not having sufficient balance, you have${balance} and you are trying to send ${amount} which is not possible`,
            status:"Failed"
        })

      
    }

      // 5. Create transaction(PENDING)

      // creating session for all 5-8 step if one is fail all revort back , means if all complete then it work

      const session=await mongoose.startSession()
    try{
          session.startTransaction()
        const [transaction]=await transactionModel.create([{
            fromAccount:sendingAccount._id,
            toAccount:recevingAccount._id,
            ammount:ammount,
            idempotencyKey:idempotencyKey,
            status:"PENDING"

        }],{session})

       // 6. Create DEBIT ledger entry

       const [debitLedgerEntry]=await ladgerModel.create([{
            account:sendingAccount._id,
            transaction:transaction._id,
            ammount:ammount,
            type:"DEBIT"
       }],{session})
       console.log("ladger---------->",debitLedgerEntry)

       // creating a promices
       await new Promise((resolve)=>{
        setTimeout(resolve,5*1000)
       })

       //7. Create CREDIT ledger entry
       const [creditLedgerEntry]=await ladgerModel.create([{
        account:recevingAccount._id,
        transaction:transaction._id,
        ammount:ammount,
        type:"CREDIT"
        }],{session})
       console.log("ladger---------------->",creditLedgerEntry)

       // 8. Mark transaction COMPLETED
       
       const transactionComplete=await transactionModel.findByIdAndUpdate(transaction._id,{status:"COMPLETE"},{returnDocument: "after",runValidators:true,session})
       if(transactionComplete.status=="COMPLETE"){
        completed=true
       }

       await session.commitTransaction()
    }catch(err){
        await session.abortTransaction()
        return res.status(400).json({
            message:`Your error is ${err}`
        })
    }finally{

        await session.endSession()
    }





   // 10. Send email notification
   
  
   if(completed){
    await sendTransitionEmail(req.user.email,req.user.name,ammount,toAccount)

    return res.status(200).json({
        message:`Transaction completed of ammount:${ammount}`
        
    })
   }else{
     await sendTransitionFailedEmail(req.user.email,req.user.name,ammount,toAccount)
     return res.status(500).json({
        message:`transaction failed ammount:${ammount}`
        


     })
   }
   
      
       





    
}



// creating transaction for initial funding of the account
async function createSystemTransactionInitialFundingController(req,res){
    const {toAccount,ammount,idempotencyKey}=req.body;
    

    if(!toAccount || !ammount || !idempotencyKey){
        return res.status(400).json({
            message:"toAccount,amount,idempotencyKey is required for creating the transaction",
            status:"Failed"
        })
    }
   
    

    const recivingAccount=await accountModel.findOne({_id:toAccount})
     console.log("Reciving account: ",recivingAccount)

    if(!recivingAccount){
        return res.status(200).json({
            message:"Reciving account is not valid",
        })
    }
   

    if(!recivingAccount.status=="ACTIVE"){
        return res.status(203).json({
            
            message:"Reciving account must be active for creating the transaction",
            
        })
    }
    
    
    

    const fromAccount=await accountModel.findOne({
        systemAccount:true
       
    })
    

    if(!fromAccount){
        return res.status(200).json({
            message:"System account is not found"
        })
    }

 console.log("System Account:", fromAccount._id);
console.log("Customer Account:", toAccount);

    const session=await mongoose.startSession()
    try{
        session.startTransaction()
        const [systemTransaction]=await transactionModel.create([{
            fromAccount:fromAccount._id,
            toAccount,
           ammount:ammount,
            idempotencyKey,
            status:"PENDING"
        }],{session})
        console.log("System Transaction:", systemTransaction);
        console.log("Transaction ID:", systemTransaction?._id);

        const debitLadger=await ladgerModel.create([{
            account:fromAccount,
            transaction:systemTransaction._id,
           ammount:ammount,
            type:"DEBIT"
        }],{session})

        const creditLadger=await ladgerModel.create([{
            account:toAccount,
            transaction:systemTransaction._id,
            ammount:ammount,
            type:"CREDIT"

        }],{session})

        const transactionComplete=await transactionModel.findByIdAndUpdate(systemTransaction._id,{status:"COMPLETE"},{new:true,runValidators:true,session})

        await session.commitTransaction()

        return res.status(200).json({
            message:"System transaction completed successfully",
            transaction:transactionComplete
        })
    }catch(err){
        console.log(err)
        await session.abortTransaction()
        return res.status(500).json({
            message:"System transaction failed",
            error:err.message
        })
    }finally{
        await session.endSession()
    }
}

module.exports={createTransactionController,createSystemTransactionInitialFundingController}