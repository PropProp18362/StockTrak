-- Initialize database with basic setup
-- This file is automatically executed when PostgreSQL container starts for the first time

-- Create extensions if needed
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create additional indexes for better performance
-- These will be created by Prisma migrations, but keeping them here for reference

-- Grant necessary permissions
GRANT ALL PRIVILEGES ON DATABASE fullstack_db TO postgres;