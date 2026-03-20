# 💼 Focus Engineering HRMS

A comprehensive Human Resource Management and Sales Tracking system with Web Portal, Desktop App, Mobile App, and Firebase Backend.

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ installed
- Firebase account (for backend)
- Expo Go app (for mobile testing)

### 1. Backend Server
```bash
cd backend
npm install
npm run dev
```
Server runs on `http://localhost:5000`

### 2. Web Portal
```bash
npm install
npm run dev
```
Portal available at `http://localhost:5173`

### 3. Mobile App (Optional)
```bash
cd mobile-app
npm install
npx expo start
```
Scan QR code with Expo Go app

### 4. Desktop App (Optional)
```bash
npm run electron
```

## 📦 Project Structure

```
HR_FE-main/
├── backend/          # Node.js + Express API
├── src/              # React web portal
├── mobile-app/       # Expo mobile app
├── electron-app/     # Desktop wrapper
└── public/           # Static assets
```

## 🔑 Default Credentials
- **Admin:** `admin@company.com` / `password`

## 🛠️ Build for Production

### Web Build
```bash
npm run build
```

### Desktop Build
```bash
npm run build:electron
```

## 📝 Features
- ✅ Employee Management
- ✅ Attendance Tracking
- ✅ GPS-based Field Tracking
- ✅ KM Travel Monitoring
- ✅ Sales Visit Logging
- ✅ Real-time Dashboard
- ✅ Multi-platform Support

## 🔗 Tech Stack
- **Frontend:** React + Vite
- **Backend:** Node.js + Express
- **Database:** Google Firestore
- **Mobile:** React Native (Expo)
- **Desktop:** Electron

---

**Developed by Focus Engineering Team**
