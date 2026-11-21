import mongoose, {Document,Model,Schema} from "mongoose";
import {Itenant} from "../type/index";

export interface ItenantDocument extends Omit<Itenant,"_id">, Document {};
const tenantSchema=new Schema<ItenantDocument>(
{
    companyName:{type:String,required:true,trim:true},
    subdomain:{type:String,required:true,trim:true,unique:true},
    contactEmail:{type:String,required:true,trim:true,unique:true},
    isActive:{type:Boolean,default:true}
},
{
    timestamps:true,
}
)

export const Tenant:Model<ItenantDocument>= mongoose.models.Tenant || mongoose.model<ItenantDocument>("Tenant",tenantSchema)