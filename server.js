const express = require('express');
const redis = require('redis');

const app = express();
const port = 3000;

// Create Redis client
const redisClient = redis.createClient();

redisClient.on('error', (err) => console.log("Redis Client Error", err));

// Connect to redis client
(async () => {
  await redisClient.connect();
})();


// Simulate the slow database
const getDataFromDB = async () => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({data: "Expensive Data", timestamp: new Date()})
    }, 2000)
  })
}

app.get('/nocache', async (req, res) => {
  const data = await getDataFromDB();
  res.json(data);
})

app.get('/withcache', async (req, res) => {
  const cacheKey = 'expensive_data'
  const cachedData = await redisClient.get(cacheKey);

  if(cachedData) {
    return res.json( {source: "Redis Cache", ...JSON.parse(cachedData)} )
  }

  const data = await getDataFromDB();

  // Save to cache for next time
  // ex:10 means the cache expires in 10 seconds (TTL - time to live)
  await redisClient.set(cacheKey, JSON.stringify(data), {EX: 10})

  res.json({source: "Direct Database (Slow)", ...data})
})

app.listen(port, () => console.log(`Server is running on port ${port}`))


