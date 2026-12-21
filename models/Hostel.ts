import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IHostel extends Document {
  name: string;
  location: string;
  city: string;
  area?: string;
  address?: string;
  description?: string;
  furnished: string;
  coordinates?: {
    lat?: number;
    lng?: number;
  };
  capacity: number;
  wardenName: string;
  contactNumber: string;
  price: string;
  gender: string;
  image: string;
  images: string[];
  tag: string;
  amenities: string[];
  warden?: mongoose.Types.ObjectId;
  createdAt: Date;
}

const hostelSchema = new Schema<IHostel>({
  name: {
    type: String,
    required: [true, "Please add a hostel name"],
    trim: true,
  },
  location: {
    type: String,
    required: [true, "Please add a location"],
    index: true,
  },
  city: {
    type: String,
    default: "Peshawar",
    index: true,
  },
  area: {
    type: String,
    index: true,
  },
  address: {
    type: String,
  },
  description: {
    type: String,
  },
  furnished: {
    type: String,
    default: "Furnished",
  },
  coordinates: {
    lat: { type: Number },
    lng: { type: Number },
  },
  capacity: {
    type: Number,
    required: [true, "Please add capacity (Total Beds)"],
  },
  wardenName: {
    type: String,
    required: [true, "Please add warden name"],
  },
  contactNumber: {
    type: String,
    required: [true, "Please add contact number"],
  },
  price: {
    type: String,
    default: "Contact for pricing",
  },
  gender: {
    type: String,
    default: "All Genders",
    index: true,
  },
  image: {
    type: String,
    default: "/images/hero-peshawar.jpg",
  },
  images: {
    type: [String],
    default: [],
  },
  tag: {
    type: String,
    default: "",
  },
  amenities: {
    type: [String],
    default: [],
  },
  warden: {
    type: Schema.Types.ObjectId,
    ref: "Warden",
    required: false,
    index: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

hostelSchema.index({ city: 1, area: 1, gender: 1, createdAt: -1 });

const Hostel: Model<IHostel> =
  mongoose.models.Hostel || mongoose.model<IHostel>("Hostel", hostelSchema);

export default Hostel;
