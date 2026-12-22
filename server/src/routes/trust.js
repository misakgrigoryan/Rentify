import {Router} from "express";
import {randomBytes,createHash} from "node:crypto";
import rateLimit from "express-rate-limit";
import db from "../lib/prisma.js";
import {requireAuth,requireRole} from "../middleware/auth.middleware.js";

const router=Router();
const staff=requireRole("SUPER_ADMIN","MODERATOR");
const admin=requireRole("SUPER_ADMIN");
const hash=s=>createHash("sha256").update(s).digest("hex");
const validId=n=>Number.isInteger(n)&&n>0&&n<=2147483647;
const clean=s=>typeof s==="string"&&s.trim().length<=1200?s.trim():"";
const invalid=res=>res.status(400).json({message:"Invalid request"});
const denied=res=>res.status(403).json({message:"Access denied"});
const conflict=res=>res.status(409).json({message:"Refresh and try again"});
let cached,refreshAt=0,inflight;
async function refresh(){
  try{
    const response=await fetch("https://api.frankfurter.dev/v2/rates?base=AMD&quotes=USD,EUR,RUB",{signal:AbortSignal.timeout(6500)});
    if(!response.ok)throw Error();
    const rows=await response.json(),rates={AMD:1},dates=[];
    for(const quote of ["EUR","USD","RUB"]){
      const row=rows.find(r=>r.base==="AMD"&&r.quote===quote);
      if(!Number.isFinite(row?.rate)||row.rate<=0||!Number.isFinite(Date.parse(row.date)))throw Error();
      rates[quote]=row.rate;dates.push(row.date);
    }
    cached={rates,date:dates.sort()[0]};
    refreshAt=Date.now()+3600000;
  }catch{refreshAt=Date.now()+60000;}
}
router.get("/rates",async(req,res)=>{
  if(Date.now()>refreshAt)await(inflight??=refresh().finally(()=>{inflight=null}));
  if(!cached||Date.now()-Date.parse(cached.date)>7*86400000)return res.sendStatus(503);
  res.json(cached);
});
router.use(requireAuth);
router.use((req,res,next)=>{res.set("Cache-Control","no-store");next()});
router.get("/identity",async({user},res)=>{
  const row=await db.identityCheck.findUnique({where:{userId:user.id}});
  res.json({status:row?.name!==user.name?"NONE":row.status==="PENDING"&&row.expires<new Date()?"EXPIRED":row.status});
});
router.post("/identity",rateLimit({windowMs:600000,limit:8,keyGenerator:req=>String(req.user.id)}),async({user},res)=>{
  const code=randomBytes(6).toString("hex").toUpperCase();
  const data={name:user.name,status:"PENDING",reviewer:null,codeHash:hash(code),expires:new Date(Date.now()+900000)};
  const old=await db.identityCheck.findUnique({where:{userId:user.id}});
  if(old?.name===user.name&&old.status==="APPROVED")return conflict(res);
  await db.identityCheck.upsert({where:{userId:user.id},create:{userId:user.id,...data},update:data});
  res.json({code,status:"PENDING"});
});
router.get("/checks",admin,async(req,res)=>{
 const rows=await db.identityCheck.findMany({where:{OR:[{status:"PENDING",expires:{gt:new Date()}},{status:"APPROVED"}]},select:{name:true,userId:true,status:true,updatedAt:true},orderBy:{updatedAt:"desc"}});
 res.json(rows);
});
router.post("/checks/:id",admin,rateLimit({windowMs:600000,limit:30,keyGenerator:req=>String(req.user.id)}),async(req,res)=>{
 const userId=Number(req.params.id),{code,approve}=req.body||{};
 if(!validId(userId)||typeof approve!=="boolean")return invalid(res);
 if(userId===req.user.id)return denied(res);
 const user=await db.user.findUnique({where:{id:userId}});
 if(!user)return invalid(res);
 const where=approve?{userId,name:user.name,status:"PENDING",expires:{gt:new Date()},codeHash:hash(clean(code).toUpperCase())}:{userId};
 const r=await db.identityCheck.updateMany({where,data:{status:approve?"APPROVED":"REJECTED",codeHash:null,reviewer:req.user.id}});
 if(!r.count)return conflict(res);
 res.json({ok:true});
});
const history={replies:{orderBy:{createdAt:"asc"}}};
const include={notes:{orderBy:{createdAt:"asc"}},dispute:{include:history},listing:{select:{ownerId:true,title:true,kind:true}}};
const member=(b,id)=>b.renterId===id||b.listing.ownerId===id;
router.get("/cases",staff,async(req,res)=>{
 const records=await db.booking.findMany({where:{dispute:{isNot:null}},include,orderBy:{id:"desc"}});
 res.json(records.map(({id,status,notes,listing,renterId,dispute})=>({id,status,notes,listing,renterId,dispute})));
});
router.use("/booking/:id",async(req,res,next)=>{
 const id=Number(req.params.id);
 if(!validId(id))return invalid(res);
 const b=await db.booking.findUnique({where:{id},include});
 if(!b||!member(b,req.user.id))return denied(res);
 req.record=b;next();
});
router.get("/booking/:id",({record:b},res)=>res.json({id:b.id,status:b.status,notes:b.notes,listing:b.listing,renterId:b.renterId,dispute:b.dispute}));
router.post("/booking/:id/report",async(req,res)=>{
 const b=req.record,{stage,condition,note}=req.body||{};
 const ok=stage==="PICKUP"?["ACCEPTED","ACTIVE"]:stage==="RETURN"?["ACTIVE","COMPLETED"]:[];
 if(b.listing.kind!=="ITEM"||!ok.includes(b.status)||!["GOOD","WORN","DAMAGED"].includes(condition)||!clean(note))return invalid(res);
 await db.conditionNote.create({data:{bookingId:b.id,authorId:req.user.id,condition,stage,note:clean(note)}});
 res.sendStatus(201);
});
router.post("/booking/:id/dispute",async(req,res)=>{
 const b=req.record,reason=clean(req.body?.text);
 if(!reason||!["ACCEPTED","ACTIVE","COMPLETED"].includes(b.status))return invalid(res);
 await db.dispute.create({data:{bookingId:b.id,authorId:req.user.id,reason}});
 res.sendStatus(201);
});
router.post("/booking/:id/reply",async(req,res)=>{
 const d=req.record.dispute,body=clean(req.body?.text);
 if(!body||d?.status!=="OPEN")return invalid(res);
 const added=await db.$transaction(async tx=>{
  const lock=await tx.dispute.updateMany({where:{id:d.id,status:"OPEN"},data:{updatedAt:new Date()}});
  if(!lock.count)return false;
  await tx.caseReply.create({data:{disputeId:d.id,authorId:req.user.id,body}});return true;
 });
 if(!added)return conflict(res);
 res.sendStatus(201);
});
router.post("/resolve/:id",staff,async(req,res)=>{
 const id=Number(req.params.id),decision=clean(req.body?.text);
 if(!validId(id)||!decision)return invalid(res);
 const b=await db.booking.findUnique({where:{id},include});
 if(!b||member(b,req.user.id))return denied(res);
 const result=await db.dispute.updateMany({where:{bookingId:id,status:"OPEN"},data:{status:"RESOLVED",decision,reviewer:req.user.id}});
 if(!result.count)return conflict(res);
 res.sendStatus(200);
});
router.use((err,req,res,next)=>{
 if(err.code==="P2002")return conflict(res);
 res.status(500).json({message:"Request failed"});
});
export default router;
