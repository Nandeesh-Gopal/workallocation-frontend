# 🚀 How to Run the React Native App

## Quick Start

### Option 1: Using PowerShell Script (Recommended)
```powershell
cd D:\Consultancy\myFirstRNApp
.\start-expo.ps1
```

### Option 2: Manual Command
```powershell
cd D:\Consultancy\myFirstRNApp
npx expo start --tunnel
```

### Option 3: For Local Network (Same WiFi)
```powershell
cd D:\Consultancy\myFirstRNApp
npx expo start --lan
```

## 📱 Viewing on Mobile Device

### Step 1: Install Expo Go
- **Android**: Download from [Google Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)
- **iOS**: Download from [App Store](https://apps.apple.com/app/expo-go/id982107779)

### Step 2: Scan QR Code
- After running the start command, a QR code will appear in your terminal
- **Android**: Open Expo Go app → Tap "Scan QR code" → Scan the code
- **iOS**: Open Camera app → Point at QR code → Tap the notification

### Step 3: Wait for App to Load
- The app will download and start automatically
- First load may take 30-60 seconds

## 🔧 Troubleshooting

### QR Code Not Showing?
1. Try `npx expo start --tunnel` (tunnel mode)
2. Try `npx expo start --lan` (if on same WiFi)
3. Make sure your terminal supports QR code display

### Connection Issues?
1. Ensure phone and computer are on same network (for LAN mode)
2. For tunnel mode, ensure internet connection is stable
3. Check firewall settings

### App Not Loading?
1. Check if backend server is running on `http://localhost:5000`
2. Update API URL in `services/api.ts` if needed
3. Clear cache: `npx expo start --clear`

## 📋 App Features

### Authentication
- Login/Signup screens
- Role-based access (Employee/Supervisor)

### Employee Features
- Dashboard with assigned jobs
- Job completion tracking
- Finance dashboard
- Job history

### Supervisor Features
- Dashboard with statistics
- Employee management
- Job management
- Allocation management
- Wage rules and calculations

### Finance Features
- Transaction tracking
- Income/Expense/Savings
- Balance calculation

## 🛠️ Development

### Start Backend Server
```bash
cd D:\Consultancy\server
npm start
```

### API Configuration
The app connects to: `http://localhost:5000/api`
- For Android emulator: Automatically uses `10.0.2.2:5000`
- For physical device: Use your computer's IP address (e.g., `192.168.1.100:5000`)

### Update API URL
Edit `services/api.ts` or set environment variable:
```powershell
$env:EXPO_PUBLIC_API_URL = "http://YOUR_IP:5000/api"
```

## 📝 Notes
- First time setup may require installing dependencies: `npm install`
- The app uses Expo Router for navigation
- All authentication is handled via SecureStore
- Dark theme is applied throughout

