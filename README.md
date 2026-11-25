# 🫀 SmartHeartCare — Heart Health Management System

![React](https://img.shields.io/badge/Frontend-React-61DAFB?logo=react&logoColor=white)
![.NET](https://img.shields.io/badge/Backend-ASP.NET%20Core%208-512BD4?logo=dotnet&logoColor=white)
![Flask](https://img.shields.io/badge/AI%20Service-Flask-000000?logo=flask&logoColor=white)
![SQL Server](https://img.shields.io/badge/Database-SQL%20Server-CC2927?logo=microsoftsqlserver&logoColor=white)

SmartHeartCare is a healthcare web application that supports heart-care management for patients and doctors. It combines a multilingual web interface, a secure backend, medical data management, blood donation coordination, and an AI-powered cardiac chatbot.

> Graduation project, developed as a team. Original team repository: https://github.com/YASSA111/SmartHeartCare

## 📋 Overview

**Patients** can register, manage their profile, book doctors, set medication reminders, request or offer blood, and chat with the AI cardiac assistant.

**Doctors** get a dashboard to search patients, view their medical records, and manage blood requests.

**Admins** have access to dashboard data and the secured APIs.

## 🏗️ Architecture

The project has three parts:

- **Frontend:** React.js, with all user-facing pages, dashboards and the chatbot UI.
- **Backend:** ASP.NET Core Web API for authentication, authorization, patient and doctor data, appointments, medications, blood requests, and forwarding chatbot requests.
- **AI Service:** Python Flask service connected to the Google Gemini API.

```
React Frontend → ASP.NET Core API → Database
React ChatBot  → ASP.NET /api/AiChat → Python /api/chat → Gemini API → back to React
```

## ✨ Key Features

- **Authentication:** JWT-based login, patient and doctor registration, role-based authorization (Patient, Doctor, Admin)
- **Patient tools:** profile management, doctor booking, medication reminders, blood donation/request, educational pages (food, exercise, medical library)
- **Doctor tools:** dashboard, patient search by name or ID, full patient records (appointments, medications, vitals, medical tests, health plans), blood request management
- **AI Chatbot (HeartBeat Bot):** cardiac-focused assistant in English and Arabic, with quick prompts for common topics (ECG, blood pressure, heart failure, atrial fibrillation, heart attack, nutrition, emergency symptoms)
- **Blood Request System:** submit offers or needs with blood group, urgency, location and contact details
- **Multilingual UI:** English and Arabic
- **Dark / Light mode**

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, React Router, Axios, CSS3 |
| Backend | ASP.NET Core 8, Entity Framework Core, SQL Server, JWT |
| AI Service | Python 3, Flask, Flask-CORS, Google Gemini API, Requests |

## 📁 Project Structure

```
Smart-Heart-Care/
├── SmartHeartCare frontend/   # React app (src/pages, src/components, App.js)
├── SmartHeartCare backend/    # ASP.NET Core API
│   ├── Controllers/           # Auth, Patients, Doctors, Dashboard, BloodRequests,
│   │                          # Appointments, Medications, Vitals, MedicalTests,
│   │                          # HealthPlans, AiChat
│   ├── Services/              # Business logic
│   ├── Domain/                # Entities and enums
│   ├── Persistence/           # Database context and migrations
│   └── Shared/                # DTOs and mapping profiles
└── chatbot/                   # Python Flask AI service (server.py, requirements.txt)
```

## 🚀 Installation & Setup

**Prerequisites:** Node.js 14+, .NET 8 SDK, Python 3.8+, SQL Server (LocalDB or full), and a Google Gemini API key.

### 1. Clone

```bash
git clone https://github.com/mariammahrous002-cpu/Smart-Heart-Care.git
cd Smart-Heart-Care
```

### 2. Backend (ASP.NET Core)

```bash
cd "SmartHeartCare backend"
dotnet restore
# set your database connection string in appsettings.json, then:
dotnet ef database update
dotnet run --project "Smart Heart Care\Smart Heart Care.csproj" --launch-profile http
```

Runs at `http://localhost:5163`

### 3. AI Service (Python)

```bash
cd chatbot
python -m venv venv
venv\Scripts\activate        # macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
python server.py
```

Runs at `http://localhost:5000`. Provide your own Gemini API key as an environment variable. Never commit it to the repository.

### 4. Frontend (React)

```bash
cd "SmartHeartCare frontend"
npm install
npm start
```

Runs at `http://localhost:3000`

## 🔌 Main API Endpoints

| Area | Examples |
|---|---|
| Auth | `POST /api/Auth/register`, `POST /api/Auth/login`, `GET /api/Auth/me` |
| Patients | `GET /api/Patients/me`, `PUT /api/Patients/me` |
| Doctors | `GET /api/Doctors`, `PATCH /api/Doctors/{id}/availability` |
| Blood Requests | `GET /api/BloodRequests`, `POST /api/BloodRequests`, `DELETE /api/BloodRequests/{id}` |
| Dashboard | `GET /api/Dashboard/patient`, `/doctor`, `/admin` |
| AI Chatbot | `POST /api/AiChat` |

## 🔒 Security

- JWT token-based authentication
- Role-based authorization for Patients, Doctors and Admins
- Passwords are hashed before storage
- Gemini API key is used server-side only, never exposed to the browser
- CORS configuration for cross-origin requests

## 🎯 Future Enhancements

- Mobile application
- Real-time notifications
- Video consultation
- Wearable / IoT integration
- Machine learning for risk prediction
- Prescription management

## 📄 License

Educational graduation project.

## 🙏 Acknowledgments

Google Gemini API, ASP.NET Core, React.js, and Flask.
