@echo off
echo 실시간 데이터 연동 프로젝트 의존성 설치 중...

REM Node.js 버전 확인
node --version
if %errorlevel% neq 0 (
    echo Node.js가 설치되어 있지 않습니다. https://nodejs.org에서 설치해주세요.
    pause
    exit /b 1
)

REM 패키지 설치
echo npm 패키지 설치 중...
npm install

echo.
echo 설치 완료!
echo.
echo 실행 방법:
echo 1. WebSocket 버전: npm start
echo 2. SSE 버전: node server-sse.js
echo.
pause