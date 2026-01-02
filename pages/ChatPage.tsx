
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../App';
import { Message, User } from '../types';
import { mockApi } from '../services/mockApi';
import { ICONS } from '../constants';

const ChatPage: React.FC = () => {
  const { receiverId } = useParams<{ receiverId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [conversations, setConversations] = useState<User[]>([]);
  const [activeReceiver, setActiveReceiver] = useState<User | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  const scrollRef = useRef<HTMLDivElement>(null);

  // Initialize conversations
  useEffect(() => {
    if (user) {
      const activeConvos = mockApi.getConversations(user.id);
      setConversations(activeConvos);

      if (receiverId) {
        const rec = mockApi.getAllUsers().find(u => u.id === receiverId);
        if (rec) {
          setActiveReceiver(rec);
          // If not in convo list yet (e.g., first time chat), add it visually
          if (!activeConvos.find(c => c.id === rec.id)) {
            setConversations([rec, ...activeConvos]);
          }
        }
      } else if (activeConvos.length > 0) {
        setActiveReceiver(activeConvos[0]);
      }
    }
  }, [user, receiverId]);

  // Load messages for active receiver
  useEffect(() => {
    if (user && activeReceiver) {
      const msgs = mockApi.getMessages(user.id, activeReceiver.id);
      setMessages(msgs);
    }
  }, [user, activeReceiver]);

  // Auto-scroll to bottom
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !activeReceiver || !inputText.trim()) return;

    const newMsg = mockApi.sendMessage(user.id, activeReceiver.id, inputText);
    setMessages([...messages, newMsg]);
    setInputText('');

    // Simulated echo response removed per user request
  };

  const filteredConversations = conversations.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto h-[calc(100vh-140px)] flex flex-col md:flex-row bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-2xl">
      {/* Sidebar: Conversation List */}
      <div className="w-full md:w-80 lg:w-96 border-r border-slate-100 flex flex-col bg-slate-50/30">
        <div className="p-6 space-y-4">
           <h2 className="text-2xl font-black text-slate-900">Messages</h2>
           <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                {ICONS.SEARCH}
              </span>
              <input 
                type="text" 
                placeholder="Search contacts..."
                className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
           </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scroll px-3 pb-6">
           {filteredConversations.length > 0 ? (
             <div className="space-y-1">
               {filteredConversations.map(contact => (
                  <button 
                    key={contact.id}
                    onClick={() => {
                      setActiveReceiver(contact);
                      navigate(`/chat/${contact.id}`);
                    }}
                    className={`w-full flex items-center gap-4 p-4 rounded-2xl transition-all group ${
                      activeReceiver?.id === contact.id 
                      ? 'bg-white shadow-lg shadow-indigo-50 border-l-4 border-indigo-600' 
                      : 'hover:bg-white/60'
                    }`}
                  >
                    <div className="relative flex-shrink-0">
                      <img src={contact.avatar} className="w-14 h-14 rounded-2xl object-cover border-2 border-white shadow-sm" alt={contact.name} />
                      <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></span>
                    </div>
                    <div className="text-left flex-1 min-w-0">
                       <div className="flex justify-between items-center mb-0.5">
                          <div className="font-bold text-slate-900 truncate group-hover:text-indigo-600">{contact.name}</div>
                          <span className="text-[10px] font-bold text-slate-400">12:45</span>
                       </div>
                       <div className="text-xs text-slate-500 truncate font-medium">
                          {contact.role === 'client' ? 'Client' : 'Freelancer'}
                       </div>
                    </div>
                  </button>
               ))}
             </div>
           ) : (
             <div className="flex flex-col items-center justify-center h-64 text-center p-6">
                <div className="text-4xl text-slate-200 mb-2">
                   <i className="fa-solid fa-address-book"></i>
                </div>
                <p className="text-sm text-slate-400 font-medium">No active conversations found.</p>
             </div>
           )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-slate-50">
         {activeReceiver ? (
           <>
              {/* Header */}
              <div className="bg-white p-4 lg:px-8 lg:py-5 border-b border-slate-100 flex items-center justify-between shadow-sm z-10">
                 <div className="flex items-center gap-4">
                    <img src={activeReceiver.avatar} className="w-12 h-12 rounded-2xl object-cover" alt={activeReceiver.name} />
                    <div>
                       <div className="font-black text-slate-900 text-lg">{activeReceiver.name}</div>
                       <div className="flex items-center gap-1.5 text-green-500 text-xs font-bold uppercase tracking-wider">
                          <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                          Online
                       </div>
                    </div>
                 </div>
                 <div className="flex gap-2">
                    <button className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-50 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 transition-all">
                       <i className="fa-solid fa-phone"></i>
                    </button>
                    <button className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-50 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 transition-all">
                       <i className="fa-solid fa-video"></i>
                    </button>
                    <button className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-50 text-slate-500 hover:bg-slate-200 transition-all">
                       <i className="fa-solid fa-ellipsis-vertical"></i>
                    </button>
                 </div>
              </div>

              {/* Message List */}
              <div className="flex-1 overflow-y-auto custom-scroll p-6 lg:p-10 space-y-6">
                 {messages.length === 0 && (
                   <div className="flex flex-col items-center justify-center py-20 text-center opacity-40">
                      <div className="text-6xl mb-4">{ICONS.CHAT}</div>
                      <p className="font-bold">This is the beginning of your chat with {activeReceiver.name}</p>
                      <p className="text-sm mt-1">Send a message to start the collaboration.</p>
                   </div>
                 )}
                 {messages.map((m, idx) => {
                    const isMine = m.senderId === user.id;
                    return (
                      <div key={m.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
                         <div className={`max-w-[80%] lg:max-w-[60%] px-6 py-4 rounded-3xl shadow-sm text-sm leading-relaxed ${
                           isMine 
                           ? 'bg-indigo-600 text-white rounded-br-none font-medium' 
                           : 'bg-white text-slate-700 rounded-bl-none border border-slate-200'
                         }`}>
                           {m.text}
                           <div className={`text-[10px] mt-2 font-bold uppercase tracking-widest flex items-center gap-2 ${isMine ? 'text-indigo-200' : 'text-slate-400'}`}>
                              {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              {isMine && <i className="fa-solid fa-check-double text-[8px]"></i>}
                           </div>
                         </div>
                      </div>
                    );
                 })}
                 <div ref={scrollRef} />
              </div>

              {/* Input Area */}
              <form onSubmit={handleSend} className="p-6 bg-white border-t border-slate-100">
                 <div className="flex items-center gap-4 bg-slate-50 p-2 rounded-[2rem] border border-slate-200 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:bg-white transition-all">
                    <button type="button" className="w-12 h-12 flex items-center justify-center text-slate-400 hover:text-indigo-600 text-xl transition-all">
                       <i className="fa-solid fa-circle-plus"></i>
                    </button>
                    <input 
                      type="text" 
                      placeholder="Type a message..."
                      className="flex-1 bg-transparent border-none outline-none text-slate-700 font-medium px-2"
                      value={inputText}
                      onChange={e => setInputText(e.target.value)}
                    />
                    <button 
                      type="submit" 
                      disabled={!inputText.trim()}
                      className="w-12 h-12 bg-indigo-600 text-white rounded-full flex items-center justify-center text-lg shadow-lg shadow-indigo-100 hover:bg-indigo-700 hover:scale-105 active:scale-95 transition-all disabled:bg-slate-300 disabled:shadow-none"
                    >
                       <i className="fa-solid fa-paper-plane"></i>
                    </button>
                 </div>
              </form>
           </>
         ) : (
           <div className="flex-1 flex flex-col items-center justify-center text-slate-300 p-10 text-center">
              <div className="w-32 h-32 bg-slate-100 rounded-full flex items-center justify-center text-6xl mb-6">
                 {ICONS.CHAT}
              </div>
              <h3 className="text-2xl font-black text-slate-900 mb-2">Select a Conversation</h3>
              <p className="max-w-xs text-slate-500 font-medium">Pick a contact from the sidebar or start a new chat from a job bid to begin collaborating.</p>
           </div>
         )}
      </div>
    </div>
  );
};

export default ChatPage;
