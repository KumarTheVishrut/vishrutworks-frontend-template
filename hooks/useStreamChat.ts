// hooks/useStreamChat.ts
import { useState } from 'react';
import { useAuth } from '@clerk/nextjs';

export const useStreamChat = () => {
  const [response, setResponse] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const { getToken } = useAuth();

  const sendMessage = async (message: string) => {
    setIsStreaming(true);
    setResponse('');

    try {
      const token = await getToken();
      const eventSource = new EventSource(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/chat/stream?message=${encodeURIComponent(message)}&token=${token}`
      );

      eventSource.onmessage = (event) => {
        if (event.data === '[DONE]') {
          eventSource.close();
          setIsStreaming(false);
          return;
        }
        setResponse((prev) => prev + event.data);
      };

      eventSource.onerror = () => {
        eventSource.close();
        setIsStreaming(false);
      };
    } catch (error) {
      console.error('Streaming error:', error);
      setIsStreaming(false);
    }
  };

  return { response, isStreaming, sendMessage };
};
