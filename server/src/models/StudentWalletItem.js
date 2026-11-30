import mongoose from "mongoose";
const schema=new mongoose.Schema({userId:{type:mongoose.Schema.Types.ObjectId,ref:"User",required:true,index:true},collegeId:{type:mongoose.Schema.Types.ObjectId,ref:"College",index:true},type:{type:String,enum:["internship","certificate","achievement","competition","leadership","workshop"],required:true},title:{type:String,required:true},organization:{type:String,default:""},description:{type:String,default:""},startDate:{type:Date,default:null},endDate:{type:Date,default:null},credentialUrl:{type:String,default:""},skills:{type:[String],default:[]},verified:{type:Boolean,default:false}},{timestamps:true});
schema.index({userId:1,createdAt:-1});
export default mongoose.model("StudentWalletItem",schema);
