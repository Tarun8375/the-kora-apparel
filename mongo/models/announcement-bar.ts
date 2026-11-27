import { Schema, model, models } from "mongoose";

const messageSchema = new Schema({
  text: { type: String, required: true, trim: true, maxlength: 180 },
  href: { type: String, trim: true },
  enabled: { type: Boolean, default: true },
  startAt: Date,
  endAt: Date,
  position: { type: Number, required: true, min: 0 },
}, { _id: true });

const announcementBarSchema = new Schema({
  singleton: { type: String, required: true, unique: true, default: "announcement-bar" },
  status: { type: String, enum: ["DRAFT", "PUBLISHED"], default: "DRAFT" },
  rotating: { type: Boolean, default: false },
  messages: { type: [messageSchema], default: [] },
  revision: { type: Number, required: true, default: 1 },
  publishedAt: Date,
}, { timestamps: true, collection: "announcement_bars" });

export const AnnouncementBar = models.AnnouncementBar ?? model("AnnouncementBar", announcementBarSchema);
