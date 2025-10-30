# Multi-stage build for AI service
FROM python:3.11-slim AS base

# Set environment variables
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Install dependencies only when needed
FROM base AS deps
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements and install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir --user -r requirements.txt

# Build stage (for any additional build steps)
FROM base AS builder
WORKDIR /app

# Copy source code
COPY src ./src/

# Production image
FROM base AS runner
WORKDIR /app

ENV ENVIRONMENT=production

# Create non-root user
RUN useradd --create-home --shell /bin/bash app

# Copy Python packages from deps stage
COPY --from=deps /root/.local /home/app/.local

# Copy application code
COPY --chown=app:app src ./src/

# Create logs directory
RUN mkdir -p logs && chown app:app logs

# Make sure scripts in .local are usable
ENV PATH=/home/app/.local/bin:$PATH

USER app

EXPOSE 3002

ENV PORT=3002

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD python -c "import requests; requests.get('http://localhost:3002/health/')" || exit 1

CMD ["python", "-m", "uvicorn", "src.main:app", "--host", "0.0.0.0", "--port", "3002"]