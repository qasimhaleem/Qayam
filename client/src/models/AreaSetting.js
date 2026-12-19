import mongoose from 'mongoose';

const AreaSettingSchema = new mongoose.Schema(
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
      default: '',
      trim: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Warden',
    },
  },
  { timestamps: true }
);

const AreaSetting =
  mongoose.models.AreaSetting || mongoose.model('AreaSetting', AreaSettingSchema);

export default AreaSetting;
