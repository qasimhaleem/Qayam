import mongoose from 'mongoose';

const hostelSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a hostel name'],
    trim: true,
  },
  location: {
    type: String,
    required: [true, 'Please add a location'],
    index: true,
  },
  city: {
    type: String,
    default: 'Peshawar',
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
    default: 'Furnished',
  },
  coordinates: {
    lat: { type: Number },
    lng: { type: Number },
  },
  capacity: {
    type: Number,
    required: [true, 'Please add capacity (Total Beds)'],
  },
  wardenName: {
    type: String,
    required: [true, 'Please add warden name'],
  },
  contactNumber: {
    type: String,
    required: [true, 'Please add contact number'],
  },
  price: {
    type: String,
    default: 'Contact for pricing',
  },
  gender: {
    type: String,
    default: 'All Genders',
    index: true,
  },
  image: {
    type: String,
    default: '/images/hero-peshawar.jpg',
  },
  images: {
    type: [String],
    default: [],
  },
  tag: {
    type: String,
    default: '',
  },
  amenities: {
    type: [String],
    default: [],
  },
  warden: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Warden',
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

const Hostel = mongoose.models.Hostel || mongoose.model('Hostel', hostelSchema);
export default Hostel;
