@echo off
setlocal
set "NODE_BIN=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
if not exist "%NODE_BIN%" set "NODE_BIN=node"
"%NODE_BIN%" "%~dp0bake-radio.cjs"
if errorlevel 1 (
  echo Failed to update the receiver mixes. Please check the audio files and dependencies.
  pause
  exit /b 1
)
echo Updated all three offline mixes. Reload the game to listen.
pause
