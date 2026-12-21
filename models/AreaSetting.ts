import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IAreaSetting extends Document {
  slug: string;
  image: string;
  tagline: string;
  updatedBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const AreaSettingSchema = new Schema<IAreaSetting>(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    image: {
      type: String,
      required: true,
    },
    tagline: {
      type: String,
      default: "",
      trim: true,
    },
    updatedBy: {
      type: Schema.Types.ObjectId,
      ref: "Warden",
    },
  },
  { timestamps: true }
);

const AreaSetting: Model<IAreaSetting> =
  mongoose.models.AreaSetting ||
  mongoose.model<IAreaSetting>("AreaSetting", AreaSettingSchema);

export default AreaSetting;
