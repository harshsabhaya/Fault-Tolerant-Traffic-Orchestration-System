const express = require('express');
const redis = require('redis');
const CircuitBreaker = require('opossum');

const app = express();
const port = 3000;
const cacheKey = 'expensive_data'
const source = {
  db: "Direct Database",
  redis: "Redis Cache",
  circuit: "Circuit Breaker Fallback"
}

// Create Redis client
const redisClient = redis.createClient();

redisClient.on('error', (err) => console.log("Redis Client Error", err));

// Connect to redis client
(async () => await redisClient.connect())();


// Unstable Simulate slow database
const getDataFromDB = async (shouldFail) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (shouldFail) reject(new Error("Database connection Failed!"))
      else resolve({data: "Expensive Data", timestamp: new Date()})
    }, 2000)
  })
}

const breakerOption= {
  timeout: 3000,                // if DB takes more than 3s, consider it's a failure
  errorThresholdPercentage: 50, // If 50% of requests fail, trip the circuit.
  resetTimeout: 5000,            // After 5 seconds, try again (half-open)
}

const breaker = new CircuitBreaker(getDataFromDB, breakerOption)

breaker.fallback(() => {
  return {
    source: source.circuit,
    data: "Temporary Backup Data (Service is Down)",
  };
});

breaker.on('open', () => console.log('🔴 Circuit is OPEN (Refusing requests)'));
breaker.on('halfOpen', () => console.log('🟡 Circuit is HALF-OPEN (Testing stability)'));
breaker.on('close', () => console.log('🟢 Circuit is CLOSED (Back to normal)'));

app.get('/resilient', async (req, res) => {
  const shouldFail = req.query.fail === "true";  // force failure via URL

  try {
    const cachedData = await redisClient.get(cacheKey);
    
    if (cachedData && !shouldFail) {
      return res.json({source: source.redis, ...JSON.parse(cachedData)})
    }

    // Instead of calling getDataFromDB() directly, we call breaker.fire() 
    const data = await breaker.fire(shouldFail)

    if (data.source != source.circuit) {
      await redisClient.set(cacheKey, JSON.stringify(data), {EX:10})
      res.json({source: source.db,  ...data });
    } else {
      // return the fallback response
      res.json(data)
    }
  } catch (err) {
    res.status(500).json({ error: err.message})
  }
});

app.get('/nocache', async (req, res) => {
  const data = await getDataFromDB();
  res.json(data);
})

app.get('/withcache', async (req, res) => {
  const cachedData = await redisClient.get(cacheKey);

  if(cachedData) {
    return res.json({source: source.redis, ...JSON.parse(cachedData)})
  }

  const data = await getDataFromDB();

  // Save to cache for next time
  // ex:10 means the cache expires in 10 seconds (TTL - time to live)
  await redisClient.set(cacheKey, JSON.stringify(data), {EX: 10})

  res.json({source: source.db, ...data})
})

app.listen(port, () => console.log(`Server is running on port ${port}`))


