
import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';

dotenv.config();

const client = new MongoClient(process.env.MONGO_URI);

let db;

const connectDB = async () => {
  try {
    await client.connect();
    db = client.db('secureConnectDB');

    console.log('MongoDB Connected Successfully');
  } catch (error) {
    console.log('MongoDB Connection Failed:', error.message);
    process.exit(1);
  }
};

const getDb = () => {
  return db;
};

export { connectDB, getDb };
