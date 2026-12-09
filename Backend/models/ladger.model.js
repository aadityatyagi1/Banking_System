const mongoose=require("mongoose")



const ladgerSchema=new mongoose.Schema({
    account:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"account",
        required:[true,"Account is required for ladger"],
        index:true,
        immutable:true


    },
    transaction:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"transaction",
        required:[true,"Transaction required for ladger"],
        index:true,
        immutable:true
    },


    ammount:{
        type:Number,
        required:[true,"Ammount is required for ladger"],
        immutable:true
    },

    type:{
        type:String,
        enum:{
            values:["CREDIT","DEBIT"],
            message:"Type can be CREDIT,DEBIT"
        },
        required:[true,"Ledger type is required"],
        immutable:true
    }
},{timestamps:true}
)




function preventLadgerMofification(){
    throw new Error("Ledger entries are immutable and cannot be modified")


}


ladgerSchema.pre("findOneAndUpdate",preventLadgerMofification)
ladgerSchema.pre("updateOne",preventLadgerMofification)
ladgerSchema.pre("deleteOne",preventLadgerMofification)
ladgerSchema.pre("deleteMany",preventLadgerMofification)
ladgerSchema.pre("remove",preventLadgerMofification)
ladgerSchema.pre("updateMany",preventLadgerMofification)
ladgerSchema.pre("findOneAndDelete",preventLadgerMofification)
ladgerSchema.pre("findOneAndReplace",preventLadgerMofification)


const ladgerModel=mongoose.model("ladger",ladgerSchema)



module.exports=ladgerModel


