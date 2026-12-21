import mongoose, { Schema, type Document, type Model } from "mongoose";
import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";

export interface IWarden extends Document {
  name: string;
  email: string;
  password: string;
  createdAt: Date;
  getSignedJwtToken(): string;
  matchPassword(enteredPassword: string): Promise<boolean>;
}

const WardenSchema = new Schema<IWarden>({
  name: {
    type: String,
    required: [true, "Please add a name"],
    trim: true,
  },
  email: {
    type: String,
    required: [true, "Please add an email"],
    unique: true,
    lowercase: true,
    trim: true,
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/,
      "Please add a valid email",
    ],
  },
  password: {
    type: String,
    required: [true, "Please add a password"],
    minlength: 6,
    select: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

WardenSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

WardenSchema.methods.getSignedJwtToken = function (this: IWarden): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET environment variable is not configured");
  }
  const expiresIn = (process.env.JWT_EXPIRE || "30d") as SignOptions["expiresIn"];
  return jwt.sign({ id: this._id }, secret, { expiresIn });
};

WardenSchema.methods.matchPassword = async function (
  this: IWarden,
  enteredPassword: string
): Promise<boolean> {
  return bcrypt.compare(enteredPassword, this.password);
};

const Warden: Model<IWarden> =
  mongoose.models.Warden || mongoose.model<IWarden>("Warden", WardenSchema);

export default Warden;
