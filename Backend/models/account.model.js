const mongoose=require("mongoose")
const ledgerModel=require("../models/ladger.model")


const accountSchema=new mongoose.Schema({
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"user",
        required:[true,"Account must be associeted with user"],
        index:true
    },
    status:{
        type:String,
        enum:{
            values:["ACTIVE","FROZEN","CLOSED"],
            message:"Account can we ACTIVE,FROZEN,CLOSED",
            
        },
        default:"ACTIVE"
    },
    currency:{
        type:String,
        required:[true,"Currency is required for creating an account"],
        default:"INR"
    },
    systemAccount:{
        type:Boolean,
        default:false,
        immutable:true,
        select:false
    },
},{
    timestamps:true
})



accountSchema.index({user:1,status:1})       // Compound Index create with user and status field


accountSchema.methods.getBalance=async function(){
    const balanceData=await ledgerModel.aggregate([
        {$match:{account:this._id}},
        {
            $group:{
                _id:null,
                totalDebit:{
                    $sum:{
                        $cond:[{$eq:["$type","DEBIT"]},
                            "$ammount",
                            0
                        ]
                    }
                },
                totalCredit:{
                    $sum:{
                        $cond:[{$eq:["$type","CREDIT"]},
                            "$ammount",
                            0
                    ]
                    }
                }

            }
        },
        {
            $project:{
                _id:0,
                balance:{$subtract:["$totalCredit","$totalDebit"]}
            }
        }
    ])
    if(balanceData.length===0){
        return 0
    }
    return balanceData[0].balance
    
}












const accountModel=mongoose.model("account",accountSchema)



module.exports=accountModel