import React, { useState, useEffect, useCallback } from "react";
import { ArrowLeft, TrendingDown, TrendingUp, Minus, AlertCircle } from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Badge } from "./ui/badge";
import io, { Socket } from "socket.io-client";

interface Company {
  id: number;
  name: string;
  rating: string;
  loanAmount: number;
  interestRate: number;
  delinquency: string;
  collateral: string;
  rm: string;
  ratingChange: string;
  lastUpdated: Date;
}

interface MyCompaniesListProps {
  onBack: () => void;
  onSelectCompany: (companyName: string) => void;
}

// WebSocket 연결 관리 훅
const useWebSocket = (url: string) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const newSocket = io(url);
    
    newSocket.on('connect', () => {
      console.log('WebSocket 연결됨');
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('WebSocket 연결 해제됨');
      setIsConnected(false);
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, [url]);

  return { socket, isConnected };
};

// 실시간 데이터 관리 훅
const useRealtimeData = (socket: Socket | null) => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  useEffect(() => {
    if (!socket) return;

    // 초기 데이터 수신
    socket.on('initialData', (data: Company[]) => {
      setCompanies(data);
      setLastUpdate(new Date());
    });

    // 실시간 업데이트 수신
    socket.on('companyUpdate', (update: {
      companyId: number;
      field: string;
      oldValue: any;
      newValue: any;
      company: Company;
    }) => {
      setCompanies(prevCompanies => 
        prevCompanies.map(company => 
          company.id === update.companyId ? update.company : company
        )
      );
      setLastUpdate(new Date());
      
      // 업데이트 알림 (선택사항)
      console.log(`기업 ${update.company.name}의 ${update.field}이 업데이트됨`);
    });

    return () => {
      socket.off('initialData');
      socket.off('companyUpdate');
    };
  }, [socket]);

  return { companies, lastUpdate };
};

export function MyCompaniesList({
  onBack,
  onSelectCompany,
}: MyCompaniesListProps) {
  const { socket, isConnected } = useWebSocket('http://localhost:3001');
  const { companies, lastUpdate } = useRealtimeData(socket);

  const getRatingChangeIcon = (change: string) => {
    switch (change) {
      case "상승":
        return <TrendingUp className="w-4 h-4" />;
      case "하락":
        return <TrendingDown className="w-4 h-4" />;
      default:
        return <Minus className="w-4 h-4" />;
    }
  };

  const getRatingChangeBadge = (change: string) => {
    switch (change) {
      case "상승":
        return (
          <Badge className="bg-green-50 text-green-700 border-green-200 hover:bg-green-50">
            <TrendingUp className="w-3 h-3 mr-1" />
            등급 상승
          </Badge>
        );
      case "하락":
        return (
          <Badge className="bg-red-50 text-red-700 border-red-200 hover:bg-red-50">
            <TrendingDown className="w-3 h-3 mr-1" />
            등급 하락
          </Badge>
        );
      default:
        return (
          <Badge variant="outline" className="bg-slate-50 text-slate-600 border-slate-200">
            <Minus className="w-3 h-3 mr-1" />
            등급 유지
          </Badge>
        );
    }
  };

  const getDelinquencyBadge = (status: string) => {
    switch (status) {
      case "정상":
        return (
          <Badge className="bg-green-50 text-green-700 border-green-200 hover:bg-green-50">
            정상
          </Badge>
        );
      case "주의":
        return (
          <Badge className="bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-200">
            <AlertCircle className="w-3 h-3 mr-1" />
            주의
          </Badge>
        );
      case "연체":
        return (
          <Badge className="bg-red-50 text-red-700 border-red-200 hover:bg-red-50">
            <AlertCircle className="w-3 h-3 mr-1" />
            연체
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const formatLastUpdate = (date: Date | null) => {
    if (!date) return "업데이트 없음";
    return date.toLocaleTimeString('ko-KR');
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-900 flex items-center justify-center">
              <span className="text-white tracking-tight">ACI</span>
            </div>
            <span className="text-slate-900">AI Credit Insight</span>
            {/* 연결 상태 표시 */}
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span className="text-sm text-slate-600">
                {isConnected ? '실시간 연결됨' : '연결 끊김'}
              </span>
            </div>
          </div>
          <Button onClick={onBack} variant="ghost" className="text-slate-600">
            <ArrowLeft className="w-4 h-4 mr-2" />
            돌아가기
          </Button>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h1 className="text-slate-900 mb-2">관리 기업 목록</h1>
          <p className="text-slate-600">
            담당 중인 기업의 대출 현황과 신용등급 변동을 한눈에 확인하세요
          </p>
          {lastUpdate && (
            <p className="text-sm text-slate-500 mt-1">
              마지막 업데이트: {formatLastUpdate(lastUpdate)}
            </p>
          )}
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <Card className="p-4">
            <div className="text-slate-600 mb-1">총 관리 기업</div>
            <div className="text-slate-900">{companies.length}개</div>
          </Card>
          <Card className="p-4">
            <div className="text-slate-600 mb-1">총 대출금액</div>
            <div className="text-slate-900">
              {companies.reduce((sum, c) => sum + c.loanAmount, 0).toLocaleString()}억 원
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-slate-600 mb-1">연체/주의 기업</div>
            <div className="text-red-600">
              {companies.filter(c => c.delinquency === "연체" || c.delinquency === "주의").length}개
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-slate-600 mb-1">등급 하락</div>
            <div className="text-orange-600">
              {companies.filter(c => c.ratingChange === "하락").length}개
            </div>
          </Card>
        </div>

        <Card>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>기업명</TableHead>
                  <TableHead>신용등급</TableHead>
                  <TableHead className="text-right">대출금액</TableHead>
                  <TableHead className="text-right">금리</TableHead>
                  <TableHead>연체 현황</TableHead>
                  <TableHead>담보물</TableHead>
                  <TableHead>담당 RM</TableHead>
                  <TableHead>등급 변동</TableHead>
                  <TableHead className="text-right">작업</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {companies.map((company) => (
                  <TableRow 
                    key={company.id} 
                    className="cursor-pointer hover:bg-slate-50"
                    onClick={() => onSelectCompany(company.name)}
                  >
                    <TableCell>
                      <span className="text-slate-900">{company.name}</span>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className="bg-blue-50 text-blue-900 border-blue-200"
                      >
                        {company.rating}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="text-slate-900">
                        {company.loanAmount.toLocaleString()}억
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="text-slate-900">{company.interestRate}%</span>
                    </TableCell>
                    <TableCell>
                      {getDelinquencyBadge(company.delinquency)}
                    </TableCell>
                    <TableCell>
                      <span className="text-slate-600">{company.collateral}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-slate-600">{company.rm}</span>
                    </TableCell>
                    <TableCell>
                      {getRatingChangeBadge(company.ratingChange)}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectCompany(company.name);
                        }}
                        className="text-blue-900 hover:text-blue-800 hover:bg-blue-50"
                      >
                        상세 보기
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>
    </div>
  );
}
