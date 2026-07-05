# PrintArcus Full Stack Print Management Platform

PrintArcus is a cloud-based printing and customization management platform designed for commercial printing operations. The system permits clients to configure print specifications, upload designs, calculate costs in real-time, and track production phases while admins oversee queue processing, assign designers, and review custom quotation inquiries.

---

## Technical Stack

* **Frontend**: React.js, Vite, Tailwind CSS, Framer Motion, Axios, React Router, Lucide Icons
* **Backend**: Node.js, Express.js
* **Database**: MongoDB (via Mongoose) with a built-in JSON File-based DB Failover (allowing immediate testing without installation)
* **File Processing**: Multer for artwork file size/type validations
* **Authentication**: JSON Web Token (JWT) with role-based dashboard route guards

---

## Project Structure

```
printarcus/
├── client/
│   ├── src/
│   │   ├── components/  # Navbars, Sidebars
│   │   ├── context/     # AuthContext (sessions), ThemeContext (dark mode)
│   │   ├── layouts/     # MainLayout, DashboardLayout
│   │   ├── pages/       # LandingPage, PlaceOrder, OrderTracking, Admin panels
│   │   └── services/    # api.js (Axios instance)
│   ├── index.html       # Web entrance with SEO meta tags
│   ├── tailwind.config.js
│   └── vite.config.js
├── server/
│   ├── config/          # db.js (MongoDB configuration with failover engine)
│   ├── controllers/     # authController, orderController, productController
│   ├── middleware/      # auth.js (JWT verify), upload.js (Multer)
│   ├── models/          # Mongoose models + mockDb.js local persist
│   ├── routes/          # API routers
│   ├── uploads/         # Local folder storing customer designs
│   └── server.js        # Express main setup file
└── README.md
```

---

## Live Review Credentials

To support immediate platform evaluations, the system automatically seeds testing credentials during database initialization:

### 1. Customer Portal Access
* **Email**: `customer@printarcus.com`
* **Password**: `customer123`
* *Allows checking order pipelines, requesting quote price updates, placing new print configs, and modifying address fields.*

### 2. Admin (CEO) Access
* **Email**: `admin@printarcus.com`
* **Password**: `admin123`
* *Allows managing order pipelines, updating production phases, assigning designer operators, updating custom quotations, and editing pricing.*

---

## Local Development Setup

Ensure you have [Node.js](https://nodejs.org) (v18+) installed.

### Step 1: Run the Backend API
1. Navigate to the server folder:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm start
   ```
   *Note: If no `MONGODB_URI` environment variable is defined in `server/.env`, the backend automatically launches using the built-in **local JSON database engine**, writing records locally under `server/data/`. This requires zero database configurations to run.*

### Step 2: Run the React Application
1. Open a new terminal and navigate to the client folder:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Access the web interface in your browser (usually `http://localhost:5173`).

---

## Deployment Architectures

### Production Server Checklist (EC2 + Nginx + PM2)
1. **Process Manager (PM2)**: Ensure the backend remains online inside Ubuntu by launching it through PM2:
   ```bash
   pm2 start server.js --name "printarcus-api"
   pm2 save
   ```
2. **Reverse Proxy (Nginx)**: Map requests on port 80 to the Express server running on port 5000:
   ```nginx
   server {
       listen 80;
       server_name api.printarcus.com;

       location / {
           proxy_pass http://localhost:5000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```
3. **Frontend hosting (Vercel)**: Connect your client directory repository directly to Vercel. Set the environment variable `VITE_API_URL` to point to your hosted EC2 backend address.
