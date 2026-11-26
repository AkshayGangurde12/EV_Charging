require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Station = require('./models/Station');
const Charger = require('./models/Charger');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/yano_charge_demo', {
      serverSelectionTimeoutMS: 5000
    });

    await User.deleteMany();
    await Station.deleteMany();
    await Charger.deleteMany();

    // Demo user (also reachable via OTP login with phone 9999999999)
    const demoUser = await User.create({
      name: 'Demo User',
      email: 'demo@yanocharge.app',
      phone: '9999999999',
      password: 'demo1234',
      walletBalance: 1500
    });

    const stations = [
      {
        name: 'Yano Charge - Indiranagar',
        operator: 'Yano Charge',
        address: '100 Feet Road, Indiranagar, Bengaluru, Karnataka 560038',
        city: 'Bengaluru',
        location: { type: 'Point', coordinates: [77.6403, 12.9719] },
        image: 'https://images.unsplash.com/photo-1559234457-32021c99e8a4?w=800&q=80',
        amenities: ['Cafe', 'Restroom', 'Parking']
      },
      {
        name: 'Yano Charge - Koramangala',
        operator: 'Yano Charge',
        address: '80 Feet Road, Koramangala 4th Block, Bengaluru, Karnataka 560034',
        city: 'Bengaluru',
        location: { type: 'Point', coordinates: [77.6195, 12.9279] },
        image: 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&q=80',
        amenities: ['Restroom', 'Parking', 'EV Lounge']
      },
      {
        name: 'Yano Charge - Whitefield',
        operator: 'Yano Charge',
        address: 'Whitefield Main Road, Bengaluru, Karnataka 560066',
        city: 'Bengaluru',
        location: { type: 'Point', coordinates: [77.7498, 12.9698] },
        image: 'https://images.unsplash.com/photo-1543994272-41e5330169c2?w=800&q=80',
        amenities: ['Cafe', 'Parking']
      },
      {
        name: 'Yano Charge - HSR Layout',
        operator: 'Yano Charge',
        address: 'Sector 7, HSR Layout, Bengaluru, Karnataka 560102',
        city: 'Bengaluru',
        location: { type: 'Point', coordinates: [77.6547, 12.9012] },
        image: 'https://images.unsplash.com/photo-1507545176117-092b0a9e7626?w=800&q=80',
        amenities: ['Restroom', 'Parking']
      }
    ];

    const createdStations = await Station.insertMany(stations);

    const chargers = [];
    createdStations.forEach((station, sIdx) => {
      // 3-4 chargers per station, mix of AC/DC, speeds, prices, statuses
      const configs = [
        { type: 'DC', speedKw: 50, pricePerUnit: 18, connector: 'CCS2', status: 'available' },
        { type: 'DC', speedKw: 50, pricePerUnit: 18, connector: 'CCS2', status: 'available' },
        { type: 'AC', speedKw: 7.4, pricePerUnit: 12, connector: 'Type 2', status: 'available' },
        { type: 'AC', speedKw: 7.4, pricePerUnit: 12, connector: 'Type 2', status: 'occupied' }
      ];
      configs.forEach((c, cIdx) => {
        chargers.push({
          station: station._id,
          chargerId: `YANO-${String(sIdx + 1).padStart(2, '0')}-${String(cIdx + 1).padStart(2, '0')}`,
          type: c.type,
          speedKw: c.speedKw,
          pricePerUnit: c.pricePerUnit,
          connectorType: c.connector,
          status: c.status,
          qrData: `YANO_CHARGER_${String(sIdx + 1).padStart(2, '0')}${String(cIdx + 1).padStart(2, '0')}`
        });
      });
    });

    await Charger.insertMany(chargers);

    console.log('✅ Seeded: 1 user, 4 stations', chargers.length, 'chargers');
    console.log('   Demo login: demo@yanocharge.app / demo1234');
    console.log('   Demo OTP phone: 9999999999, OTP: 123456');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error.message);
    process.exit(1);
  }
};

seedData();
