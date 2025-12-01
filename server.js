const app = require('./app');

const config = require('./config');
const redisClient = require('./redis');

const PORT = config.port || 3000;



// Connect to redis client
(async () => await redisClient.connect())();

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});