import { Schema, model, models } from "mongoose";

const cmsBlockSchema = new Schema({
  type: { type: String, required: true, trim: true },
  data: { type: Schema.Types.Mixed, required: true },
}, { _id: false });

const cmsPageSchema = new Schema({
  slug: { type: String, required: true, unique: true, trim: true, index: true },
  status: { type: String, enum: ["DRAFT", "PUBLISHED"], required: true, default: "DRAFT" },
  blocks: { type: [cmsBlockSchema], default: [] },
  revision: { type: Number, required: true, default: 1 },
  publishedAt: { type: Date },
}, { timestamps: true, collection: "cms_pages" });

export const CmsPage = models.CmsPage ?? model("CmsPage", cmsPageSchema);
