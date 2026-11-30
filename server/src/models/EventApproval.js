import mongoose from "mongoose";
const schema=new mongoose.Schema({eventId:{type:mongoose.Schema.Types.ObjectId,ref:"Event",required:true,index:true},actorId:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true},fromStatus:{type:String,required:true},toStatus:{type:String,required:true},comment:{type:String,default:""}},{timestamps:true});
schema.index({eventId:1,createdAt:1});
export default mongoose.model("EventApproval",schema);
