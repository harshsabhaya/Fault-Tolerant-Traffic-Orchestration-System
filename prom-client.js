const client = require('prom-client');

const register = new client.Registry();

client.collectDefaultMetrics({ register });

const dbDurationMetric = new client.Histogram({
  name: 'db_request_duration_seconds',
  help: 'Duration of database request in seconds',
  buckets: [0.1, 0.5, 1, 2, 5], // bucket where we can get to know which request takes <0.1s, <1s, etc. 
  labelNames: ['status'] // We can tag as "success" or "failure".
})

register.registerMetric(dbDurationMetric)

module.exports = {
  dbDurationMetric,
  register
}