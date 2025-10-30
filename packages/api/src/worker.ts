import Bull from 'bull';
import { PrismaClient } from '@prisma/client';
import { logger } from './services/logger';

const prisma = new PrismaClient();

// Create Redis connection for queues
const redisConfig = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD || undefined,
};

// Define job processors
const emailQueue = new Bull('email processing', { redis: redisConfig });
const analyticsQueue = new Bull('analytics processing', { redis: redisConfig });

// Email processing job
emailQueue.process(async (job) => {
  const { userId, type, data } = job.data;
  
  logger.info(`Processing email job for user ${userId}, type: ${type}`);
  
  try {
    // Mock email processing - in production, integrate with email service
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    logger.info(`Email processed successfully for user ${userId}`);
    return { success: true, userId, type };
  } catch (error) {
    logger.error(`Email processing failed for user ${userId}:`, error);
    throw error;
  }
});

// Analytics processing job
analyticsQueue.process(async (job) => {
  const { event, userId, metadata } = job.data;
  
  logger.info(`Processing analytics event: ${event}`);
  
  try {
    // Mock analytics processing - in production, send to analytics service
    await new Promise(resolve => setTimeout(resolve, 500));
    
    logger.info(`Analytics event processed: ${event}`);
    return { success: true, event };
  } catch (error) {
    logger.error(`Analytics processing failed for event ${event}:`, error);
    throw error;
  }
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('Worker shutting down...');
  await emailQueue.close();
  await analyticsQueue.close();
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('Worker shutting down...');
  await emailQueue.close();
  await analyticsQueue.close();
  await prisma.$disconnect();
  process.exit(0);
});

logger.info('Worker started and processing jobs...');