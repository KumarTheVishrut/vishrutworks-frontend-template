'use client';

import { useStreamChat } from '@/hooks/useStreamChat';
import { ErrorBoundary } from '@/components/shared/ErrorBoundary';
import { ChatSkeleton } from '@/components/shared/Skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Send, Bot, User } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

function ChatWindow() {
  const [input, setInput] = useState('');
  const { response, isStreaming, sendMessage } = useStreamChat();
  const [messages, setMessages] = useState<{role: 'user' | 'assistant', content: string}[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, response]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isStreaming) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    
    await sendMessage(userMsg);
  };

  useEffect(() => {
    if (!isStreaming && response) {
      setMessages(prev => [...prev, { role: 'assistant', content: response }]);
    }
  }, [isStreaming, response]);

  return (
    <Card className="flex flex-col h-[calc(100vh-8rem)]">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl">
          <Bot className="h-6 w-6 text-primary" />
          AI Assistant
        </CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-y-auto space-y-4 p-4" ref={scrollRef}>
        {messages.map((m, i) => (
          <div key={i} className={cn(
            "flex gap-3 max-w-[80%] p-3 rounded-lg",
            m.role === 'user' ? "ml-auto bg-primary text-primary-foreground" : "mr-auto bg-muted border"
          )}>
            {m.role === 'assistant' && <Bot className="h-5 w-5 shrink-0 mt-0.5" />}
            <div className="whitespace-pre-wrap">{m.content}</div>
            {m.role === 'user' && <User className="h-5 w-5 shrink-0 mt-0.5" />}
          </div>
        ))}
        {isStreaming && response && (
          <div className="flex gap-3 max-w-[80%] p-3 rounded-lg mr-auto bg-muted border animate-in fade-in slide-in-from-bottom-2 duration-300">
            <Bot className="h-5 w-5 shrink-0 mt-0.5" />
            <div className="whitespace-pre-wrap">
              {response}
              <span className="inline-block w-2 h-4 ml-1 bg-primary animate-pulse align-middle" />
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter className="p-4 border-t">
        <form onSubmit={handleSubmit} className="flex w-full gap-2">
          <Input 
            placeholder="Type your message..." 
            value={input} 
            onChange={(e) => setInput(e.target.value)}
            disabled={isStreaming}
            className="flex-1"
          />
          <Button type="submit" disabled={isStreaming || !input.trim()} size="icon">
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </CardFooter>
    </Card>
  );
}

export default function ChatPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">AI Chat</h1>
      <ErrorBoundary fallback={<div className="p-8 border-2 border-dashed rounded-lg text-center">Chat interface failed to load.</div>}>
        <ChatWindow />
      </ErrorBoundary>
    </div>
  );
}
