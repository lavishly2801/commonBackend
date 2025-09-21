# Database Configuration

This application supports multiple MongoDB databases for different modules.

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Server Configuration
PORT=51000

# Dr. Captab Life Database Configuration
DRCAPTAB_MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/drcaptablife?retryWrites=true&w=majority

# Jindal Healthcare Database Configuration
JINDALHC_MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/jindalhc?retryWrites=true&w=majority

# Alternative: Local MongoDB Configuration
# DRCAPTAB_MONGODB_URI=mongodb://localhost:27017/drcaptablife
# JINDALHC_MONGODB_URI=mongodb://localhost:27017/jindalhc
```

## Database Modules

### Dr. Captab Life (`drcaptab`)
- **Database**: `drcaptablife`
- **Purpose**: Pharmaceutical company backend
- **Models**: Products, Services, Careers
- **Endpoints**: `/api/drcaptab/*`

### Jindal Healthcare (`jindalhc`)
- **Database**: `jindalhc`
- **Purpose**: Healthcare management system
- **Models**: Patients, Appointments
- **Endpoints**: `/api/jindalhc/*`

## Usage

Each module has its own database connection and models. The main server initializes all database connections on startup and provides separate routing for each module.

## Adding New Modules

To add a new module:

1. Create a new folder (e.g., `newmodule/`)
2. Add database configuration in `config/database.js`
3. Create routes file in the module folder
4. Import and use the routes in `index.js`
5. Add environment variable for the new database
