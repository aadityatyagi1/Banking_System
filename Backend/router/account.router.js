const express=require("express")


const accountRouter=express.Router()


const {verifyUser}=require("../src/middleware/account.middleware")

const {creatingAccount,getAccountBalance,getUserAccount}=require("../controller/account.controller")




accountRouter.post("/",verifyUser,creatingAccount)

accountRouter.get("/getBalance/:accountId",verifyUser,getAccountBalance)

accountRouter.get("/getUserAccount",verifyUser,getUserAccount)



module.exports=accountRouter


