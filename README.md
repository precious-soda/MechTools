# MechTools

Welcome to MechTools! Follow the steps below to get your development environment up.

## 🛠️ Prerequisites

Before getting started, ensure you have the following installed

- [Node.js](https://nodejs.org/en/)
- [MongoDB](https://www.mongodb.com/docs/manual/tutorial/install-mongodb-on-ubuntu/#std-label-install-mdb-community-ubuntu)
- [MySQL](https://dev.mysql.com/doc/refman/8.4/en/linux-installation-apt-repo.html)

To verify your installation

```bash
node -v
npm -v
```

## 📦 Getting Started

Navigate to the root of the project and run

```bash
npm install
npm run dev
```
After a few seconds, the frontend will be accessible at
👉 http://localhost:5173/

## 🔐 Setting up the Authentication ##

Navigate to the authentication folder

```bash
cd authentication
touch .env
```

Add the following environment variables

```bash
MONGODB_URI=mongodb://localhost:27017/auth_db
JWT_SECRET=dododo123
PORT=3001
```

⚠️ Replace the credentials as needed based on your setup.

Install Dependencies

```bash
npm install
node server.js
```

## 🗄️ Setting Up the Database ##

Navigate to the backend folder

```bash
cd backend
touch.env
```

Add the following environment variables

```bash
DB_HOST=localhost
DB_USER=user
DB_PASSWORD=123456
DB_NAME=dashboard_data
PORT=5000
```

⚠️ Replace the credentials as needed based on your local database setup.

⚠️ Manually create the database schema and tables and insert the necessary data before running the backend server.

Install Dependencies

```bash
npm install
node server.js
```

## 📝 License ##
This project is licensed under the Apache License 2.0 - see the [`LICENSE`](LICENSE) file for details.

