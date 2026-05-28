/**
 * ChatHistory.tsx
 * 
 * ChatGPT Pro style chat history:
 * - Sab chats save hoti hain localStorage mein
 * - Recently chats sidebar mein dikhti hain
 * - Delete kar sakte ho individual ya sab
 * - Chat pe click se woh chat open ho jati hai
 * - Search bhi kar sakte ho
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  MessageSquare, Trash2, Search, X, Clock,
  ChevronLeft, ChevronRight, Plus, Edit3, Check
} from 'lucide-react';

// ==========================================
// TYPES
// ==========================================
export interface SavedMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

export interface SavedChat {
  id: string;
  title: string;
  messages: SavedMessage[];
  createdAt: string;
  updatedAt: string;
  messageCount: number;
}

// ==========================================
// STORAGE HELPERS
// ==========================================
const STORAGE_KEY = 'mughal_ai_chat_history';
const MAX_CHATS = 100;

export function getAllChats(): SavedChat[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch { return []; }
}

export function saveChat(chat: SavedChat): void {
  try {
    const chats = getAllChats();
    const existingIndex = chats.findIndex(c => c.id === chat.id);
    if (existingIndex >= 0) {
      chats[existingIndex] = chat;
    } else {
      chats.unshift(chat); // Naya chat sab se upar
    }
    // Max 100 chats rakhein
    if (chats.length > MAX_CHATS) chats.splice(MAX_CHATS);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
  } catch (e) { console.warn('Chat save failed:', e); }
}

export function deleteChat(chatId: string): void {
  try {
    const chats = getAllChats().filter(c => c.id !== chatId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
  } catch (e) { console.warn('Chat delete failed:', e); }
}

export function deleteAllChats(): void {
  localStorage.removeItem(STORAGE_KEY);
}

export function generateChatTitle(messages: SavedMessage[]): string {
  const firstUserMsg = messages.find(m => m.role === 'user');
  if (!firstUserMsg) return 'New Chat';
  const text = firstUserMsg.text.trim();
  if (text.length <= 40) return text;
  return text.substring(0, 40) + '...';
}

export function createNewChat(): SavedChat {
  return {
    id: `chat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    title: 'New Chat',
    messages: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    messageCount: 0
  };
}

// ==========================================
// CHAT HISTORY SIDEBAR COMPONENT
// ==========================================
interface ChatHistoryProps {
  currentChatId: string | null;
  onSelectChat: (chat: SavedChat) => void;
  onNewChat: () => void;
  onDeleteChat: (chatId: string) => void;
  refreshTrigger?: number;
}

export default function ChatHistory({
  currentChatId,
  onSelectChat,
  onNewChat,
  onDeleteChat,
  refreshTrigger
}: ChatHistoryProps) {
  const [chats, setChats] = useState<SavedChat[]>([]);
  const [search, setSearch] = useState('');
  const [collapsed, setCollapsed] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [showDeleteAll, setShowDeleteAll] = useState(false);

  const loadChats = useCallback(() => {
    setChats(getAllChats());
  }, []);

  useEffect(() => { loadChats(); }, [loadChats, refreshTrigger]);

  const filteredChats = chats.filter(c =>
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    c.messages.some(m => m.text.toLowerCase().includes(search.toLowerCase()))
  );

  // Group by time
  const groupedChats = {
    today: [] as SavedChat[],
    yesterday: [] as SavedChat[],
    last7days: [] as SavedChat[],
    older: [] as SavedChat[]
  };

  const now = new Date();
  filteredChats.forEach(chat => {
    const chatDate = new Date(chat.updatedAt);
    const diffDays = Math.floor((now.getTime() - chatDate.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays === 0) groupedChats.today.push(chat);
    else if (diffDays === 1) groupedChats.yesterday.push(chat);
    else if (diffDays <= 7) groupedChats.last7days.push(chat);
    else groupedChats.older.push(chat);
  });

  const handleDeleteChat = (e: React.MouseEvent, chatId: string) => {
    e.stopPropagation();
    deleteChat(chatId);
    onDeleteChat(chatId);
    loadChats();
  };

  const handleDeleteAll = () => {
    deleteAllChats();
    loadChats();
    setShowDeleteAll(false);
    onNewChat();
  };

  const handleRename = (chatId: string) => {
    const chats = getAllChats();
    const chat = chats.find(c => c.id === chatId);
    if (chat) {
      chat.title = editTitle.trim() || chat.title;
      saveChat(chat);
      loadChats();
    }
    setEditingId(null);
  };

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Collapsed state
  if (collapsed) {
    return (
      <div className="flex flex-col items-center py-4 gap-4 w-12 bg-zinc-950 border-r border-zinc-900 h-full">
        <button
          onClick={() => setCollapsed(false)}
          className="p-2 text-zinc-500 hover:text-zinc-200 transition-colors cursor-pointer"
          title="Open sidebar"
        >
          <ChevronRight className="size-4" />
        </button>
        <button
          onClick={onNewChat}
          className="p-2 text-zinc-500 hover:text-teal-400 transition-colors cursor-pointer"
          title="New chat"
        >
          <Plus className="size-4" />
        </button>
        <div className="flex-1 flex flex-col gap-1 items-center overflow-hidden">
          {chats.slice(0, 8).map(chat => (
            <button
              key={chat.id}
              onClick={() => onSelectChat(chat)}
              className={`size-7 rounded-lg flex items-center justify-center text-[10px] transition-all cursor-pointer ${currentChatId === chat.id ? 'bg-teal-500/20 text-teal-400 border border-teal-500/30' : 'bg-zinc-900 text-zinc-500 hover:bg-zinc-800'}`}
              title={chat.title}
            >
              <MessageSquare className="size-3" />
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-64 bg-zinc-950 border-r border-zinc-900 h-full overflow-hidden">
      
      {/* Header */}
      <div className="px-3 py-3 border-b border-zinc-900 flex items-center gap-2">
        <button
          onClick={onNewChat}
          className="flex-1 flex items-center gap-2 px-3 py-2 bg-teal-500/10 hover:bg-teal-500/20 border border-teal-500/20 hover:border-teal-500/40 text-teal-400 rounded-xl text-xs font-semibold transition-all cursor-pointer"
        >
          <Plus className="size-3.5" />
          <span>New Chat</span>
        </button>
        <button
          onClick={() => setCollapsed(true)}
          className="p-2 text-zinc-600 hover:text-zinc-300 transition-colors cursor-pointer rounded-lg hover:bg-zinc-900"
          title="Collapse sidebar"
        >
          <ChevronLeft className="size-4" />
        </button>
      </div>

      {/* Search */}
      <div className="px-3 py-2 border-b border-zinc-900">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-zinc-600" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Chats mein search karein..."
            className="w-full bg-zinc-900 border border-zinc-800 text-zinc-300 placeholder-zinc-600 rounded-lg pl-8 pr-3 py-2 text-xs focus:outline-none focus:border-zinc-600 transition-colors"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-600 hover:text-zinc-400 cursor-pointer">
              <X className="size-3" />
            </button>
          )}
        </div>
      </div>

      {/* Chats List */}
      <div className="flex-1 overflow-y-auto py-2">
        {chats.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <MessageSquare className="size-8 text-zinc-800 mx-auto mb-2" />
            <p className="text-zinc-600 text-xs">Koi chat nahi hai abhi</p>
            <p className="text-zinc-700 text-[10px] mt-1">Naya chat shuru karein</p>
          </div>
        ) : filteredChats.length === 0 ? (
          <div className="px-4 py-6 text-center">
            <p className="text-zinc-600 text-xs">Koi result nahi mila</p>
          </div>
        ) : (
          <>
            {/* Today */}
            {groupedChats.today.length > 0 && (
              <div className="mb-1">
                <p className="px-3 py-1 text-[10px] font-mono text-zinc-600 uppercase tracking-wider">Aaj</p>
                {groupedChats.today.map(chat => (
                  <ChatItem key={chat.id} chat={chat} currentChatId={currentChatId} editingId={editingId} editTitle={editTitle} onSelect={onSelectChat} onDelete={handleDeleteChat} onStartEdit={(id, title) => { setEditingId(id); setEditTitle(title); }} onSaveEdit={handleRename} onCancelEdit={() => setEditingId(null)} setEditTitle={setEditTitle} formatTime={formatTime} />
                ))}
              </div>
            )}
            {/* Yesterday */}
            {groupedChats.yesterday.length > 0 && (
              <div className="mb-1">
                <p className="px-3 py-1 text-[10px] font-mono text-zinc-600 uppercase tracking-wider">Kal</p>
                {groupedChats.yesterday.map(chat => (
                  <ChatItem key={chat.id} chat={chat} currentChatId={currentChatId} editingId={editingId} editTitle={editTitle} onSelect={onSelectChat} onDelete={handleDeleteChat} onStartEdit={(id, title) => { setEditingId(id); setEditTitle(title); }} onSaveEdit={handleRename} onCancelEdit={() => setEditingId(null)} setEditTitle={setEditTitle} formatTime={formatTime} />
                ))}
              </div>
            )}
            {/* Last 7 days */}
            {groupedChats.last7days.length > 0 && (
              <div className="mb-1">
                <p className="px-3 py-1 text-[10px] font-mono text-zinc-600 uppercase tracking-wider">Pichle 7 din</p>
                {groupedChats.last7days.map(chat => (
                  <ChatItem key={chat.id} chat={chat} currentChatId={currentChatId} editingId={editingId} editTitle={editTitle} onSelect={onSelectChat} onDelete={handleDeleteChat} onStartEdit={(id, title) => { setEditingId(id); setEditTitle(title); }} onSaveEdit={handleRename} onCancelEdit={() => setEditingId(null)} setEditTitle={setEditTitle} formatTime={formatTime} />
                ))}
              </div>
            )}
            {/* Older */}
            {groupedChats.older.length > 0 && (
              <div className="mb-1">
                <p className="px-3 py-1 text-[10px] font-mono text-zinc-600 uppercase tracking-wider">Purani</p>
                {groupedChats.older.map(chat => (
                  <ChatItem key={chat.id} chat={chat} currentChatId={currentChatId} editingId={editingId} editTitle={editTitle} onSelect={onSelectChat} onDelete={handleDeleteChat} onStartEdit={(id, title) => { setEditingId(id); setEditTitle(title); }} onSaveEdit={handleRename} onCancelEdit={() => setEditingId(null)} setEditTitle={setEditTitle} formatTime={formatTime} />
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Footer - Delete All */}
      {chats.length > 0 && (
        <div className="px-3 py-2 border-t border-zinc-900">
          {showDeleteAll ? (
            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-400 flex-1">Sab delete karein?</span>
              <button onClick={handleDeleteAll} className="px-2 py-1 bg-red-600 hover:bg-red-500 text-white text-[10px] rounded-md cursor-pointer font-bold">Haan</button>
              <button onClick={() => setShowDeleteAll(false)} className="px-2 py-1 bg-zinc-800 text-zinc-400 text-[10px] rounded-md cursor-pointer">Nahi</button>
            </div>
          ) : (
            <button
              onClick={() => setShowDeleteAll(true)}
              className="w-full flex items-center gap-2 px-2 py-1.5 text-zinc-600 hover:text-red-400 hover:bg-zinc-900 rounded-lg text-xs transition-all cursor-pointer"
            >
              <Trash2 className="size-3.5" />
              <span>Sab chats delete karein</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ==========================================
// SINGLE CHAT ITEM
// ==========================================
interface ChatItemProps {
  key?: React.Key;
  chat: SavedChat;
  currentChatId: string | null;
  editingId: string | null;
  editTitle: string;
  onSelect: (chat: SavedChat) => void;
  onDelete: (e: React.MouseEvent, id: string) => void;
  onStartEdit: (id: string, title: string) => void;
  onSaveEdit: (id: string) => void;
  onCancelEdit: () => void;
  setEditTitle: (t: string) => void;
  formatTime: (d: string) => string;
}

function ChatItem({ chat, currentChatId, editingId, editTitle, onSelect, onDelete, onStartEdit, onSaveEdit, onCancelEdit, setEditTitle, formatTime }: ChatItemProps) {
  const isActive = currentChatId === chat.id;
  const isEditing = editingId === chat.id;

  return (
    <div
      className={`group mx-2 mb-0.5 rounded-xl transition-all cursor-pointer ${isActive ? 'bg-zinc-800 border border-zinc-700' : 'hover:bg-zinc-900'}`}
      onClick={() => !isEditing && onSelect(chat)}
    >
      <div className="px-3 py-2.5 flex items-start gap-2">
        <MessageSquare className={`size-3.5 mt-0.5 shrink-0 ${isActive ? 'text-teal-400' : 'text-zinc-600'}`} />
        
        <div className="flex-1 min-w-0">
          {isEditing ? (
            <div className="flex items-center gap-1" onClick={e => e.stopPropagation()}>
              <input
                type="text"
                value={editTitle}
                onChange={e => setEditTitle(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') onSaveEdit(chat.id); if (e.key === 'Escape') onCancelEdit(); }}
                className="flex-1 bg-zinc-800 border border-zinc-600 text-zinc-200 text-xs rounded px-1.5 py-0.5 focus:outline-none focus:border-teal-500"
                autoFocus
              />
              <button onClick={() => onSaveEdit(chat.id)} className="p-0.5 text-teal-400 cursor-pointer"><Check className="size-3" /></button>
              <button onClick={onCancelEdit} className="p-0.5 text-zinc-500 cursor-pointer"><X className="size-3" /></button>
            </div>
          ) : (
            <>
              <p className={`text-xs truncate leading-tight ${isActive ? 'text-zinc-100 font-medium' : 'text-zinc-300'}`}>{chat.title}</p>
              <p className="text-[10px] text-zinc-600 mt-0.5 flex items-center gap-1">
                <Clock className="size-2.5" />
                {formatTime(chat.updatedAt)} • {chat.messageCount} msgs
              </p>
            </>
          )}
        </div>

        {!isEditing && (
          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
            <button
              onClick={() => onStartEdit(chat.id, chat.title)}
              className="p-1 text-zinc-600 hover:text-zinc-300 cursor-pointer rounded"
              title="Rename"
            >
              <Edit3 className="size-3" />
            </button>
            <button
              onClick={e => onDelete(e, chat.id)}
              className="p-1 text-zinc-600 hover:text-red-400 cursor-pointer rounded"
              title="Delete"
            >
              <Trash2 className="size-3" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
