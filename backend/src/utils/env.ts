import dotenv from "dotenv";
dotenv.config({ path: './.env' });

module.exports = {
  PORT: process.env.PORT || 5000,
  mongoURL: process.env.mongoURL
};