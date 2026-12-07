const express=require('express')


const userRouter=express.Router()

const {useRegistration, userRegistration,userLogin,userLogout,getUser}=require("../controller/auth.controller")

const {verifyUser}=require("../src/middleware/account.middleware")



userRouter.post("/registration",userRegistration)

userRouter.post("/userLogin",userLogin)


userRouter.get("/logout",userLogout)


userRouter.get("/me",verifyUser,getUser)
module.exports=userRouter