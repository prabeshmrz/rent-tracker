#!/bin/bash

# Configuration
BACKEND_LOG="../backend.log"
FRONTEND_LOG="../frontend.log"

# Function to clean up background processes on script exit
cleanup() {
    echo ""
    echo "============================================="
    echo "  Shutting down Rent Tracker Services...    "
    echo "============================================="
    if [ ! -z "$BACKEND_PID" ]; then
        echo "Stopping Spring Boot (PID $BACKEND_PID)..."
        kill -9 $BACKEND_PID 2>/dev/null
    fi
    if [ ! -z "$FRONTEND_PID" ]; then
        echo "Stopping Next.js (PID $FRONTEND_PID)..."
        kill -9 $FRONTEND_PID 2>/dev/null
    fi
    exit 0
}

# Trap signals to trigger cleanup
trap cleanup INT TERM EXIT

echo "============================================="
echo "  Starting Rent Tracker Application Suite   "
echo "============================================="

# Ensure data directory exists for H2 DB persistence
mkdir -p backend/data

# Start backend
echo "-> Starting Spring Boot Backend (Port 8080)..."
cd backend
JAVA_HOME=/usr/lib/jvm/java-25-temurin mvn spring-boot:run > "$BACKEND_LOG" 2>&1 &
BACKEND_PID=$!
cd ..

# Start frontend
echo "-> Starting Next.js Frontend (Port 3000)..."
cd frontend
npm run dev > "$FRONTEND_LOG" 2>&1 &
FRONTEND_PID=$!
cd ..

echo "---------------------------------------------"
echo "Backend running... Logs: backend.log"
echo "Frontend running... Logs: frontend.log"
echo "---------------------------------------------"
echo "Access points:"
echo "  - Web App Front-end: http://localhost:3000"
echo "  - REST API Base:     http://localhost:8080/api"
echo "  - H2 Database Panel: http://localhost:8080/h2-console"
echo "                       (JDBC URL: jdbc:h2:file:./data/renttrackerdb)"
echo "                       (User: sa, Pass: password)"
echo "---------------------------------------------"
echo "Press Ctrl+C to terminate both servers."
echo "---------------------------------------------"

# Wait for background jobs
wait
