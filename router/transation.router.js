const express=require("express")
const transactionRouter=express.Router();
const {verifyUser}=require("../src/middleware/account.middleware")
const {createTransactionController,createSystemTransactionInitialFundingController}=require("../controller/transaction.controller")
const {verifySystemAccount}=require("../src/middleware/account.middleware")




transactionRouter.post("/",verifyUser,createTransactionController)

transactionRouter.post("/system/initialfunding",verifySystemAccount,createSystemTransactionInitialFundingController)




module.exports=transactionRouter