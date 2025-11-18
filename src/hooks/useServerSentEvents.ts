import { useState, useEffect, useCallback } from 'react';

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

interface UpdateEvent {
  type: 'companyUpdate' | 'initialData';
  data: any;
}

export const useServerSentEvents = (url: string) => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);
  const [eventSource, setEventSource] = useState<EventSource | null>(null);

  const connect = useCallback(() => {
    if (eventSource) {
      eventSource.close();
    }

    const es = new EventSource(url);
    
    es.onopen = () => {
      console.log('SSE 연결됨');
      setIsConnected(true);
    };

    es.onmessage = (event) => {
      try {
        const update: UpdateEvent = JSON.parse(event.data);
        
        if (update.type === 'initialData') {
          setCompanies(update.data);
          setLastUpdate(new Date());
        } else if (update.type === 'companyUpdate') {
          setCompanies(prevCompanies => 
            prevCompanies.map(company => 
              company.id === update.data.companyId ? update.data.company : company
            )
          );
          setLastUpdate(new Date());
        }
      } catch (error) {
        console.error('SSE 데이터 파싱 오류:', error);
      }
    };

    es.onerror = (error) => {
      console.error('SSE 연결 오류:', error);
      setIsConnected(false);
      
      // 3초 후 재연결 시도
      setTimeout(() => {
        if (es.readyState === EventSource.CLOSED) {
          connect();
        }
      }, 3000);
    };

    setEventSource(es);
  }, [url, eventSource]);

  useEffect(() => {
    connect();
    
    return () => {
      if (eventSource) {
        eventSource.close();
      }
    };
  }, [connect]);

  return {
    companies,
    isConnected,
    lastUpdate,
    reconnect: connect
  };
};
