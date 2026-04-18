# 🛕 Mandir Admin Panel

A clean and simple admin panel built to manage devotional content for the Mandir mobile application. This panel allows admins to control app content like home banner, quotes, mandir details, and more.

---

## 🚀 Tech Stack

* Next.js (App Router)
* Tailwind CSS
* JavaScript (Client Components)
* REST API Integration (Node.js backend)

---

## 📌 Features

* 🔐 Admin Login (JWT Authentication)
* 📊 Dashboard (Basic Overview UI)
* 🧭 Sidebar Navigation (Responsive + Collapsible)
* 🏠 Home Management (Banner & Daily Quote)
* 🛕 Mandir Information Management
* 🎵 Aarti / Bhajan Section (UI Ready)
* 🔒 Route Protection (Token-based)
* 🚪 Logout Functionality

---

## 📁 Project Structure

```
app/
 ├── login/
 ├── dashboard/
 │    ├── page.tsx
 │    ├── home/
 │    ├── mandir/
 │    ├── aarti/
 │    └── layout.tsx
```

---

## ⚙️ Setup Instructions

### 1. Clone the Repository

```bash
git clone https://github.com/mkrounta/mandir-admin.git
cd mandir-admin
```

---

### 2. Install Dependencies

```bash
npm install
```

---

### 3. Run Development Server

```bash
npm run dev
```

Open in browser:

```
http://localhost:3000
```

---

## 🔗 Backend Connection

Make sure backend is running on:

```
http://localhost:5000
```

APIs used:

* `/api/admin/login`
* `/api/home`
* `/api/home/update`
* `/api/mandir`
* `/api/mandir/update`

---

## 🔐 Authentication

* JWT token is stored in localStorage
* Protected routes under `/dashboard`
* Unauthorized users are redirected to login page

---

## 📌 Notes

* This panel is designed for simplicity and speed
* UI is responsive and works across devices
* Built as part of a larger Mandir App system (Flutter + Node.js)

---

## 🚀 Future Improvements

* File upload UI (image/audio)
* Aarti/Bhajan CRUD
* Category & content management
* Better dashboard analytics

---

## 👨‍💻 Developer

Developed by **Munish Rounta**

---

## 📄 License

This project is for internal / client use.
