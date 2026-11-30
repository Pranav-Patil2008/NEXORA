import mongoose from "mongoose";
const schema=new mongoose.Schema({eventId:{type:mongoose.Schema.Types.ObjectId,ref:"Event",required:true,index:true},sponsorId:{type:mongoose.Schema.Types.ObjectId,ref:"Sponsor",required:true,index:true},packageId:{type:mongoose.Schema.Types.ObjectId,ref:"SponsorshipPackage",required:true},amount:{type:Number,min:0,required:true},status:{type:String,enum:["proposed","signed","paid","cancelled"],default:"proposed"},paidAt:{type:Date,default:null}},{timestamps:true});
export default mongoose.model("SponsorshipDeal",schema);
