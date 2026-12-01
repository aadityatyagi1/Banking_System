const express=require("express")
const transactionRouter=express.Router();
const {verifyUser}=require("../src/middleware/account.middleware")
const {createTransactionController}=require("../controller/transaction.controller")




transactionRouter.post("/",verifyUser,)




module.exports=transactionRouter