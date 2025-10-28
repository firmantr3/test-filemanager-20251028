FROM oven/bun:1-debian

# Install necessary system dependencies as root
RUN apt-get update && apt-get install -y \
    bash \
    git \
    openssl \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Set up user with matching USER_UID/USER_GID from host
ARG USER_UID=1000
ARG USER_GID=1000

# Create group and user with specified IDs, fallback if IDs are taken
# Ensures appuser is created and used instead of the default 'bun' user
RUN (groupadd -g ${USER_GID} appgroup 2>/dev/null || groupadd -g $((USER_GID + 1000)) appgroup) && \
    (useradd -u ${USER_UID} -M -s /bin/bash -G appgroup appuser 2>/dev/null || useradd -u $((USER_UID + 1000)) -M -s /bin/bash -G appgroup appuser) && \
    mkdir -p /app && \
    chown -R appuser:appgroup /app

# Explicitly set ownership of Bun's cache and config dirs to appuser
# Prevents Bun from using default 'bun' user configs
RUN mkdir -p /home/appuser/.bun && \
    chown -R appuser:appgroup /home/appuser

# Switch to appuser for all subsequent operations
USER appuser

# Set HOME explicitly to avoid Bun falling back to /home/bun
ENV HOME=/home/appuser

# Copy package files with correct ownership
COPY --chown=appuser:appgroup package.json bun.lockb* ./

# Install dependencies as appuser
RUN bun install

# Copy application files with correct ownership
COPY --chown=appuser:appgroup . .

# Generate Prisma client
RUN bun run prisma generate

# Expose port
EXPOSE 3000

# Run as appuser explicitly
CMD ["bun", "run", "dev"]
