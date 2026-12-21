import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Load env from client/.env.local (fallback to server/.env)
function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDir = path.resolve(__dirname, '..');
loadEnvFile(path.join(clientDir, '.env.local'));
loadEnvFile(path.join(clientDir, '../server/.env'));

if (!process.env.MONGO_URI) {
  console.error('ERROR: MONGO_URI is missing. Please add it to client/.env.local');
  process.exit(1);
}

// Inline schemas matching src/models/Warden.js & src/models/Hostel.js
const WardenSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6, select: false },
  createdAt: { type: Date, default: Date.now },
});

const HostelSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  location: { type: String, required: true },
  city: { type: String, default: 'Peshawar' },
  area: { type: String },
  address: { type: String },
  description: { type: String },
  furnished: { type: String, default: 'Furnished' },
  coordinates: {
    lat: { type: Number },
    lng: { type: Number },
  },
  capacity: { type: Number, required: true },
  wardenName: { type: String, required: true },
  contactNumber: { type: String, required: true },
  price: { type: String, default: 'Contact for pricing' },
  gender: { type: String, default: 'All Genders' },
  image: { type: String, default: '/images/hero-peshawar.jpg' },
  images: { type: [String], default: [] },
  tag: { type: String, default: '' },
  amenities: { type: [String], default: [] },
  warden: { type: mongoose.Schema.Types.ObjectId, ref: 'Warden' },
  createdAt: { type: Date, default: Date.now },
});

const Warden = mongoose.models.Warden || mongoose.model('Warden', WardenSchema);
const Hostel = mongoose.models.Hostel || mongoose.model('Hostel', HostelSchema);

const WARDENS_DATA = [
  {
    key: 'tariq',
    name: 'Tariq Mehmood',
    email: 'tariq@qayam.site',
    password: 'Qayam@2026',
    phone: '0300 9142810',
  },
  {
    key: 'saima',
    name: 'Saima Afridi',
    email: 'saima@qayam.site',
    password: 'Qayam@2026',
    phone: '0333 9284512',
  },
  {
    key: 'kamran',
    name: 'Kamran Shinwari',
    email: 'kamran@qayam.site',
    password: 'Qayam@2026',
    phone: '0315 9047218',
  },
  {
    key: 'faisal',
    name: 'Faisal Khattak',
    email: 'faisal@qayam.site',
    password: 'Qayam@2026',
    phone: '0345 9183405',
  },
];

const HOSTELS_DATA = [
  // Warden 1: Tariq Mehmood (3 hostels — University Road & University Town)
  {
    wardenKey: 'tariq',
    name: 'Shibli Boys Hostel',
    gender: 'Boys',
    furnished: 'Furnished',
    city: 'Peshawar',
    area: 'University Road',
    location: 'University Road',
    address: 'Street 2, Opp. University of Peshawar Main Gate, University Road, Peshawar',
    coordinates: { lat: 34.0061, lng: 71.4841 },
    price: '12500',
    capacity: 64,
    tag: 'Near UoP Gate',
    amenities: ['WiFi', 'Mess', 'UPS/Generator', 'CCTV', 'Geyser', 'Study Room', 'Parking'],
    description:
      'Well-maintained boys hostel just a 3-minute walk from University of Peshawar and Islamia College. Offers airy 2-seater and 3-seater furnished rooms with wooden study tables, 24/7 high-speed fiber Wi-Fi, clean 3-time mess facility, and solar + generator backup during load-shedding.',
    image: '/images/hostels/room-twin.jpg',
    images: [
      '/images/hostels/room-twin.jpg',
      '/images/hostels/study-lounge.jpg',
      '/images/hostels/dining-hall.jpg',
      '/images/hostels/exterior-academic.jpg',
    ],
  },
  {
    wardenKey: 'tariq',
    name: 'VIP Executive Boys Hostel',
    gender: 'Boys',
    furnished: 'Furnished',
    city: 'Peshawar',
    area: 'University Town',
    location: 'University Town',
    address: 'House 14-B, Circular Road, Near Town Police Station, University Town, Peshawar',
    coordinates: { lat: 33.9988, lng: 71.4976 },
    price: '18500',
    capacity: 42,
    tag: 'Executive',
    amenities: ['WiFi', 'AC', 'Mess', 'UPS/Generator', 'CCTV', 'Geyser', 'Laundry', 'Parking'],
    description:
      'Quiet, executive-grade residence in the heart of University Town designed for UET, UoP, and KMC students as well as CSS aspirants. Features 1-seater and 2-seater AC rooms with attached baths, weekly laundry service, dedicated car & bike parking, and biometric gate access.',
    image: '/images/hostels/room-executive.jpg',
    images: [
      '/images/hostels/room-executive.jpg',
      '/images/hostels/exterior-villa.jpg',
      '/images/hostels/study-lounge.jpg',
      '/images/hostels/dining-hall.jpg',
    ],
  },
  {
    wardenKey: 'tariq',
    name: 'Lalazar Girls Residence',
    gender: 'Girls',
    furnished: 'Furnished',
    city: 'Peshawar',
    area: 'University Town',
    location: 'University Town',
    address: 'Lane 5, Lalazar Colony, University Town, Peshawar',
    coordinates: { lat: 34.0014, lng: 71.4952 },
    price: '14000',
    capacity: 48,
    tag: '24/7 Female Warden',
    amenities: ['WiFi', 'AC', 'Mess', 'UPS/Generator', 'CCTV', 'Geyser', 'Laundry'],
    description:
      'Peaceful, gated girls residence in Lalazar Colony with a full-time female warden and 24/7 CCTV surveillance. Walking distance to University of Peshawar and Khyber Medical College, with hygienic home-style meals, clean attached bathrooms, and uninterrupted power backup.',
    image: '/images/hostels/room-girls-1.jpg',
    images: [
      '/images/hostels/room-girls-1.jpg',
      '/images/hostels/exterior-modern.jpg',
      '/images/hostels/dining-hall.jpg',
      '/images/hostels/study-lounge.jpg',
    ],
  },

  // Warden 2: Saima Afridi (3 hostels — Girls Hostels across Univ Road, Hayatabad & Saddar)
  {
    wardenKey: 'saima',
    name: 'University Girls Hostel',
    gender: 'Girls',
    furnished: 'Furnished',
    city: 'Peshawar',
    area: 'University Road',
    location: 'University Road',
    address: 'Plot 9, Near Islamia College BRT Station & UET Gate 2, University Road, Peshawar',
    coordinates: { lat: 34.0044, lng: 71.4879 },
    price: '11500',
    capacity: 56,
    tag: 'BRT Walking Distance',
    amenities: ['WiFi', 'Mess', 'UPS/Generator', 'CCTV', 'Geyser', 'Study Room', 'Laundry'],
    description:
      'Trusted girls hostel right beside Islamia College BRT Station and UET Peshawar. Offers clean 2, 3, and 4-seater rooms with personal lockers, quiet study hall, strict visitor verification policy, resident female caretaker, and nutritious daily mess.',
    image: '/images/hostels/room-bright.jpg',
    images: [
      '/images/hostels/room-bright.jpg',
      '/images/hostels/study-lounge.jpg',
      '/images/hostels/dining-hall.jpg',
      '/images/hostels/exterior-academic.jpg',
    ],
  },
  {
    wardenKey: 'saima',
    name: 'Hayatabad Medical Girls Hostel',
    gender: 'Girls',
    furnished: 'Furnished',
    city: 'Peshawar',
    area: 'Hayatabad',
    location: 'Hayatabad',
    address: 'Sector N-2, Phase 4, Near Hayatabad Medical Complex (HMC) & KMU, Hayatabad, Peshawar',
    coordinates: { lat: 33.9748, lng: 71.4455 },
    price: '15500',
    capacity: 44,
    tag: 'Near KMU & HMC',
    amenities: ['WiFi', 'AC', 'Mess', 'UPS/Generator', 'CCTV', 'Geyser', 'Study Room', 'Laundry'],
    description:
      'Purpose-built residence in Hayatabad Phase 4 tailored for KMU, RMI, and HMC female medical students and house officers. Features spacious sunlit bedrooms, silent exam study lounge, 24/7 security guard, solar backup, and clean drinking water filtration.',
    image: '/images/hostels/room-cozy.jpg',
    images: [
      '/images/hostels/room-cozy.jpg',
      '/images/hostels/exterior-residential.jpg',
      '/images/hostels/study-lounge.jpg',
      '/images/hostels/dining-hall.jpg',
    ],
  },
  {
    wardenKey: 'saima',
    name: 'Al-Zehra Working Women & Girls Hostel',
    gender: 'Girls',
    furnished: 'Furnished',
    city: 'Peshawar',
    area: 'Saddar',
    location: 'Saddar',
    address: 'Street 6, Off Mall Road, Near Saddar Bazaar BRT Station, Saddar, Peshawar',
    coordinates: { lat: 34.0012, lng: 71.5446 },
    price: '16500',
    capacity: 36,
    tag: 'Working Women & Students',
    amenities: ['WiFi', 'AC', 'UPS/Generator', 'CCTV', 'Geyser', 'Kitchen', 'Laundry'],
    description:
      'Safe, central residence in Saddar Cantonment ideal for working women, NGO staff, and Edwards College students. Includes private & twin furnished rooms, shared modern self-catering kitchen, high-speed internet, and direct 2-minute access to Saddar BRT.',
    image: '/images/hostels/room-clean.jpg',
    images: [
      '/images/hostels/room-clean.jpg',
      '/images/hostels/exterior-modern.jpg',
      '/images/hostels/dining-hall.jpg',
      '/images/hostels/room-girls-1.jpg',
    ],
  },

  // Warden 3: Kamran Shinwari (2 hostels — Hayatabad Phase 5 & Phase 3)
  {
    wardenKey: 'kamran',
    name: 'RMC Boys Hostel',
    gender: 'Boys',
    furnished: 'Furnished',
    city: 'Peshawar',
    area: 'Hayatabad',
    location: 'Hayatabad',
    address: 'Sector K-3, Phase 5, Near Rehman Medical Institute (RMI), Hayatabad, Peshawar',
    coordinates: { lat: 33.9684, lng: 71.4369 },
    price: '11000',
    capacity: 52,
    tag: 'Near RMI & KMU',
    amenities: ['WiFi', 'Mess', 'UPS/Generator', 'CCTV', 'Geyser', 'Study Room', 'Parking'],
    description:
      'Clean, disciplined boys hostel in Phase 5 Hayatabad minutes from Rehman Medical Institute, KMU, and ICMS. Offers bright tiled rooms, fresh daily mess, dedicated motorcycle parking, full UPS/solar power backup, and peaceful surroundings near a green park.',
    image: '/images/hostels/exterior-villa.jpg',
    images: [
      '/images/hostels/exterior-villa.jpg',
      '/images/hostels/room-modern-1.jpg',
      '/images/hostels/study-lounge.jpg',
      '/images/hostels/dining-hall.jpg',
    ],
  },
  {
    wardenKey: 'kamran',
    name: 'Cyber Scholars Boys Hostel',
    gender: 'Boys',
    furnished: 'Furnished',
    city: 'Peshawar',
    area: 'Hayatabad',
    location: 'Hayatabad',
    address: 'Bacha Khan Road, Phase 3, Near IMSciences & Tatara Park, Hayatabad, Peshawar',
    coordinates: { lat: 33.9781, lng: 71.4492 },
    price: '12000',
    capacity: 60,
    tag: 'Fiber Wi-Fi',
    amenities: ['WiFi', 'AC', 'Mess', 'UPS/Generator', 'CCTV', 'Laundry', 'Parking'],
    description:
      'Modern student hostel in Phase 3 Hayatabad popular with IMSciences, CECOS, and Iqra University students. Equipped with dual-ISP fiber Wi-Fi for online classes and freelancing, optional AC rooms, clean dining hall, and easy transport onto Ring Road and BRT.',
    image: '/images/hostels/room-modern-1.jpg',
    images: [
      '/images/hostels/room-modern-1.jpg',
      '/images/hostels/exterior-residential.jpg',
      '/images/hostels/study-lounge.jpg',
      '/images/hostels/dining-hall.jpg',
    ],
  },

  // Warden 4: Faisal Khattak (2 hostels — Abdara Road & Board Bazaar)
  {
    wardenKey: 'faisal',
    name: 'Abdara Scholars Boys Hostel',
    gender: 'Boys',
    furnished: 'Furnished',
    city: 'Peshawar',
    area: 'Abdara Road',
    location: 'Abdara Road',
    address: 'Street 3, Main Abdara Road, 200m from Abdara BRT Station, Peshawar',
    coordinates: { lat: 33.9982, lng: 71.5038 },
    price: '10500',
    capacity: 58,
    tag: 'Student Favorite',
    amenities: ['WiFi', 'Mess', 'UPS/Generator', 'CCTV', 'Geyser', 'Parking'],
    description:
      'Conveniently located on Abdara Road close to UET Peshawar, Peshawar University, and Abdara food street. Offers budget-friendly 2-seater and 3-seater rooms with sturdy beds, mattresses, study tables, filtered water, hot geysers in winter, and 24/7 caretaker support.',
    image: '/images/hostels/exterior-academic.jpg',
    images: [
      '/images/hostels/exterior-academic.jpg',
      '/images/hostels/room-twin.jpg',
      '/images/hostels/dining-hall.jpg',
      '/images/hostels/study-lounge.jpg',
    ],
  },
  {
    wardenKey: 'faisal',
    name: 'Hamdard Student Boys Hostel',
    gender: 'Boys',
    furnished: 'Furnished',
    city: 'Peshawar',
    area: 'Board Bazaar',
    location: 'Board Bazaar',
    address: 'Shaheen Town Link Road, Near Agriculture University & Board Bazaar BRT, Peshawar',
    coordinates: { lat: 34.0094, lng: 71.4718 },
    price: '8500',
    capacity: 70,
    tag: 'Best Budget',
    amenities: ['WiFi', 'Mess', 'UPS/Generator', 'CCTV', 'Geyser'],
    description:
      'Affordable, clean student hostel in Board Bazaar within walking distance of Agriculture University Peshawar and Forest Institute. Designed for budget-conscious students seeking honest monthly rent, dependable electricity backup, clean rooms, and homestyle mess.',
    image: '/images/hostels/exterior-modern.jpg',
    images: [
      '/images/hostels/exterior-modern.jpg',
      '/images/hostels/room-modern-1.jpg',
      '/images/hostels/dining-hall.jpg',
      '/images/hostels/room-twin.jpg',
    ],
  },
];

async function seed() {
  console.log('Connecting to MongoDB...');
  await mongoose.connect(process.env.MONGO_URI);

  const prevWardens = await Warden.countDocuments();
  const prevHostels = await Hostel.countDocuments();
  console.log(`Existing records -> Wardens: ${prevWardens}, Hostels: ${prevHostels}`);

  await Hostel.deleteMany({});
  await Warden.deleteMany({});
  console.log('Cleared old random wardens and hostels.');

  const wardenMap = {};
  for (const w of WARDENS_DATA) {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(w.password, salt);
    const created = await Warden.create({
      name: w.name,
      email: w.email,
      password: hashedPassword,
    });
    wardenMap[w.key] = { doc: created, meta: w };
    console.log(`Created Warden: ${created.name} <${created.email}>`);
  }

  let count = 0;
  for (const h of HOSTELS_DATA) {
    const owner = wardenMap[h.wardenKey];
    const created = await Hostel.create({
      name: h.name,
      gender: h.gender,
      furnished: h.furnished,
      city: h.city,
      area: h.area,
      location: h.location,
      address: h.address,
      coordinates: h.coordinates,
      price: h.price,
      capacity: h.capacity,
      tag: h.tag,
      amenities: h.amenities,
      description: h.description,
      image: h.image,
      images: h.images,
      wardenName: owner.meta.name,
      contactNumber: owner.meta.phone,
      warden: owner.doc._id,
    });
    count++;
    console.log(`  [${count}/10] ${created.name} (${created.area}, ${created.gender}, PKR ${created.price}) -> ${owner.meta.name}`);
  }

  console.log(`\nDONE! Seeded ${WARDENS_DATA.length} wardens and ${count} Peshawar hostels.`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
