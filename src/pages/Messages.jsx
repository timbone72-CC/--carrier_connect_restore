
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { MessageSquare, Send, Search, Plus, Paperclip, MoreVertical } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import UserAvatar from "../components/UserAvatar";
import LoadingSkeleton from "../components/LoadingSkeleton";
import { toast } from "sonner";
import { format } from "date-fns";

export default function Messages() {
  const [user, setUser] = useState(null);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [messageText, setMessageText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const queryClient = useQueryClient();

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    const currentUser = await base44.auth.me();
    setUser(currentUser);
  };

  const { data: conversations = [], isLoading: conversationsLoading } = useQuery({
    queryKey: ["conversations", user?.id],
    queryFn: async () => {
      if (!user) return [];
      const allConvos = await base44.entities.Conversation.list();
      return allConvos.filter(c => c.participants?.includes(user.id));
    },
    enabled: !!user,
  });

  const { data: messages = [], isLoading: messagesLoading } = useQuery({
    queryKey: ["messages", selectedConversation?.id],
    queryFn: () => 
      selectedConversation 
        ? base44.entities.Message.filter({ conversation_id: selectedConversation.id })
        : [],
    enabled: !!selectedConversation,
    refetchInterval: 5000, // Refresh every 5 seconds for near real-time updates
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (messageData) => {
      const msg = await base44.entities.Message.create(messageData);
      
      // Update conversation
      await base44.entities.Conversation.update(selectedConversation.id, {
        last_message_at: new Date().toISOString(),
        last_message_preview: messageText.substring(0, 100),
      });
      
      return msg;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["messages"]);
      queryClient.invalidateQueries(["conversations"]);
      setMessageText("");
      toast.success("Message sent!");
    },
  });

  const handleSendMessage = () => {
    if (!messageText.trim() || !selectedConversation) return;

    sendMessageMutation.mutate({
      conversation_id: selectedConversation.id,
      sender_id: user.id,
      sender_name: user.full_name,
      sender_type: user.role === "admin" ? "admin" : "driver",
      message_text: messageText,
      read: false,
    });
  };

  const filteredConversations = conversations.filter(c =>
    c.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.last_message_preview?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedMessages = [...messages].sort(
    (a, b) => new Date(a.created_date) - new Date(b.created_date)
  );

  return (
    <div className="p-6 bg-[#F5F6FA] h-[calc(100vh-100px)]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          <MessageSquare className="w-8 h-8 inline text-[#FFB703] mr-2" />
          Messages
        </h1>
        <p className="text-gray-600">Communicate with drivers and fleet managers</p>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-6 h-[calc(100%-100px)]">
        {/* Conversations List */}
        <Card className="shadow-lg border-none lg:col-span-1">
          <CardHeader>
            <div className="flex justify-between items-center mb-4">
              <CardTitle className="text-lg">Conversations</CardTitle>
              <Button size="icon" variant="ghost">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[600px]">
              {conversationsLoading ? (
                <LoadingSkeleton type="list" items={5} />
              ) : filteredConversations.length > 0 ? (
                <div className="divide-y">
                  {filteredConversations.map((conversation) => {
                    const unreadCount = conversation.unread_count?.[user?.id] || 0;
                    const isSelected = selectedConversation?.id === conversation.id;
                    
                    return (
                      <div
                        key={conversation.id}
                        onClick={() => setSelectedConversation(conversation)}
                        className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${
                          isSelected ? "bg-blue-50 border-l-4 border-[#FFB703]" : ""
                        }`}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-semibold text-sm">{conversation.subject || "Conversation"}</h3>
                          {unreadCount > 0 && (
                            <Badge className="bg-[#FFB703] text-[#0D1B2A]">{unreadCount}</Badge>
                          )}
                        </div>
                        <p className="text-xs text-gray-600 line-clamp-2 mb-2">
                          {conversation.last_message_preview || "No messages yet"}
                        </p>
                        <p className="text-xs text-gray-400">
                          {conversation.last_message_at 
                            ? format(new Date(conversation.last_message_at), "MMM d, h:mm a")
                            : format(new Date(conversation.created_date), "MMM d, h:mm a")}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <MessageSquare className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No conversations yet</p>
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Messages Area */}
        <Card className="shadow-lg border-none lg:col-span-2 flex flex-col">
          {selectedConversation ? (
            <>
              <CardHeader className="border-b">
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>{selectedConversation.subject || "Conversation"}</CardTitle>
                    <p className="text-xs text-gray-500 mt-1">
                      {selectedConversation.participants?.length || 0} participants
                    </p>
                  </div>
                  <Button size="icon" variant="ghost">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>

              <CardContent className="flex-1 p-0">
                <ScrollArea className="h-[500px] p-4">
                  {messagesLoading ? (
                    <LoadingSkeleton type="list" items={3} />
                  ) : (
                    <div className="space-y-4">
                      {sortedMessages.map((message) => {
                        const isOwnMessage = message.sender_id === user?.id;
                        
                        return (
                          <motion.div
                            key={message.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`flex gap-3 ${isOwnMessage ? "flex-row-reverse" : ""}`}
                          >
                            <UserAvatar 
                              user={{ full_name: message.sender_name, email: message.sender_id }}
                              size="sm"
                            />
                            <div className={`flex-1 max-w-[70%] ${isOwnMessage ? "items-end" : ""}`}>
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs font-semibold text-gray-700">
                                  {message.sender_name}
                                </span>
                                <span className="text-xs text-gray-400">
                                  {format(new Date(message.created_date), "h:mm a")}
                                </span>
                              </div>
                              <div
                                className={`p-3 rounded-lg ${
                                  isOwnMessage
                                    ? "bg-[#FFB703] text-[#0D1B2A]"
                                    : "bg-gray-100 text-gray-900"
                                }`}
                              >
                                <p className="text-sm">{message.message_text}</p>
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </ScrollArea>
              </CardContent>

              <div className="border-t p-4">
                <div className="flex gap-2">
                  <Button size="icon" variant="ghost">
                    <Paperclip className="w-4 h-4" />
                  </Button>
                  <Textarea
                    placeholder="Type your message..."
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    className="flex-1 min-h-[60px] max-h-[120px]"
                  />
                  <Button
                    onClick={handleSendMessage}
                    disabled={!messageText.trim()}
                    className="bg-[#FFB703] hover:bg-[#E5A503] text-[#0D1B2A]"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              <div className="text-center">
                <MessageSquare className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                <p className="text-lg font-semibold mb-2">Select a conversation</p>
                <p className="text-sm">Choose a conversation from the list to start messaging</p>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
