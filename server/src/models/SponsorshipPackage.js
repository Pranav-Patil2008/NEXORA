import mongoose from "mongoose";
const schema=new mongoose.Schema({eventId:{type:mongoose.Schema.Types.ObjectId,ref:"Event",required:true,index:true},name:{type:String,required:true},price:{type:Number,min:0,required:true},benefits:{type:[String],default:[]},slots:{type:Number,min:1,default:1},active:{type:Boolean,default:true}},{timestamps:true});
export default mongoose.model("SponsorshipPackage",schema);
