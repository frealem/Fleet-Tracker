# FleetPulse

Multi-tenant fleet management and real-time GPS dispatch platform. Built to connect freight managers, drivers, and shippers on a live map without paid map APIs.

## Stack
- **Framework:** Next.js (App Router) & TypeScript
- **Database:** MongoDB & Mongoose
- **Auth:** NextAuth.js (Role-based: SuperAdmin, Manager, Driver, Customer)
- **Maps:** Leaflet & OpenStreetMap (keyless)
- **Styling:** Tailwind CSS

## Core Features
- **Multi-Tenant Dispatch:** Isolated company fleets with role-restricted dashboards.
- **Live GPS Tracking:** Real-time browser geolocation streaming from driver to customer and manager.
- **Trip Lifecycle:** Strict status transitions (`PENDING` → `DISPATCHED` → `IN_TRANSIT` → `DELIVERED`) with automatic vehicle release.

## Setup

```bash
git clone [https://github.com/yourusername/fleetpulse.git](https://github.com/yourusername/fleetpulse.git)
cd fleetpulse
npm install
```

Add `.env.local`:

```env
MONGODB_URI=your_mongodb_connection_string
NEXTAUTH_SECRET=your_secret_key
NEXTAUTH_URL=http://localhost:3000
```

Run locally:

```bash
npm run dev
```

## Author
**Frealem Tekalign Maru**
