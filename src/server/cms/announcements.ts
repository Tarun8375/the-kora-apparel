import "server-only";
import { connectMongo } from "@/lib/mongodb";
import { z } from "zod";
const hex=z.string().regex(/^#[0-9A-Fa-f]{6}$/);
export const announcementInput=z.object({status:z.enum(["DRAFT","PUBLISHED"]),rotating:z.boolean(),messages:z.array(z.object({text:z.string().trim().min(1).max(280),href:z.string().regex(/^(?:\/[A-Za-z0-9/_-]*|https:\/\/[^\s]+)$/).nullable(),enabled:z.boolean(),startAt:z.string().datetime().nullable(),endAt:z.string().datetime().nullable(),position:z.number().int().min(0),backgroundColor:hex,textColor:hex})).max(20)});
async function collection(){const db=(await connectMongo()).connection.db;if(!db)throw new Error("CMS unavailable");return db.collection("announcement_bars")}
export async function adminAnnouncement(){return collection().then(c=>c.findOne({singleton:"announcement-bar"}))}
export async function saveAnnouncement(input:unknown){const value=announcementInput.parse(input),c=await collection(),now=new Date();await c.updateOne({singleton:"announcement-bar"},{$set:{...value,singleton:"announcement-bar",revision:Date.now(),updatedAt:now,publishedAt:value.status==="PUBLISHED"?now:null},$setOnInsert:{createdAt:now}},{upsert:true});return value}
export async function activeAnnouncements(){const document=await adminAnnouncement();if(!document||document.status!=="PUBLISHED")return[];const now=new Date();return announcementInput.parse(document).messages.filter(message=>message.enabled&&(!message.startAt||new Date(message.startAt)<=now)&&(!message.endAt||new Date(message.endAt)>now)).sort((a,b)=>a.position-b.position)}
