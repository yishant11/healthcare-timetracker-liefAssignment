# Healthcare Worker Time Tracking System

A comprehensive web application for healthcare organizations to manage staff clock-in/clock-out with location-based verification.

## 🚀 Live Demo
**[View Live Application](https://rococo-dango-9014f4.netlify.app)**

## 📱 Screenshots
![Dashboard](screenshots/dashboard.png)

## ✨ Features

### For Care Workers
- 📍 **Location-based Clock In/Out** - GPS verification within workplace perimeter
- ⏱️ **Real-time Tracking** - Live shift duration and status
- 📝 **Optional Notes** - Add notes when clocking in/out
- 📊 **Personal Timesheet** - View your shift history
- 📱 **Mobile Responsive** - Works seamlessly on all devices

### For Managers
- 🎯 **Perimeter Settings** - Configure workplace boundaries (100m-10km)
- 👥 **Staff Monitoring** - Real-time view of clocked-in staff
- 📈 **Analytics Dashboard** - Average hours, daily stats, performance metrics
- 📍 **Location Tracking** - GPS coordinates for all clock events
- 📋 **Staff Management** - Manage team members and roles

## 🛠️ Tech Stack

**Frontend:**
- React.js 18
- Tailwind CSS
- Ant Design
- Geolocation API

**Backend:**
- Node.js
- Express.js
- MongoDB
- JWT Authentication
- Geospatial Queries

## 🚀 Quick Start

### Prerequisites
- Node.js (v16+)
- MongoDB
- Git

### Installation

1. **Clone the repository**
\`\`\`bash
git clone <healthcare-timetracker>
cd healthcare-timetracker
\`\`\`

2. **Install dependencies**
\`\`\`bash
npm run install-deps
\`\`\`

3. **Environment Setup**
Create `backend/.env`:
\`\`\`env
MONGODB_URI=mongodb://localhost:27017/healthcare-timetracker
JWT_SECRET=your-super-secret-key
PORT=5000
JWT_EXPIRE=7d
\`\`\`

4. **Start MongoDB**
\`\`\`bash
mongod
\`\`\`

5. **Run the application**
\`\`\`bash
npm run dev
\`\`\`

- Frontend: http://localhost:3000
- Backend: http://localhost:5000


## 🔐 Default Accounts

**Manager Account:**
- Username: `manager@hospital.com`
- Password: `manager123`

**Care Worker Account:**
- Username: `worker@hospital.com`
- Password: `worker123`

## 📱 Usage

1. **Register/Login** - Create account or use demo credentials
2. **Set Location** (Manager) - Configure workplace perimeter
3. **Clock In** (Worker) - Must be within perimeter
4. **Monitor Staff** (Manager) - View real-time dashboard
5. **Clock Out** (Worker) - End shift with optional notes
6. **View Analytics** (Manager) - Check performance metrics

## 🔧 API Endpoints

\`\`\`
POST /api/auth/register     # User registration
POST /api/auth/login        # User login
GET  /api/timesheets        # Get timesheets
POST /api/timesheets/clockin # Clock in
POST /api/timesheets/clockout # Clock out
GET  /api/organizations     # Get organization settings
\`\`\`

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License.

---

**Built with ❤️ for healthcare organizations**
