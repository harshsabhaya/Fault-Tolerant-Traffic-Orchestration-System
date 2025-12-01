const port = 3000;
const cacheKey = 'expensive_data'
const source = {
  db: "Direct Database",
  redis: "Redis Cache",
  circuit: "Circuit Breaker Fallback"
}
const breakerOption= {
  timeout: 3000,                // if DB takes more than 3s, consider it's a failure
  errorThresholdPercentage: 50, // If 50% of requests fail, trip the circuit.
  resetTimeout: 5000,            // After 5 seconds, try again (half-open)
}

module.exports = { 
  port, 
  cacheKey, 
  source,
  breakerOption
};