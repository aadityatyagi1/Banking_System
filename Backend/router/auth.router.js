const express=require('express')


const userRouter=express.Router()

const {useRegistration, userRegistration,userLogin,userLogout}=require("../controller/auth.controller")



userRouter.post("/registration",userRegistration)

userRouter.post("/userLogin",userLogin)


userRouter.get("/logout",userLogout)

module.exports=userRouter