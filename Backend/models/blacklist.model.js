const mongoose=require('mongoose')


const blacklistTokenSchema=mongoose.Schema({
    token:{
        type:String,
        required:[true,"Token is required for blacklisting it"],
        unique:[true,"Token must be unique"]
    }
},{
    timestamp:true
})


blacklistTokenSchema.index({createdAt:1},
    {expireAfterSecond:60*60*24*5} // after five days
)


const blacklistTokenModel=new mongoose.model("blacklistToken",blacklistTokenSchema)



module.exports=blacklistTokenModel