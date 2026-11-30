/**
 * staticData.js
 * Single source of truth for all offline / demo data.
 * Every screen falls back to this when the backend is unreachable.
 */

// ── Stations ──────────────────────────────────────────────────────────────────
export const STATIC_STATIONS = [
  {
    _id      : 'demo-1',
    name     : 'Yano Charge – Indiranagar',
    operator : 'Yano Charge',
    address  : '100 Feet Road, Indiranagar',
    city     : 'Bengaluru',
    totalChargers    : 4,
    availableChargers: 3,
    isOpen24Hours    : true,
    amenities: ['Cafe', 'Restroom', 'Parking'],
    location : { type: 'Point', coordinates: [77.6403, 12.9719] },
  },
  {
    _id      : 'demo-2',
    name     : 'Yano Charge – Koramangala',
    operator : 'Yano Charge',
    address  : '80 Feet Road, Koramangala 4th Block',
    city     : 'Bengaluru',
    totalChargers    : 4,
    availableChargers: 2,
    isOpen24Hours    : true,
    amenities: ['Restroom', 'Parking', 'EV Lounge'],
    location : { type: 'Point', coordinates: [77.6195, 12.9279] },
  },
  {
    _id      : 'demo-3',
    name     : 'Yano Charge – Whitefield',
    operator : 'Yano Charge',
    address  : 'Whitefield Main Road',
    city     : 'Bengaluru',
    totalChargers    : 4,
    availableChargers: 4,
    isOpen24Hours    : true,
    amenities: ['Cafe', 'Parking'],
    location : { type: 'Point', coordinates: [77.7498, 12.9698] },
  },
  {
    _id      : 'demo-4',
    name     : 'Yano Charge – HSR Layout',
    operator : 'Yano Charge',
    address  : 'Sector 7, HSR Layout',
    city     : 'Bengaluru',
    totalChargers    : 4,
    availableChargers: 0,
    isOpen24Hours    : true,
    amenities: ['Restroom', 'Parking'],
    location : { type: 'Point', coordinates: [77.6547, 12.9012] },
  },
];

// ── Chargers (grouped by station) ─────────────────────────────────────────────
export const STATIC_CHARGERS = {
  'demo-1': [
    { _id: 'd1c1', chargerId: 'YANO-01-01', type: 'DC', speedKw: 50,  pricePerUnit: 18, connectorType: 'CCS2',   status: 'available', qrData: 'YANO_CHARGER_0101' },
    { _id: 'd1c2', chargerId: 'YANO-01-02', type: 'DC', speedKw: 50,  pricePerUnit: 18, connectorType: 'CCS2',   status: 'available', qrData: 'YANO_CHARGER_0102' },
    { _id: 'd1c3', chargerId: 'YANO-01-03', type: 'AC', speedKw: 7.4, pricePerUnit: 12, connectorType: 'Type 2', status: 'available', qrData: 'YANO_CHARGER_0103' },
    { _id: 'd1c4', chargerId: 'YANO-01-04', type: 'AC', speedKw: 7.4, pricePerUnit: 12, connectorType: 'Type 2', status: 'occupied',  qrData: 'YANO_CHARGER_0104' },
  ],
  'demo-2': [
    { _id: 'd2c1', chargerId: 'YANO-02-01', type: 'DC', speedKw: 50,  pricePerUnit: 18, connectorType: 'CCS2',   status: 'available', qrData: 'YANO_CHARGER_0201' },
    { _id: 'd2c2', chargerId: 'YANO-02-02', type: 'DC', speedKw: 50,  pricePerUnit: 18, connectorType: 'CCS2',   status: 'available', qrData: 'YANO_CHARGER_0202' },
    { _id: 'd2c3', chargerId: 'YANO-02-03', type: 'AC', speedKw: 7.4, pricePerUnit: 12, connectorType: 'Type 2', status: 'occupied',  qrData: 'YANO_CHARGER_0203' },
    { _id: 'd2c4', chargerId: 'YANO-02-04', type: 'AC', speedKw: 7.4, pricePerUnit: 12, connectorType: 'Type 2', status: 'occupied',  qrData: 'YANO_CHARGER_0204' },
  ],
  'demo-3': [
    { _id: 'd3c1', chargerId: 'YANO-03-01', type: 'DC', speedKw: 50,  pricePerUnit: 18, connectorType: 'CCS2',   status: 'available', qrData: 'YANO_CHARGER_0301' },
    { _id: 'd3c2', chargerId: 'YANO-03-02', type: 'DC', speedKw: 50,  pricePerUnit: 18, connectorType: 'CCS2',   status: 'available', qrData: 'YANO_CHARGER_0302' },
    { _id: 'd3c3', chargerId: 'YANO-03-03', type: 'AC', speedKw: 7.4, pricePerUnit: 12, connectorType: 'Type 2', status: 'available', qrData: 'YANO_CHARGER_0303' },
    { _id: 'd3c4', chargerId: 'YANO-03-04', type: 'AC', speedKw: 7.4, pricePerUnit: 12, connectorType: 'Type 2', status: 'available', qrData: 'YANO_CHARGER_0304' },
  ],
  'demo-4': [
    { _id: 'd4c1', chargerId: 'YANO-04-01', type: 'DC', speedKw: 50,  pricePerUnit: 18, connectorType: 'CCS2',   status: 'occupied',  qrData: 'YANO_CHARGER_0401' },
    { _id: 'd4c2', chargerId: 'YANO-04-02', type: 'DC', speedKw: 50,  pricePerUnit: 18, connectorType: 'CCS2',   status: 'occupied',  qrData: 'YANO_CHARGER_0402' },
    { _id: 'd4c3', chargerId: 'YANO-04-03', type: 'AC', speedKw: 7.4, pricePerUnit: 12, connectorType: 'Type 2', status: 'occupied',  qrData: 'YANO_CHARGER_0403' },
    { _id: 'd4c4', chargerId: 'YANO-04-04', type: 'AC', speedKw: 7.4, pricePerUnit: 12, connectorType: 'Type 2', status: 'occupied',  qrData: 'YANO_CHARGER_0404' },
  ],
};

// Flat list of all chargers with station info attached
export const STATIC_CHARGERS_FLAT = Object.entries(STATIC_CHARGERS).flatMap(
  ([stationId, chargers]) => {
    const station = STATIC_STATIONS.find((s) => s._id === stationId);
    return chargers.map((c) => ({ ...c, station }));
  }
);

// Look up a single station (with chargers) by _id
export const getStaticStation = (id) => {
  const station = STATIC_STATIONS.find((s) => s._id === id);
  if (!station) return null;
  return { ...station, chargers: STATIC_CHARGERS[id] ?? [] };
};

// Look up a single charger by _id across all stations
export const getStaticCharger = (id) =>
  STATIC_CHARGERS_FLAT.find((c) => c._id === id) ?? null;

// Look up a charger by its chargerId string (e.g. "YANO-01-01")
export const getStaticChargerByCode = (code) =>
  STATIC_CHARGERS_FLAT.find((c) => c.chargerId === code || c.qrData === code) ?? null;

// ── Wallet ────────────────────────────────────────────────────────────────────
export const STATIC_WALLET_BALANCE = 1500;

export const STATIC_TRANSACTIONS = [
  { _id: 't1', type: 'credit',  amount: 500,  description: 'Wallet Top-up',         reference: 'UPI-REF-001', createdAt: new Date(Date.now() - 7 * 86400000).toISOString() },
  { _id: 't2', type: 'debit',   amount: 72,   description: 'Charging – YANO-01-01', reference: 'SESSION-001', createdAt: new Date(Date.now() - 6 * 86400000).toISOString() },
  { _id: 't3', type: 'credit',  amount: 1000, description: 'Wallet Top-up',         reference: 'UPI-REF-002', createdAt: new Date(Date.now() - 4 * 86400000).toISOString() },
  { _id: 't4', type: 'debit',   amount: 54,   description: 'Charging – YANO-02-01', reference: 'SESSION-002', createdAt: new Date(Date.now() - 3 * 86400000).toISOString() },
  { _id: 't5', type: 'debit',   amount: 36,   description: 'Charging – YANO-03-02', reference: 'SESSION-003', createdAt: new Date(Date.now() - 2 * 86400000).toISOString() },
  { _id: 't6', type: 'credit',  amount: 500,  description: 'Wallet Top-up',         reference: 'UPI-REF-003', createdAt: new Date(Date.now() - 1 * 86400000).toISOString() },
  { _id: 't7', type: 'debit',   amount: 90,   description: 'Charging – YANO-01-02', reference: 'SESSION-004', createdAt: new Date(Date.now() - 3600000).toISOString() },
];

// ── Dashboard ─────────────────────────────────────────────────────────────────
export const STATIC_DASHBOARD = {
  totalSessions      : 4,
  totalUnitsConsumed : 21.2,
  totalExpenditure   : 252,
  recentSessions: [
    { _id: 's1', status: 'completed', energyConsumed: 6.0, cost: 90,  charger: { chargerId: 'YANO-01-02' }, station: { name: 'Yano Charge – Indiranagar' }  },
    { _id: 's2', status: 'completed', energyConsumed: 3.0, cost: 36,  charger: { chargerId: 'YANO-03-02' }, station: { name: 'Yano Charge – Whitefield' }    },
    { _id: 's3', status: 'completed', energyConsumed: 4.5, cost: 54,  charger: { chargerId: 'YANO-02-01' }, station: { name: 'Yano Charge – Koramangala' }   },
    { _id: 's4', status: 'completed', energyConsumed: 4.0, cost: 72,  charger: { chargerId: 'YANO-01-01' }, station: { name: 'Yano Charge – Indiranagar' }   },
  ],
};

// ── User / Profile ────────────────────────────────────────────────────────────
export const STATIC_USER = {
  name   : 'Demo User',
  email  : 'demo@yanocharge.app',
  phone  : '9999999999',
  initials: 'DU',
  walletBalance: STATIC_WALLET_BALANCE,
};
