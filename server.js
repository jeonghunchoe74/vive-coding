const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// 초기 기업 데이터
let companies = [
  {
    id: 1,
    name: "삼성전자",
    rating: "AAA",
    loanAmount: 5000,
    interestRate: 3.2,
    delinquency: "정상",
    collateral: "부동산 담보",
    rm: "김민수",
    ratingChange: "유지",
    lastUpdated: new Date()
  },
  {
    id: 2,
    name: "현대자동차",
    rating: "AA+",
    loanAmount: 3500,
    interestRate: 3.5,
    delinquency: "정상",
    collateral: "부동산 담보",
    rm: "이지연",
    ratingChange: "상승",
    lastUpdated: new Date()
  },
  {
    id: 3,
    name: "SK하이닉스",
    rating: "AA",
    loanAmount: 2800,
    interestRate: 3.8,
    delinquency: "주의",
    collateral: "주식 담보",
    rm: "박철수",
    ratingChange: "하락",
    lastUpdated: new Date()
  },
  {
    id: 4,
    name: "LG에너지솔루션",
    rating: "AA",
    loanAmount: 4200,
    interestRate: 3.6,
    delinquency: "정상",
    collateral: "부동산 담보",
    rm: "최영희",
    ratingChange: "유지",
    lastUpdated: new Date()
  },
  {
    id: 5,
    name: "네이버",
    rating: "AA-",
    loanAmount: 1500,
    interestRate: 4.0,
    delinquency: "정상",
    collateral: "무담보",
    rm: "정수진",
    ratingChange: "유지",
    lastUpdated: new Date()
  },
  {
    id: 6,
    name: "카카오",
    rating: "A+",
    loanAmount: 1200,
    interestRate: 4.5,
    delinquency: "연체",
    collateral: "무담보",
    rm: "강동욱",
    ratingChange: "하락",
    lastUpdated: new Date()
  },
  {
    id: 7,
    name: "포스코",
    rating: "AA",
    loanAmount: 3800,
    interestRate: 3.7,
    delinquency: "정상",
    collateral: "부동산 담보",
    rm: "김민수",
    ratingChange: "유지",
    lastUpdated: new Date()
  },
  {
    id: 8,
    name: "LG전자",
    rating: "AA-",
    loanAmount: 2100,
    interestRate: 3.9,
    delinquency: "주의",
    collateral: "주식 담보",
    rm: "이지연",
    ratingChange: "하락",
    lastUpdated: new Date()
  }
];

// 랜덤 데이터 변동 시뮬레이션 함수
function simulateDataChanges() {
  const changes = ['rating', 'loanAmount', 'interestRate', 'delinquency', 'ratingChange'];
  const randomCompany = companies[Math.floor(Math.random() * companies.length)];
  const randomChange = changes[Math.floor(Math.random() * changes.length)];
  
  let oldValue, newValue;
  
  switch (randomChange) {
    case 'rating':
      oldValue = randomCompany.rating;
      const ratings = ['AAA', 'AA+', 'AA', 'AA-', 'A+', 'A', 'A-', 'BBB+', 'BBB'];
      const currentIndex = ratings.indexOf(randomCompany.rating);
      const change = Math.random() < 0.5 ? -1 : 1;
      const newIndex = Math.max(0, Math.min(ratings.length - 1, currentIndex + change));
      newValue = ratings[newIndex];
      randomCompany.rating = newValue;
      randomCompany.ratingChange = change > 0 ? "상승" : "하락";
      break;
      
    case 'loanAmount':
      oldValue = randomCompany.loanAmount;
      const changeAmount = Math.floor(Math.random() * 500) - 250; // -250 ~ +250
      newValue = Math.max(100, randomCompany.loanAmount + changeAmount);
      randomCompany.loanAmount = newValue;
      break;
      
    case 'interestRate':
      oldValue = randomCompany.interestRate;
      const rateChange = (Math.random() - 0.5) * 0.4; // -0.2 ~ +0.2
      newValue = Math.max(1.0, Math.min(10.0, randomCompany.interestRate + rateChange));
      randomCompany.interestRate = parseFloat(newValue.toFixed(1));
      break;
      
    case 'delinquency':
      oldValue = randomCompany.delinquency;
      const delinquencyStatuses = ['정상', '주의', '연체'];
      const currentDelIndex = delinquencyStatuses.indexOf(randomCompany.delinquency);
      const delChange = Math.random() < 0.5 ? -1 : 1;
      const newDelIndex = Math.max(0, Math.min(delinquencyStatuses.length - 1, currentDelIndex + delChange));
      newValue = delinquencyStatuses[newDelIndex];
      randomCompany.delinquency = newValue;
      break;
      
    case 'ratingChange':
      oldValue = randomCompany.ratingChange;
      const changes = ['상승', '하락', '유지'];
      newValue = changes[Math.floor(Math.random() * changes.length)];
      randomCompany.ratingChange = newValue;
      break;
  }
  
  randomCompany.lastUpdated = new Date();
  
  // 모든 클라이언트에게 변경사항 전송
  io.emit('companyUpdate', {
    companyId: randomCompany.id,
    field: randomChange,
    oldValue,
    newValue,
    company: randomCompany
  });
  
  console.log(`기업 ${randomCompany.name}의 ${randomChange}이 ${oldValue}에서 ${newValue}로 변경됨`);
}

// API 엔드포인트
app.get('/api/companies', (req, res) => {
  res.json(companies);
});

app.get('/api/companies/:id', (req, res) => {
  const company = companies.find(c => c.id === parseInt(req.params.id));
  if (!company) {
    return res.status(404).json({ error: '기업을 찾을 수 없습니다' });
  }
  res.json(company);
});

// WebSocket 연결 처리
io.on('connection', (socket) => {
  console.log('클라이언트가 연결되었습니다:', socket.id);
  
  // 연결 시 전체 데이터 전송
  socket.emit('initialData', companies);
  
  socket.on('disconnect', () => {
    console.log('클라이언트가 연결을 해제했습니다:', socket.id);
  });
});

// 5초마다 랜덤 데이터 변경
setInterval(simulateDataChanges, 5000);

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`서버가 포트 ${PORT}에서 실행 중입니다`);
});
