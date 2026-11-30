import mongoose from "mongoose";
const schema=new mongoose.Schema({collegeId:{type:mongoose.Schema.Types.ObjectId,ref:"College",index:true},name:{type:String,required:true,trim:true},contactName:{type:String,default:""},email:{type:String,default:"",lowercase:true},phone:{type:String,default:""},website:{type:String,default:""},logo:{type:String,default:""},industry:{type:String,default:""},status:{type:String,enum:["lead","contacted","negotiating","active","closed"],default:"lead"},notes:{type:String,default:""}},{timestamps:true});
export default mongoose.model("Sponsor",schema);
