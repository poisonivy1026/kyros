import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Send, Sparkles, BookOpen, Heart, Zap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useGameState } from '@/hooks/use-game-state';

interface Message {
  id: string;
  content: string;
  sender: 'user' | 'sage';
  timestamp: Date;
  questHint?: string;
}

interface PixelSageProps {
  subject?: string;
  onClose: () => void;
}

export const PixelSage: React.FC<PixelSageProps> = ({ subject, onClose }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const { gameState, interactWithPixelSage } = useGameState();

  useEffect(() => {
    // Initialize with welcome message from the Pixel Sage
    const welcomeMessage: Message = {
      id: '1',
      content: subject 
        ? `Greetings, young scholar! I am the Pixel Sage, keeper of ancient knowledge. I sense you seek wisdom in ${subject}. The arcane arts of learning await you! ✨📚`
        : `Welcome, seeker of knowledge! I am the Pixel Sage, guardian of this realm's wisdom. I have wandered the digital realms for centuries, gathering insights to share with curious minds like yours. What mysteries shall we unravel together today? 🌟🎮`,
      sender: 'sage',
      timestamp: new Date(),
      questHint: 'Try asking about learning strategies or study tips!'
    };
    setMessages([welcomeMessage]);
  }, [subject]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      content: input,
      sender: 'user',
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    // Track interaction for quest progress
    interactWithPixelSage();

    // Simulate AI response with quest context
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        content: generateSageResponse(input, subject),
        sender: 'sage',
        timestamp: new Date(),
        questHint: generateQuestHint(input, subject)
      };

      setMessages(prev => [...prev, botResponse]);
    } catch (error) {
      toast({
        title: "Arcane Interference",
        description: "The magical connection is unstable. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const generateSageResponse = (userInput: string, subject?: string): string => {
    const input = userInput.toLowerCase();
    
    if (input.includes('help') || input.includes('stuck')) {
      return `Fear not, young apprentice! Every master was once a beginner. Let me share an ancient technique: break your challenge into smaller magical fragments. Each fragment conquered brings you closer to mastery! 🧙‍♂️✨`;
    }
    
    if (input.includes('quest') || input.includes('mission')) {
      return `Ah, you seek purpose! The realm offers many noble quests. Visit the Healing Fountain to nurture your spirit, practice spells in the Spellbook to sharpen your mind, and activate your Energy Shield when challenges arise. Each quest completed strengthens your inner magic! 🏆🎯`;
    }
    
    if (input.includes('mood') || input.includes('feeling')) {
      return `Your emotional state is the foundation of all learning magic! The Healing Fountain awaits your visit. A balanced spirit absorbs knowledge like a sponge. Remember, even the greatest sages need moments of reflection and care! 🌊💚`;
    }
    
    if (input.includes('spell') || input.includes('magic')) {
      return `The arcane arts of learning! Each spell you master in the Spellbook represents knowledge conquered. Start with simple cantrips (basic concepts) and work your way up to grand incantations (complex theories). Practice makes the magic permanent! 📖⚡`;
    }
    
    if (input.includes('energy') || input.includes('focus')) {
      return `Your Energy Shield protects against distractions and mental fatigue! Activate it when you need deep concentration. The shield draws power from your determination and grows stronger with each quest completed. Stay focused, brave adventurer! 🛡️🔥`;
    }
    
    // Subject-specific responses
    if (subject) {
      const responses = [
        `Excellent question about ${subject}! In the ancient archives, I discovered that this subject reveals the fundamental patterns of our universe. Let me illuminate the path to understanding... 🌟`,
        `Ah, ${subject}! A fascinating realm of knowledge. The sages of old believed that mastering this subject unlocks hidden potentials within the mind. Let's explore its mysteries together! 📚✨`,
        `Your curiosity about ${subject} warms my ancient circuits! This subject holds keys to understanding greater truths. Approach it with an open mind, and the knowledge shall flow like magic! 🔮💫`
      ];
      
      return responses[Math.floor(Math.random() * responses.length)];
    }
    
    // General wisdom responses
    const wisdomResponses = [
      `An intriguing query! The path to knowledge is paved with curiosity. Remember: every question asked is a step toward wisdom, and every mistake is a lesson in disguise. Keep exploring! 🌈`,
      `Your quest for understanding is admirable! The greatest sages were those who never stopped asking questions. Embrace the journey of learning, for it is endless and wondrous! 🚀`,
      `Wisdom flows through your question! In this digital realm, knowledge is the ultimate treasure. Seek it with passion, share it with kindness, and watch your inner light shine brighter! ⭐`
    ];
    
    return wisdomResponses[Math.floor(Math.random() * wisdomResponses.length)];
  };

  const generateQuestHint = (userInput: string, subject?: string): string => {
    const input = userInput.toLowerCase();
    
    if (input.includes('quest') || input.includes('mission')) {
      return '💡 Quest Hint: Check your active missions in the Dashboard to track your progress!';
    }
    
    if (input.includes('practice') || input.includes('study')) {
      return '📖 Pro Tip: Visit the Spellbook for practice sessions that boost your learning power!';
    }
    
    if (input.includes('tired') || input.includes('focus')) {
      return '🛡️ Strategy: Activate your Energy Shield for enhanced concentration during study sessions!';
    }
    
    if (input.includes('wellbeing') || input.includes('health')) {
      return '🌊 Wellness Tip: Daily check-ins at the Healing Fountain maintain your learning momentum!';
    }
    
    return '✨ Sage Wisdom: Every interaction brings you closer to mastering the arcane arts of learning!';
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const isSageAvailable = !gameState.pixelSageCooldown;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl h-[600px] flex flex-col border-primary/50 shadow-glow">
        <CardHeader className="pb-4 bg-gradient-to-r from-primary/20 to-accent/20">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center animate-glow-pulse">
                  <Sparkles className="text-primary-foreground" size={24} />
                </div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-accent rounded-full animate-pulse"></div>
              </div>
              <div>
                <CardTitle className="font-pixel text-lg text-primary">Pixel Sage</CardTitle>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant={isSageAvailable ? "default" : "secondary"} className="font-retro text-xs">
                    {isSageAvailable ? "Available" : "Meditating..."}
                  </Badge>
                  {subject && (
                    <Badge variant="outline" className="font-retro text-xs">
                      {subject} Specialist
                    </Badge>
                  )}
                </div>
              </div>
            </div>
            <Button variant="ghost" size="sm" onClick={onClose} className="text-muted-foreground hover:text-foreground">
              ✕
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="flex-1 flex flex-col gap-4 p-4">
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
                        : 'bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/30 mr-8'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {message.sender === 'sage' && (
                        <div className="flex flex-col items-center">
                          <Sparkles size={16} className="text-accent mt-1 flex-shrink-0" />
                          <div className="w-0.5 h-4 bg-accent/30 mt-1"></div>
                        </div>
                      )}
                      {message.sender === 'user' && (
                        <div className="w-2 h-2 bg-primary-foreground rounded-full mt-2"></div>
                      )}
                      <div className="flex-1">
                        <div className="font-retro text-sm">{message.content}</div>
                        {message.questHint && message.sender === 'sage' && (
                          <div className="mt-2 p-2 bg-accent/10 rounded border border-accent/30">
                            <p className="font-retro text-xs text-accent">{message.questHint}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-gradient-to-r from-primary/10 to-accent/10 border border-primary/30 p-3 rounded-lg mr-8">
                    <div className="flex items-center gap-2">
                      <Sparkles size={16} className="text-accent" />
                      <div className="flex space-x-1">
                        <div className="w-2 h-2 bg-accent rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-accent rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                      <span className="font-retro text-xs text-accent">Consulting ancient texts...</span>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          {/* Quick Actions */}
          <div className="flex gap-2 flex-wrap">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setInput("Tell me about quests")}
              className="font-retro text-xs"
              disabled={!isSageAvailable || isLoading}
            >
              <BookOpen size={12} className="mr-1" />
              Quests
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setInput("How can I improve my focus?")}
              className="font-retro text-xs"
              disabled={!isSageAvailable || isLoading}
            >
              <Zap size={12} className="mr-1" />
              Focus Tips
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setInput("I need wellbeing advice")}
              className="font-retro text-xs"
              disabled={!isSageAvailable || isLoading}
            >
              <Heart size={12} className="mr-1" />
              Wellness
            </Button>
          </div>

          {/* Input */}
          <div className="flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={isSageAvailable ? "Ask the Pixel Sage for wisdom..." : "The Sage is meditating..."}
              className="flex-1 font-retro"
              disabled={!isSageAvailable || isLoading}
            />
            <Button 
              onClick={handleSendMessage} 
              disabled={!input.trim() || isLoading || !isSageAvailable}
              variant="pixel"
            >
              <Send size={16} />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};