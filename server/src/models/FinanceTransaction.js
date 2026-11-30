import mongoose from "mongoose";
const schema=new mongoose.Schema({collegeId:{type:mongoose.Schema.Types.ObjectId,ref:"College",index:true},eventId:{type:mongoose.Schema.Types.ObjectId,ref:"Event",index:true},type:{type:String,enum:["budget","expense","revenue","sponsorship","refund"],required:true},category:{type:String,required:true,trim:true},amount:{type:Number,min:0,required:true},description:{type:String,default:""},vendor:{type:String,default:""},recordedBy:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true},date:{type:Date,default:Date.now}},{timestamps:true});
schema.index({eventId:1,date:-1});
export default mongoose.model("FinanceTransaction",schema);
