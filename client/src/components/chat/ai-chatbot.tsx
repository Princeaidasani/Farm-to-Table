import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Bot, 
  User, 
  Send, 
  Mic, 
  Paperclip, 
  Volume2,
  Globe
} from "lucide-react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import type { ChatMessage } from "@shared/schema";

interface Message {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
  language?: string;
}

export default function AIChatbot() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      content: "नमस्ते! मैं आपका AI सहायक हूं। मैं आपकी फसल की कीमतों, मौसम, सरकारी योजनाओं और खेती की सलाह में मदद कर सकता हूं। आप क्या जानना चाहते हैं?\n\nHello! I'm your AI assistant. I can help with crop prices, weather, government schemes, and farming advice. What would you like to know?",
      isUser: false,
      timestamp: new Date(),
      language: "hindi"
    }
  ]);
  const [inputMessage, setInputMessage] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("hindi");
  const [isRecording, setIsRecording] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  // Mock user ID - in real app this would come from auth
  const userId = "farmer-1";

  const { data: chatHistory } = useQuery<ChatMessage[]>({
    queryKey: ["/api/chat/history", userId],
    queryFn: async () => {
      const response = await fetch(`/api/chat/history/${userId}`);
      if (!response.ok) throw new Error("Failed to fetch chat history");
      return response.json() as Promise<ChatMessage[]>;
    },
  });

  // Load previous conversation once it arrives (TanStack Query v5 has no onSuccess)
  const historyLoaded = useRef(false);
  useEffect(() => {
    const history = chatHistory;
    if (!history || historyLoaded.current) return;
    historyLoaded.current = true;
    if (history.length > 0) {
      const formattedHistory: Message[] = history.map((msg) => ({
        id: msg.id,
        content: msg.message,
        isUser: true,
        timestamp: new Date(msg.createdAt!),
      }));

      const responseHistory: Message[] = history
        .filter((msg) => msg.response)
        .map((msg) => ({
          id: `${msg.id}-response`,
          content: msg.response!,
          isUser: false,
          timestamp: new Date(msg.createdAt!),
          language: msg.language || "english",
        }));

      const allHistory = [...formattedHistory, ...responseHistory].sort(
        (a, b) => a.timestamp.getTime() - b.timestamp.getTime(),
      );

      setMessages((prev) => [...prev, ...allHistory]);
    }
  }, [chatHistory]);

  const sendMessageMutation = useMutation({
    mutationFn: async (messageData: { message: string; language: string }) => {
      const response = await fetch("/api/chat/message", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          message: messageData.message,
          language: messageData.language,
          category: "general",
        }),
      });
      if (!response.ok) throw new Error("Failed to send message");
      return response.json() as Promise<ChatMessage>;
    },
    onSuccess: (response) => {
      // Add AI response to messages
      const aiMessage: Message = {
        id: `${response.id}-response`,
        content: response.response || "मुझे खुशी होगी आपकी मदद करने में। कृपया और जानकारी दें।\n\nI'd be happy to help you. Please provide more information.",
        isUser: false,
        timestamp: new Date(),
        language: response.language || "english"
      };
      
      setMessages(prev => [...prev, aiMessage]);
    },
    onError: () => {
      toast({
        title: "Message failed to send",
        description: "Please try again later",
        variant: "destructive",
      });
    },
  });

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      content: inputMessage,
      isUser: true,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    
    // Send to API
    sendMessageMutation.mutate({
      message: inputMessage,
      language: selectedLanguage,
    });

    setInputMessage("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleQuickQuestion = (question: string) => {
    setInputMessage(question);
    setTimeout(() => handleSendMessage(), 100);
  };

  const handleVoiceRecord = () => {
    setIsRecording(!isRecording);
    // In a real app, implement voice recording functionality
    toast({
      title: isRecording ? "Voice recording stopped" : "Voice recording started",
      description: "Voice feature will be available soon",
    });
  };

  const handleTextToSpeech = (text: string) => {
    // In a real app, implement text-to-speech
    toast({
      title: "Text-to-speech activated",
      description: "Audio feature will be available soon",
    });
  };

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  }, [messages]);

  const quickQuestions = [
    { hindi: "आज का मौसम", english: "Today's weather" },
    { hindi: "सब्जी की कीमतें", english: "Vegetable prices" },
    { hindi: "फसल की सलाह", english: "Crop advice" },
    { hindi: "सरकारी योजना", english: "Government schemes" },
  ];

  const languages = [
    { value: "hindi", label: "🇮🇳 Hindi", flag: "🇮🇳" },
    { value: "english", label: "🇺🇸 English", flag: "🇺🇸" },
    { value: "marathi", label: "🇮🇳 Marathi", flag: "🇮🇳" },
    { value: "telugu", label: "🇮🇳 Telugu", flag: "🇮🇳" },
  ];

  return (
    <Card className="w-full max-w-4xl mx-auto shadow-lg overflow-hidden" data-testid="ai-chatbot">
      {/* Chat Header */}
      <CardHeader className="bg-farm-primary px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
              <Bot className="text-white h-6 w-6" />
            </div>
            <div>
              <h3 className="text-white font-semibold" data-testid="text-chatbot-title">Farm AI Assistant</h3>
              <p className="text-green-100 text-sm">Online • Responds instantly</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
              <SelectTrigger className="bg-white bg-opacity-20 text-white border-0 w-32" data-testid="select-language">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {languages.map((lang) => (
                  <SelectItem key={lang.value} value={lang.value}>
                    {lang.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              variant="ghost"
              size="icon"
              className="text-white hover:text-green-200"
              onClick={() => handleTextToSpeech("AI Assistant ready")}
              data-testid="button-text-to-speech"
            >
              <Volume2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      {/* Chat Messages */}
      <CardContent className="p-0">
        <ScrollArea className="h-96 p-6" ref={scrollAreaRef} data-testid="chat-messages">
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex items-start space-x-3 ${
                  message.isUser ? "justify-end" : "justify-start"
                }`}
                data-testid={`message-${message.id}`}
              >
                {!message.isUser && (
                  <div className="w-8 h-8 bg-farm-primary rounded-full flex items-center justify-center flex-shrink-0">
                    <Bot className="text-white h-4 w-4" />
                  </div>
                )}
                
                <div
                  className={`max-w-sm lg:max-w-md xl:max-w-lg px-4 py-3 rounded-2xl ${
                    message.isUser
                      ? "bg-farm-primary text-white rounded-tr-sm"
                      : "bg-gray-100 text-gray-800 rounded-tl-sm"
                  }`}
                >
                  <p className="whitespace-pre-wrap text-sm" data-testid={`message-content-${message.id}`}>
                    {message.content}
                  </p>
                  {message.language && !message.isUser && (
                    <Badge variant="outline" className="mt-2 text-xs">
                      <Globe className="h-3 w-3 mr-1" />
                      {languages.find(l => l.value === message.language)?.label.split(' ')[1] || message.language}
                    </Badge>
                  )}
                </div>
                
                {message.isUser && (
                  <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center flex-shrink-0">
                    <User className="text-gray-600 h-4 w-4" />
                  </div>
                )}
              </div>
            ))}
            
            {/* Typing Indicator */}
            {sendMessageMutation.isPending && (
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-farm-primary rounded-full flex items-center justify-center flex-shrink-0">
                  <Bot className="text-white h-4 w-4" />
                </div>
                <div className="bg-gray-100 rounded-2xl rounded-tl-sm px-4 py-3">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: "0.2s" }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse" style={{ animationDelay: "0.4s" }}></div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Chat Input */}
        <div className="border-t border-gray-200 p-4">
          <div className="flex items-center space-x-3 mb-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleVoiceRecord}
              className={`${isRecording ? "text-red-500" : "text-gray-500 hover:text-farm-primary"}`}
              data-testid="button-voice-record"
            >
              <Mic className="h-5 w-5" />
            </Button>
            
            <div className="flex-1 relative">
              <Input
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder={
                  selectedLanguage === "hindi" 
                    ? "अपना सवाल यहाँ लिखें..."
                    : "Type your question here..."
                }
                className="pr-10"
                data-testid="input-chat-message"
              />
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-farm-primary h-8 w-8"
                data-testid="button-attach-file"
              >
                <Paperclip className="h-4 w-4" />
              </Button>
            </div>
            
            <Button
              onClick={handleSendMessage}
              disabled={!inputMessage.trim() || sendMessageMutation.isPending}
              className="bg-farm-primary text-white hover:bg-farm-secondary"
              data-testid="button-send-message"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          
          {/* Quick Questions */}
          <div className="flex flex-wrap gap-2">
            {quickQuestions.map((question, index) => (
              <Button
                key={index}
                variant="outline"
                size="sm"
                onClick={() => handleQuickQuestion(
                  selectedLanguage === "hindi" ? question.hindi : question.english
                )}
                className="text-xs hover:bg-farm-light hover:text-farm-primary hover:border-farm-primary"
                data-testid={`button-quick-question-${index}`}
              >
                {selectedLanguage === "hindi" ? question.hindi : question.english}
              </Button>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
