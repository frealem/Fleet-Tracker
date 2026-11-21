'use server';
import { z } from "zod";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/authOptions";
import { User } from "@/app/models/user";
import { Tenant } from "@/app/models/tenant";
import bycrypt from "bcryptjs";
import { connectToDatabase } from "@/lib/db";

const CreateManagerSchema=z.object({
    companyName:z.string().min(2,"Company name is required"),
    subdomain:z.string().min(2,"Subdomain is required"),
    managerName:z.string().min(2,"manager name is required"),
    managerEmail:z.string().email("Invalid email address"),
    managerPassword:z.string().min(6,"Password must be at least 6 characters long"),
})

export async function createTenantManagerAction(prevState:any,formData:FormData){
    try{
        const session = await getServerSession(authOptions);

    if (!session || session.user.role !== "SUPER_ADMIN") {
      return { success: false, message: "Unauthorized: SuperAdmin access required." };
    }
    // after validation should be extracted raw data
    const rawData={
        companyName:formData.get("companyName") as string,
        subdomain:formData.get("subdomain") as string,
        managerName:formData.get("managerName") as string,
        managerEmail:formData.get("managerEmail") as string,
        managerPassword:formData.get("managerPassword") as string,
    }
    const validatedData=CreateManagerSchema.safeParse(rawData);
    if(!validatedData.success){
        const errors=validatedData.error.flatten().fieldErrors;
        return { success: false, message: "Validation failed", errors };
    }

    await connectToDatabase();
    const {companyName, subdomain, managerName, managerEmail, managerPassword}=validatedData.data;
    const existingSubdomain=await User.findOne({ subdomain });
    if(subdomain===existingSubdomain){
        return { success: false, message: "Subdomain already exists." };
    }
    const existingEmail=await User.findOne({email:managerEmail.toLocaleLowerCase()});
    if(managerEmail.toLocaleLowerCase()===existingEmail?.email){
        return { success: false, message: "Email already exists." };
    }

    // now let me create tenant company's document
    const newTenant=await Tenant.create({
        companyName,
        subdomain,
        contactEmail:managerEmail.toLocaleLowerCase(),
        isActive:true,
    });

    const hashedPassword=await bycrypt.hash(managerPassword,10);

    // let's create the manager in user document
    await User.create({
        full_name:managerName,
        email:managerEmail.toLocaleLowerCase(),
        password:hashedPassword,
        role:"MANAGER",
        tenantId:newTenant._id,
    })

    return { success: true, message: "Tenant and manager created successfully." };
}
    catch(error:any){
        console.error("Error creating tenant manager:", error);

        return { success: false, message: "An error occurred while creating tenant and manager.", error: error.message };
    }

}