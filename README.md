# Multi-Module API Server

A Node.js Express server with modular architecture supporting multiple databases and separate routing for different business modules.

## 🏗️ Architecture

This application follows a modular architecture where each business module has:
- Its own MongoDB database
- Separate route handlers
- Independent data models
- Isolated business logic

## 📁 Project Structure

```
extraBackend/
├── config/
│   ├── database.js          # Database connection management
│   └── README.md            # Database configuration guide
├── drcaptab/
│   └── routes.js            # Dr. Captab Life API routes
├── jindalhc/
│   └── routes.js            # Jindal Healthcare API routes
├── index.js                 # Main server file
├── package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (Atlas or local instance)
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the root directory:
   ```env
   PORT=51000
   DRCAPTAB_MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/drcaptablife?retryWrites=true&w=majority
   JINDALHC_MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/jindalhc?retryWrites=true&w=majority
   ```

4. Start the server:
   ```bash
   npm start
   # or for development
   npm run dev
   ```

## 📊 API Endpoints

### Main Server
- `GET /` - Server health check and module information

### Dr. Captab Life Module (`/api/drcaptab`)
- `GET /health` - Module health check
- `GET /content/:type` - Get content (product, ad_images, banner)
- `POST /content/:type` - Create content
- `DELETE /content/:id` - Delete content
- `GET /services-careers` - Get services/careers
- `POST /services-careers` - Create service/career
- `DELETE /services-careers/:id` - Delete service/career

### Jindal Healthcare Module (`/api/jindalhc`)
- `GET /health` - Module health check
- `GET /patients` - Get all patients
- `GET /patients/:id` - Get patient by ID
- `POST /patients` - Create patient
- `PUT /patients/:id` - Update patient
- `DELETE /patients/:id` - Delete patient
- `GET /appointments` - Get all appointments
- `GET /appointments/:id` - Get appointment by ID
- `POST /appointments` - Create appointment
- `PUT /appointments/:id` - Update appointment
- `DELETE /appointments/:id` - Delete appointment

## 🗄️ Database Configuration

Each module connects to its own MongoDB database:

- **Dr. Captab Life**: `drcaptablife` database
- **Jindal Healthcare**: `jindalhc` database

The database configuration is managed in `config/database.js` and supports both MongoDB Atlas and local instances.

## 🔧 Adding New Modules

To add a new module:

1. Create a new folder (e.g., `newmodule/`)
2. Add database configuration in `config/database.js`
3. Create a `routes.js` file in the module folder
4. Import and use the routes in `index.js`
5. Add environment variable for the new database

## 🛠️ Development

### Scripts
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon

### Environment Variables
- `PORT` - Server port (default: 51000)
- `DRCAPTAB_MONGODB_URI` - Dr. Captab Life database URI
- `JINDALHC_MONGODB_URI` - Jindal Healthcare database URI

## 📝 Features

- ✅ Modular architecture
- ✅ Separate database connections
- ✅ Independent routing per module
- ✅ Graceful shutdown handling
- ✅ Error handling middleware
- ✅ CORS support
- ✅ Body parsing with size limits
- ✅ Health check endpoints

## 🔒 Security

- Environment variables for sensitive data
- Input validation
- Error handling without sensitive data exposure
- CORS configuration

## 📄 License

ISC
