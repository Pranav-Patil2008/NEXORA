import mongoose from "mongoose";
const collegeSchema = new mongoose.Schema({
  name:{type:String,required:true,trim:true,maxlength:200},
  code:{type:String,required:true,trim:true,uppercase:true,unique:true,index:true,maxlength:30},
  slug:{type:String,required:true,unique:true,index:true},
  logo:{type:String,default:""},
  primaryColor:{type:String,default:"#2563eb"},
  secondaryColor:{type:String,default:"#06b6d4"},
  domain:{type:String,default:""},
  active:{type:Boolean,default:true,index:true},
},{timestamps:true});
export default mongoose.model("College",collegeSchema);
