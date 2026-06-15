// hooks/useCurrentEvent.ts
import { useState, useEffect, useCallback } from 'react';
import api from "@/lib/axios";

export interface CurrentEvent {
  id: number;
  title: string;
  start_date: string;
  end_date: string;
  notice_text?: string | null;
  is_important?: boolean;
  created_at?: string;
  updated_at?: string;
}

export const useCurrentEvent = () => {
  const [currentEvent, setCurrentEvent] = useState<CurrentEvent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCurrentEvent = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await api.get('/admin/events/today');
      
      // Handle both array and single object response
      const eventData = Array.isArray(res.data) ? res.data[0] : res.data;

      if (eventData) {
        setCurrentEvent(eventData);
      } else {
        setCurrentEvent(null);
      }
    } catch (err: any) {
      console.error('Failed to fetch today\'s event:', err);
      setError(err?.response?.data?.message || 'Failed to load today\'s event');
      setCurrentEvent(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCurrentEvent();
  }, [fetchCurrentEvent]);

  const refetch = useCallback(() => {
    fetchCurrentEvent();
  }, [fetchCurrentEvent]);

  return { 
    currentEvent, 
    loading, 
    error, 
    refetch 
  };
};