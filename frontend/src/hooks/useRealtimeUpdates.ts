import { useEffect, useState } from 'react';
import { useWebSocket } from '@/lib/websocket';

type UpdateType = 'assignment' | 'exam' | 'submission' | 'grade';

interface RealtimeUpdate<T> {
  type: UpdateType;
  action: 'create' | 'update' | 'delete';
  data: T;
}

export function useRealtimeUpdates<T>(
  updateType: UpdateType,
  initialData: T[] = []
) {
  const [data, setData] = useState<T[]>(initialData);
  const { lastMessage } = useWebSocket(import.meta.env.VITE_WS_URL);

  useEffect(() => {
    if (lastMessage?.type === 'realtime_update') {
      const update = lastMessage.payload as RealtimeUpdate<T>;
      if (update.type === updateType) {
        switch (update.action) {
          case 'create':
            setData((prev) => [...prev, update.data]);
            break;
          case 'update':
            setData((prev) =>
              prev.map((item: any) =>
                item.id === (update.data as any).id ? update.data : item
              )
            );
            break;
          case 'delete':
            setData((prev) =>
              prev.filter((item: any) => item.id !== (update.data as any).id)
            );
            break;
        }
      }
    }
  }, [lastMessage, updateType]);

  return data;
} 