const userModel=require("./models/user.model")
const accountModel=require("./models/account.model")
const bcrypt=require("bcryptjs")

async function initilizingSystemAccount(){

    const systemAccount=await accountModel.findOne({systemAccount:true})
     // if found the systemAccount no need to create another account simply return
    if(systemAccount){
        return
    }

    // const password=await bcrypt.hash(process.env.SYSTEM_PASSWORD,10)


    // creating system user account
    const systemUser=await userModel.create({
        email:process.env.SYSTEM_EMAIL,
        name:"System User",
        password:process.env.SYSTEM_PASSWORD

    })

    const systemAccountInitilize=await accountModel.create({
        user:systemUser._id,
        systemAccount:true
    })
    console.log("System account is created")
}


module.exports=initilizingSystemAccount