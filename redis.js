const redis = require('redis');

// Create Redis client
const redisClient = redis.createClient();

redisClient.on('error', (err) => console.log("Redis Client Error", err));

module.exports = redisClient