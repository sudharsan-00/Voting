const mongoose = require('mongoose');
const { ApiError } = require('../utils/handlers');
const env = require('../utils/env');

const mongoDB = async () => {
  try {
    console.log('Connecting to MongoDB Atlas...');
    const connection = await mongoose.connect(env.mongoURL, { dbName: 'tn_election' });

    console.log(`MongoDB connected to: ${connection.connection.host}`);

    const testColl = connection.connection.collection('test');
    await testColl.insertOne({ connected: true });
    console.log('Test document inserted');

  } catch (err: any) {
    console.error(err);
    throw new ApiError(err.statusCode || 500, err.message || 'Connection cannot be established');
  }
};

module.exports = { mongoDB };
export {};
