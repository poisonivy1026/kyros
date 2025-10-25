import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, Bot, User, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useChatState } from '@/hooks/useGameState';
import type { ChatMessage } from '@/types/game';

interface ChatInterfaceProps {
  subject?: string;
  onClose: () => void;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ subject, onClose }) => {
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const channelKey = subject ? subject.toLowerCase().replace(/\s+/g, '-') : 'general';
  const { persona, messages, appendMessage } = useChatState(channelKey);

  useEffect(() => {
    if (!messages.length) {
      const welcomeMessage: Omit<ChatMessage, 'id' | 'timestamp'> = {
        content: subject
          ? `Hello! I'm your ${subject} companion! Ready to explore some exciting topics? Ask me anything about ${subject}, and let's make learning fun! 🎮✨`
          : `Hi there! I'm ${persona?.replace('-', ' ') || 'your learning companion'}! I'm here to help you with any subject. What would you like to learn about today? 🌟`,
        sender: 'bot',
        subject,
        persona,
      };
      appendMessage(welcomeMessage);
    }
  }, [messages.length, subject, persona, appendMessage]);

  useEffect(() => {
    scrollToBottom();
  }, [messages.length]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed) return;

    const userMessage: Omit<ChatMessage, 'id' | 'timestamp'> = {
      content: trimmed,
      sender: 'user',
      subject,
    };

    appendMessage(userMessage);
    setInput('');
    setIsLoading(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));

      const botResponse: Omit<ChatMessage, 'id' | 'timestamp'> = {
        content: generateResponse(trimmed, subject, persona),
        sender: 'bot',
        subject,
        persona,
      };

      appendMessage(botResponse);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to get response. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const generateResponse = (userInput: string, currentSubject?: string, tone?: string): string => {
    const personaLabel = tone ? tone.replace('-', ' ') : 'learning companion';
    const subjectLabel = currentSubject || 'learning';
    const focus = userInput || 'this topic';
    const responses = [
      `That's a great question about ${subjectLabel}! As your ${personaLabel}, let me help you explore "${focus}" in more detail. 🎓`,
      `Excellent curiosity! ${currentSubject ? `In ${subjectLabel}, ` : ''}we can unpack "${focus}" together step by step. ✨`,
      `Nice thinking! I'll break "${focus}" into smaller, friendlier pieces for you. 🧩`,
      `You're on the right track! Let's turn "${focus}" into a mini quest and level up your knowledge. 🚀`,
    ];

    return responses[Math.floor(Math.random() * responses.length)];
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <Card className="card-pixel h-[600px] flex flex-col">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="font-pixel text-lg flex items-center gap-2">
            <Bot className="text-primary animate-glow-pulse" />
            {subject ? `${subject} Tutor` : 'Kyros AI'}
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={onClose}>
            ✕
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col gap-4">
        {/* Messages */}
        <ScrollArea className="flex-1 pr-4">
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[80%] p-3 rounded-lg ${
                    message.sender === 'user'
                      ? 'bg-primary text-primary-foreground ml-8'
                      : 'bg-muted text-muted-foreground mr-8'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    {message.sender === 'bot' && (
                      <Bot size={16} className="text-accent mt-1 flex-shrink-0" />
                    )}
                    {message.sender === 'user' && (
                      <User size={16} className="text-primary-foreground mt-1 flex-shrink-0" />
                    )}
                    <div className="font-retro text-sm">{message.content}</div>
                  </div>
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-muted text-muted-foreground p-3 rounded-lg mr-8">
                  <div className="flex items-center gap-2">
                    <Bot size={16} className="text-accent" />
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-accent rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* Input */}
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ask me anything about learning..."
            className="flex-1 font-retro"
            disabled={isLoading}
          />
          <Button 
            onClick={handleSendMessage} 
            disabled={!input.trim() || isLoading}
            variant="pixel"
          >
            <Send size={16} />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};