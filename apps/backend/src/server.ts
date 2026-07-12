import http from 'http';
import app from './app';
import { env } from './config/env';
import { connectDB } from './config/db';
import { connectRedis } from './config/redis';
import { initSocket } from './socket';

const server = http.createServer(app);
initSocket(server);

const startServer = async () => {
  await connectDB();
  await connectRedis();

  server.listen(env.PORT, () => {
    console.log(`Server is running on port ${env.PORT} in ${env.NODE_ENV} mode`);
  });
};

startServer();
