@echo off
cd /d "%~dp0"
echo Starting Apology Generator...
echo If 'node' is not recognized, install Node.js 18+ from nodejs.org.
node backend\server.js
pause
