const express=require("express")


const cookieparser=require("cookie-parser")



const app=express();

app.use(express.json())
app.use(express.urlencoded({ extended: true }));
app.use(cookieparser())

const cors = require("cors");
app.use(cors({ origin: "https://banking-system-nine-rosy.vercel.app", credentials: true }))

// Importing Routers
const userRouter=require("../router/auth.router")


const accountRouter=require("../router/account.router")


const transactionRouter=require("../router/transation.router")

// user router
app.use("/api/auth",userRouter)




// account router
app.use("/api/account",accountRouter)



// transation router
app.use("/api/transaction",transactionRouter)

module.exports=app;




