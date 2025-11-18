# 실시간 기업 대시보드

React 컴포넌트에 실제 데이터를 연동하여 실시간으로 변동하는 대시보드입니다.

## 🚀 주요 기능

- **실시간 데이터 업데이트**: WebSocket 또는 Server-Sent Events를 통한 실시간 데이터 동기화
- **자동 재연결**: 연결이 끊어졌을 때 자동으로 재연결 시도
- **데이터 시뮬레이션**: 5초마다 랜덤한 데이터 변경으로 실시간 효과 시뮬레이션
- **연결 상태 표시**: 실시간 연결 상태를 시각적으로 표시
- **반응형 UI**: 모던하고 직관적인 사용자 인터페이스

## 📋 기술 스택

### 백엔드
- **Node.js** + **Express**: 서버 프레임워크
- **Socket.IO**: WebSocket 통신
- **Server-Sent Events (SSE)**: 대안 실시간 통신 방식

### 프론트엔드
- **React** + **TypeScript**: UI 프레임워크
- **Lucide React**: 아이콘 라이브러리
- **Tailwind CSS**: 스타일링

## 🛠️ 설치 및 실행

### 1. 의존성 설치
```bash
# Windows
install_dependencies.bat

# 또는 수동 설치
npm install
```

### 2. 서버 실행

#### WebSocket 버전 (권장)
```bash
npm start
# 또는
node server.js
```

#### Server-Sent Events 버전
```bash
node server-sse.js
```

### 3. React 앱 실행
```bash
# React 앱이 별도로 있다면
npm run client
```

## 📊 데이터 구조

```typescript
interface Company {
  id: number;
  name: string;           // 기업명
  rating: string;         // 신용등급 (AAA, AA+, AA, ...)
  loanAmount: number;     // 대출금액 (억원)
  interestRate: number;   // 금리 (%)
  delinquency: string;     // 연체현황 (정상, 주의, 연체)
  collateral: string;     // 담보물
  rm: string;            // 담당 RM
  ratingChange: string;   // 등급변동 (상승, 하락, 유지)
  lastUpdated: Date;     // 마지막 업데이트 시간
}
```

## 🔄 실시간 업데이트 방식

### WebSocket 방식
- **장점**: 양방향 통신, 낮은 지연시간, 효율적인 데이터 전송
- **단점**: 복잡한 설정, 방화벽 이슈 가능성
- **사용 시나리오**: 실시간 채팅, 게임, 금융 데이터

### Server-Sent Events (SSE) 방식
- **장점**: 간단한 설정, HTTP 기반, 자동 재연결
- **단점**: 서버에서 클라이언트로만 통신 가능
- **사용 시나리오**: 알림, 뉴스 피드, 주식 가격

## 📈 데이터 시뮬레이션

서버는 5초마다 다음 데이터를 랜덤하게 변경합니다:

1. **신용등급**: AAA ↔ BBB+ 범위에서 상승/하락
2. **대출금액**: ±250억원 범위에서 변동
3. **금리**: ±0.2% 범위에서 변동
4. **연체현황**: 정상 ↔ 주의 ↔ 연체
5. **등급변동**: 상승/하락/유지

## 🔧 커스터마이징

### 데이터 변경 주기 조정
```javascript
// server.js 또는 server-sse.js에서
setInterval(simulateDataChanges, 5000); // 5초 → 원하는 시간으로 변경
```

### 새로운 데이터 필드 추가
1. `Company` 인터페이스에 필드 추가
2. `simulateDataChanges` 함수에 변경 로직 추가
3. React 컴포넌트에서 UI 업데이트

### API 엔드포인트 추가
```javascript
// 새로운 API 추가
app.get('/api/companies/:id/history', (req, res) => {
  // 기업별 히스토리 데이터 반환
});
```

## 🚨 문제 해결

### 연결이 안 될 때
1. 포트 3001이 사용 중인지 확인
2. 방화벽 설정 확인
3. 브라우저 개발자 도구에서 네트워크 탭 확인

### 데이터가 업데이트되지 않을 때
1. 서버 콘솔에서 에러 메시지 확인
2. 브라우저 콘솔에서 JavaScript 에러 확인
3. WebSocket/SSE 연결 상태 확인

## 📝 라이선스

MIT License

## 🤝 기여하기

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request