@echo off
cd /d "%~dp0"
echo When the server has started, open http://localhost:8080 in Chrome.
echo Press Ctrl+C in this window to stop HireReady.
java -Dserver.address=127.0.0.1 -jar hireready-1.0.jar
pause
