# MongoDB Setup Troubleshooting Guide (Exp 07)

## 1. `ECONNREFUSED 127.0.0.1:27017`
MongoDB service is not running locally.
- **Windows:** Open Services (`services.msc`) → find **MongoDB Server** → click **Start**.
- Or run `mongod --dbpath <path-to-data>` in a terminal.

## 2. Using MongoDB Atlas (Cloud)
If you don't want to install MongoDB locally:
1. Create a free M0 cluster on https://www.mongodb.com/atlas
2. Whitelist your IP under **Network Access**.
3. Create a database user under **Database Access**.
4. Put the connection string inside `.env`:
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/studentDB
   ```

## 3. Verify `mongosh` Installation
```bash
mongosh --version
```
