# CampusFind — IIT Patna Lost & Found Portal 🎓

A modern, responsive full-stack **MERN** (MongoDB, Express, React 18, Node.js) web application designed for the campus community of **Indian Institute of Technology Patna (IIT Patna)**. Students and faculty can freely browse lost belongings, report missing items, and connect directly via mobile phone to recover misplaced gear.

---

## ✨ Key Features & Capabilities

- **Public Discovery & Access**: Anyone on campus can browse, filter, and search lost & found listings without needing to log in.
- **Campus Authentication**: Secure registration and login using student/faculty campus email and hashed passwords (powered by **JWT** & **bcryptjs**).
- **Strict Ownership & Access Control**:
  - Anyone can view and search items.
  - Users must sign in to submit a report.
  - **Only the original publisher** who reported an item has permission to **Edit**, **Delete**, or **Mark as Resolved / Claimed**.
- **Direct Cloudinary Image Upload**:
  - Drag-and-drop or file browser picker supporting **JPEG, JPG, PNG, and WEBP** (up to 5MB).
  - Direct memory buffer streaming to **Cloudinary** via Multer.
  - Structured preview container with "Change Photo" and "Remove" controls with zero UI overlap.
- **Mobile-Only Contact Validation**:
  - Requires a valid 10-digit mobile number for direct recovery coordination.
  - Direct **Call Reporter** button on item detail pages.
- **Clickable Media Cards**:
  - Clicking either the **photo** or the **title** on any item card navigates directly to full details.
- **Resolved / Claimed State**:
  - Items marked as resolved display a prominent green **CLAIMED / RESOLVED** stamp overlay on images and badges on listing cards.
- **IIT Patna Branding & Soft Pastel Theme**:
  - Clean light pastel aesthetic (lavender, peach, soft mint, gentle borders).
  - Integrated IIT Patna logo across navbar, footer, auth pages, and fallback cards.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite, React Router DOM v6, Axios, Lucide React Icons |
| **Styling** | Vanilla CSS3, Custom CSS Variables, Google Fonts (Inter & Manrope) |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB (Local Community Server or MongoDB Atlas) with Mongoose |
| **Authentication** | JSON Web Tokens (JWT), bcryptjs |
| **Image Storage** | Cloudinary SDK, Multer Memory Storage |

---

## 📁 Project Directory Structure

```text
Lost-Found/
├── client/                         # React 18 Frontend (Vite)
│   ├── public/
│   │   ├── logo.png                # IIT Patna Official Logo
│   │   └── vite.svg
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── Navbar.jsx          # Header with logo, brand, nav links & auth state
│   │   │   ├── ItemCard.jsx        # Clickable media card with status badges & stamp
│   │   │   ├── SearchBar.jsx       # Real-time search with clear trigger
│   │   │   ├── ImageUploader.jsx   # Cloudinary drag-and-drop uploader & preview
│   │   │   └── Footer.jsx          # Campus community footer
│   │   ├── context/
│   │   │   └── AuthContext.jsx     # Global authentication provider (JWT persist)
│   │   ├── pages/
│   │   │   ├── Home.jsx            # Clean hero section, search & recent items
│   │   │   ├── BrowseItems.jsx     # Category, type (lost/found), and status filters
│   │   │   ├── ReportItem.jsx      # Multi-field lost/found submission form
│   │   │   ├── ItemDetails.jsx     # Detail view, publisher controls & call action
│   │   │   ├── EditItem.jsx        # Owner-only edit report form
│   │   │   ├── Login.jsx           # Campus email sign in page
│   │   │   ├── Register.jsx        # New user registration page
│   │   │   └── NotFound.jsx        # 404 page
│   │   ├── services/
│   │   │   └── itemService.js      # Axios client with auto Bearer token injection
│   │   ├── App.jsx                 # Route configurations & app wrapper
│   │   ├── main.jsx                # React root mount point
│   │   └── index.css               # Design tokens, buttons, cards & utility styles
│   ├── index.html                  # HTML entry with IIT Patna favicon
│   ├── vite.config.js
│   ├── package.json
│   └── .env
│
├── server/                         # Node.js Express REST API
│   ├── config/
│   │   ├── db.js                   # Mongoose connection to MongoDB
│   │   └── cloudinary.js           # Cloudinary SDK credentials configuration
│   ├── controllers/
│   │   ├── authController.js       # Register, login, and get current user
│   │   └── itemController.js       # CRUD operations, search filters & owner authorization
│   ├── middleware/
│   │   ├── authMiddleware.js       # JWT token verification (protect & optionalAuth)
│   │   └── errorMiddleware.js      # Centralized error handler & 404 handler
│   ├── models/
│   │   ├── User.js                 # User schema with bcrypt password hashing
│   │   └── Item.js                 # Item schema with text search indexes & mobile validation
│   ├── routes/
│   │   ├── authRoutes.js           # Endpoints for /api/auth
│   │   ├── itemRoutes.js           # Endpoints for /api/items
│   │   └── uploadRoutes.js         # Endpoints for /api/upload (Cloudinary stream)
│   ├── server.js                   # Express server entry point
│   ├── package.json
│   ├── .env
│   └── .env.example
│
├── .gitignore
└── README.md
```

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js** (v18.0.0 or higher recommended)
- **npm** (v9.0.0 or higher)
- **MongoDB** (Local instance running on `mongodb://127.0.0.1:27017` or a free MongoDB Atlas URI)
- **Cloudinary Account** (Free tier account from [cloudinary.com](https://cloudinary.com/))

---

### 2. Backend Setup (`server/`)

1. Open your terminal and move into the `server` directory:
   ```bash
   cd server
   ```

2. Install backend dependencies:
   ```bash
   npm install
   ```

3. Create or configure your `server/.env` file:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/lostfound
   CLIENT_URL=http://localhost:5173

   # JWT Secret Key
   JWT_SECRET=your_jwt_secret_key_here

   # Cloudinary Credentials (from Cloudinary Dashboard)
   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret
   ```

4. Start the backend server:
   ```bash
   # Development mode with hot-reload:
   npm run dev

   # Standard start:
   npm start
   ```
   The backend API will run at **http://localhost:5000**.

---

### 3. Frontend Setup (`client/`)

1. Open a new terminal window and navigate into `client`:
   ```bash
   cd client
   ```

2. Install frontend dependencies:
   ```bash
   npm install
   ```

3. Configure your `client/.env` file:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

4. Launch the Vite development server:
   ```bash
   npm run dev
   ```
   Open **http://localhost:5173** in your browser.

---

## 🔒 Security & Rules Summary

1. **Password Encryption**: Passwords are automatically hashed with salted `bcryptjs` before being stored in MongoDB.
2. **Authorization Guards**: Edit and delete operations strictly verify `req.user._id === item.user._id` on the server before mutating data.
3. **File Filter**: Uploads are restricted to image formats (`.jpg, .jpeg, .png, .webp`) with a 5MB maximum limit.
4. **Input Sanitization**: Contact information strictly validates mobile numbers (10 digits) to keep communication direct and spam-free.
