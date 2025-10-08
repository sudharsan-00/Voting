const dotenv = require('dotenv');
dotenv.config({ path: './.env' });

const { mongoDB } = require('./database/db.database');
const { app } = require('./app');

const startServer = async () => {
  try {
    await mongoDB();
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (err: any) {
    console.error(err);
    process.exit(1);
  }
};

startServer();
export {};
