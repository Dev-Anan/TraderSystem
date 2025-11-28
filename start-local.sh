#!/bin/bash
echo "Starting TraderSystem Locally..."

# Check if firebase-tools is installed
if ! command -v firebase &> /dev/null; then
    echo "Firebase CLI not found. Installing..."
    npm install -g firebase-tools
fi

# Start Emulators in the background
echo "Starting Firebase Emulators..."
firebase emulators:start --only auth,firestore,hosting &
EMULATOR_PID=$!

# Wait for emulators to start
echo "Waiting for emulators to be ready..."
sleep 10

# Open the app
echo "Opening App..."
open http://localhost:5005

# Keep script running
wait $EMULATOR_PID
