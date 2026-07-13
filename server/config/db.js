const mongoose = require('mongoose');

let cached = global.mongooseConnection;

if (!cached) {
  cached = global.mongooseConnection = { conn: null, promise: null };
}

const connectDB = async () => {
    if (cached.conn) {
        return cached.conn;
    }

    if (!cached.promise) {
        mongoose.set('strictQuery', false);
        cached.promise = mongoose.connect(process.env.MONGODB_URI, {
            tls: true,
            tlsAllowInvalidCertificates: false,
            serverSelectionTimeoutMS: 5000,
        }).then((mongooseInstance) => {
            console.log(`Database Connected: ${mongooseInstance.connection.host}`);
            return mongooseInstance;
        }).catch((err) => {
            console.error('Database connection error:', err);
            cached.promise = null; // Reset promise on error to allow retries
            throw err;
        });
    }

    cached.conn = await cached.promise;
    return cached.conn;
}

module.exports = connectDB;