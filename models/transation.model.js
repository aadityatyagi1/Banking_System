const mongoose=require("mongoose")



const transactionSchema=new mongoose.Schema({
    fromAccount:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"account",
        required:[true,"Account required from which amount is debit"],
        index:true

    },

    toAccount:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"account",
        required:[true,"Account required who you want to send the amount"],
        index:true
    },

    status:{
        type:String,
        enum:{
            values:["COMPLETE","PENDING","FAILED","REVERSE"],
            message:"Transaction can be COMPLETE , PENDING , FAILED , REVERSE"
        },
        default:"PENDING"

    },

    ammount:{
        type:Number,
        required:[true,"Ammount is required for transaction"],
        min:[1,"Minimun 1 rupee is required for transaction"]
    },


    idempotencyKey:{
        type:String,
        required:[true,"Idempotency key is required for creating a transaction"],
        index:true,
        unique:true
    }

},{
    timestamps:true
})


const transactionModel=mongoose.model("transaction",transactionSchema)



module.exports=transactionModel