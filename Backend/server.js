require("dotenv").config()


const app=require("./src/app")

const connectToDB=require("./src/config/db")

// importing system account for initilization
const initilizingSystemAccount=require("./initilizingSystemUser")



connectToDB();


initilizingSystemAccount()





app.listen(3000,()=>{
    console.log("App listening")
})