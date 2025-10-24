# Use the official Home Assistant base image
ARG BUILD_FROM=ghcr.io/home-assistant/amd64-base:latest
FROM ${BUILD_FROM}

# Set labels (optional but recommended)
LABEL maintainer="Mohammad Faur <mohammad.fa@live.com>"
LABEL description="Mawaqit Prayer Times Add-on"

# Install minimal dependencies (no full Chromium/Playwright)
RUN apk add --no-cache \
    python3 \
    py3-pip \
    py3-requests

# Copy your Python script
COPY run.py /run.py

# Set the working directory
WORKDIR /

# Run the script every time the container starts
CMD [ "python3", "/run.py" ]
