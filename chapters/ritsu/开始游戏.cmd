@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo DEAD AIR - CHAPTER 02
echo 启动后请在浏览器打开 http://127.0.0.1:4182/
node tools\serve.cjs
pause
