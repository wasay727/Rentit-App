import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  MessageCircle,
  Send,
} from 'lucide-react';
import {
  ChatConversation,
  ChatFilterTab,
  RentalListing,
} from '../types/rental';
import {
  formatChatTimestamp,
  formatMessageTime,
  formatPKR,
  formatShortDate,
} from '../utils/formatters';
import { FallbackPlaceholder, StudioArtwork } from './ItemMedia';

interface ChatsPageProps {
  conversations: ChatConversation[];
  allListings: RentalListing[];
  activeFilter: ChatFilterTab;
  activeChatId: string | null;
  draft: string;
  onFilterChange: (tab: ChatFilterTab) => void;
  onSelectChat: (chatId: string) => void;
  onCloseMobileChat: () => void;
  onDraftChange: (text: string) => void;
  onSendMessage: (chatId: string, text: string) => void;
  onBrowseListings: () => void;
}

function ChatThumbnail({
  conversation,
  size = 'md',
}: {
  conversation: ChatConversation;
  size?: 'sm' | 'md';
}) {
  const [imgError, setImgError] = useState(false);

  const dims = size === 'sm' ? 'h-10 w-10 rounded-lg' : 'h-12 w-12 rounded-xl';

  if (conversation.thumbnailUrl && !imgError) {
    return (
      <img
        src={conversation.thumbnailUrl}
        alt={conversation.itemTitle}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${dims} shrink-0 border border-[#E2E8F0] object-cover dark:border-[#334155]`}
      />
    );
  }

  return (
    <div
      className={`${dims} shrink-0 overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC] dark:border-[#334155] dark:bg-[#0F172A]`}
    >
      {conversation.artworkKey ? (
        <StudioArtwork artworkKey={conversation.artworkKey} />
      ) : (
        <FallbackPlaceholder
          category={conversation.itemCategory}
          title={conversation.itemTitle}
          compact
        />
      )}
    </div>
  );
}

export function ChatsPage({
  conversations,
  allListings: _allListings,
  activeFilter,
  activeChatId,
  draft,
  onFilterChange,
  onSelectChat,
  onCloseMobileChat,
  onDraftChange,
  onSendMessage,
  onBrowseListings,
}: ChatsPageProps) {
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const sortedConversations = useMemo(
    () => [...conversations].sort((a, b) => b.updatedAt - a.updatedAt),
    [conversations]
  );

  const counts = useMemo(
    () => ({
      all: sortedConversations.length,
      renting: sortedConversations.filter((c) => c.role === 'renting').length,
      lending: sortedConversations.filter((c) => c.role === 'lending').length,
    }),
    [sortedConversations]
  );

  const filteredConversations = useMemo(() => {
    if (activeFilter === 'renting') {
      return sortedConversations.filter((c) => c.role === 'renting');
    }
    if (activeFilter === 'lending') {
      return sortedConversations.filter((c) => c.role === 'lending');
    }
    return sortedConversations;
  }, [sortedConversations, activeFilter]);

  const activeConversation = useMemo(
    () => conversations.find((c) => c.id === activeChatId) ?? null,
    [conversations, activeChatId]
  );

  // Smooth auto-scroll to newest message whenever conversation or message count changes
  useEffect(() => {
    if (!activeConversation) return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [activeConversation?.id, activeConversation?.messages.length]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!activeConversation) return;
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSendMessage(activeConversation.id, trimmed);
    onDraftChange('');
    inputRef.current?.focus();
  };

  const filterTabs: { id: ChatFilterTab; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: counts.all },
    { id: 'renting', label: 'Renting', count: counts.renting },
    { id: 'lending', label: 'Lending', count: counts.lending },
  ];

  const renderThreadView = (conv: ChatConversation, isMobileFullScreen: boolean) => {
    return (
      <div
        className={`flex min-h-0 flex-1 flex-col bg-white dark:bg-[#1E293B] ${
          isMobileFullScreen ? 'fixed inset-0 z-40' : 'h-full'
        }`}
      >
        {/* Chat Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E2E8F0] bg-white px-3 py-3 dark:border-[#334155] dark:bg-[#1E293B] sm:px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={onCloseMobileChat}
              aria-label="Back to conversations"
              title="Back"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[#0F172A] transition-colors hover:bg-[#F8FAFC] dark:text-[#F8FAFC] dark:hover:bg-slate-700 md:hidden"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <p className="truncate text-sm font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  {conv.otherName}
                </p>
                <span
                  className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    conv.role === 'lending'
                      ? 'bg-blue-50 text-[#2563EB] dark:bg-blue-950/70 dark:text-blue-300'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-[#CBD5E1]'
                  }`}
                >
                  {conv.role === 'lending' ? 'Renter' : 'Owner'}
                </span>
              </div>
              <p className="truncate text-xs text-[#64748B] dark:text-[#CBD5E1]">
                {conv.itemTitle}
              </p>
            </div>
          </div>
        </div>

        {/* Sticky Mini Item Header */}
        <div className="shrink-0 border-b border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2.5 dark:border-[#334155] dark:bg-[#0F172A] sm:px-4">
          <div className="flex items-center gap-3">
            <ChatThumbnail conversation={conv} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                {conv.itemTitle}
              </p>
              <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-[#64748B] tabular-nums dark:text-[#CBD5E1]">
                <span className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  {formatPKR(conv.dailyRate)}/day
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <CalendarDays className="h-3 w-3 text-[#2563EB] dark:text-blue-400" />
                  {formatShortDate(conv.startDate)} – {formatShortDate(conv.endDate)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#0F172A] dark:text-[#F8FAFC]">
                  Est. {formatPKR(conv.rentTotal)}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Messages Scroll Area */}
        <div className="flex-1 space-y-3 overflow-y-auto px-3 py-4 sm:px-4">
          {conv.messages.map((msg) => {
            const isMine = msg.sender === 'me';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed sm:max-w-[75%] ${
                    isMine
                      ? 'rounded-br-md bg-[#2563EB] text-white'
                      : 'rounded-bl-md bg-[#F1F5F9] text-[#0F172A] dark:bg-[#0F172A] dark:text-[#F8FAFC]'
                  }`}
                >
                  {msg.text}
                </div>
                <span className="mt-1 px-1 text-[10px] text-[#64748B] tabular-nums dark:text-slate-400">
                  {formatMessageTime(msg.timestamp)}
                </span>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input Bar */}
        <form
          onSubmit={handleSubmit}
          className="flex shrink-0 items-center gap-2 border-t border-[#E2E8F0] bg-white px-3 py-2.5 dark:border-[#334155] dark:bg-[#1E293B] sm:px-4"
        >
          <input
            ref={inputRef}
            type="text"
            value={draft}
            onChange={(e) => onDraftChange(e.target.value)}
            placeholder="Write a message..."
            aria-label="Message input"
            className="h-10 min-w-0 flex-1 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-4 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#2563EB] focus:bg-white focus:outline-none dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:placeholder:text-slate-400 dark:focus:bg-[#0F172A]"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            aria-label="Send message"
            title="Send"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    );
  };

  return (
    <section
      aria-label="Chats Inbox"
      className="mx-auto w-full max-w-4xl px-0 pb-24 pt-4 sm:px-6 md:pb-10"
    >
      {/* Page Title */}
      <div className="px-4 sm:px-0">
        <h1 className="text-2xl font-extrabold tracking-tight text-[#0F172A] dark:text-[#F8FAFC]">
          Chats
        </h1>
      </div>

      {/* Desktop 2-column split / Mobile single-pane container */}
      <div className="mt-3 md:grid md:h-[calc(100vh-165px)] md:min-h-[540px] md:max-h-[760px] md:grid-cols-[320px_1fr] md:overflow-hidden md:rounded-2xl md:border md:border-[#E2E8F0] md:bg-white md:shadow-[0_1px_3px_rgba(15,23,42,0.04)] dark:md:border-[#334155] dark:md:bg-[#1E293B] lg:grid-cols-[350px_1fr]">
        {/* Left Column: Filter Tabs + Conversation List */}
        <div
          className={`flex min-h-0 flex-col bg-white dark:bg-[#1E293B] md:border-r md:border-[#E2E8F0] dark:md:border-[#334155] ${
            activeConversation ? 'hidden md:flex' : 'flex'
          }`}
        >
          {/* Filter Tabs */}
          <div className="relative w-full max-w-full shrink-0 border-b border-slate-200 dark:border-[#334155]">
            <div
              role="tablist"
              aria-label="Chat filter tabs"
              className="mobile-no-scrollbar touch-scroll flex flex-nowrap items-center gap-6 overflow-x-auto px-4"
            >
              {filterTabs.map((tab) => {
                const isActive = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => onFilterChange(tab.id)}
                    className={`shrink-0 whitespace-nowrap border-b-2 pb-3 pt-2 text-sm font-semibold transition-colors ${
                      isActive
                        ? 'border-[#2563EB] text-[#2563EB] dark:border-blue-500 dark:text-blue-400'
                        : 'border-transparent text-slate-600 hover:text-[#0F172A] dark:text-[#CBD5E1] dark:hover:text-white'
                    }`}
                  >
                    {tab.label}{' '}
                    <span
                      className={`text-xs tabular-nums ${
                        isActive ? 'text-[#2563EB] dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      ({tab.count})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Conversation Rows */}
          <div className="flex-1 overflow-y-auto">
            {filteredConversations.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#2563EB] dark:border-[#334155] dark:bg-[#0F172A] dark:text-blue-400">
                  <MessageCircle className="h-6 w-6" strokeWidth={1.9} />
                </div>
                <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                  No messages here yet
                </h2>
                <p className="mt-1 max-w-xs text-sm text-[#64748B] dark:text-[#CBD5E1]">
                  Start a conversation from any listing to check availability and confirm pickup.
                </p>
                <button
                  type="button"
                  onClick={onBrowseListings}
                  className="mt-4 inline-flex h-10 items-center rounded-full bg-[#2563EB] px-5 text-sm font-semibold text-white shadow-sm shadow-blue-600/15 transition-colors hover:bg-[#1D4ED8]"
                >
                  Browse Listings
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-[#334155]">
                {filteredConversations.map((conv) => {
                  const lastMsg = conv.messages[conv.messages.length - 1];
                  const isSelected = conv.id === activeChatId;
                  const isUnread = conv.unreadCount > 0;

                  return (
                    <li key={conv.id}>
                      <button
                        type="button"
                        onClick={() => onSelectChat(conv.id)}
                        className={`flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors ${
                          isSelected
                            ? 'bg-blue-50/70 dark:bg-blue-950/40'
                            : 'bg-white hover:bg-[#F8FAFC] dark:bg-[#1E293B] dark:hover:bg-slate-800/70'
                        }`}
                      >
                        <ChatThumbnail conversation={conv} />

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex min-w-0 items-center gap-1.5">
                              <span
                                className={`truncate text-sm ${
                                  isUnread
                                    ? 'font-bold text-[#0F172A] dark:text-[#F8FAFC]'
                                    : 'font-semibold text-[#0F172A] dark:text-[#F8FAFC]'
                                }`}
                              >
                                {conv.otherName}
                              </span>
                              <span
                                className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                                  conv.role === 'lending'
                                    ? 'bg-blue-50 text-[#2563EB] dark:bg-blue-950/70 dark:text-blue-300'
                                    : 'bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-[#CBD5E1]'
                                }`}
                              >
                                {conv.role === 'lending' ? 'Renter' : 'Owner'}
                              </span>
                            </div>

                            <span className="shrink-0 text-[11px] text-[#64748B] tabular-nums dark:text-slate-400">
                              {formatChatTimestamp(lastMsg?.timestamp ?? conv.updatedAt)}
                            </span>
                          </div>

                          <p className="mt-0.5 truncate text-xs font-medium text-[#0F172A] dark:text-[#F8FAFC]">
                            {conv.itemTitle}
                          </p>

                          <div className="mt-0.5 flex items-center justify-between gap-2">
                            <p
                              className={`truncate text-xs ${
                                isUnread
                                  ? 'font-semibold text-[#0F172A] dark:text-[#F8FAFC]'
                                  : 'text-[#64748B] dark:text-[#CBD5E1]'
                              }`}
                            >
                              {lastMsg?.sender === 'me' ? 'You: ' : ''}
                              {lastMsg?.text ?? 'No messages yet'}
                            </p>

                            {isUnread && (
                              <span
                                aria-label={`${conv.unreadCount} unread messages`}
                                className="flex h-5 min-w-[20px] shrink-0 items-center justify-center rounded-full bg-[#2563EB] px-1.5 text-[10px] font-bold text-white tabular-nums"
                              >
                                {conv.unreadCount}
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Right Column: Desktop Active Chat Thread */}
        <div className="hidden min-h-0 flex-col bg-white dark:bg-[#1E293B] md:flex">
          {activeConversation ? (
            renderThreadView(activeConversation, false)
          ) : (
            <div className="flex h-full flex-col items-center justify-center px-6 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] text-[#2563EB] dark:border-[#334155] dark:bg-[#0F172A] dark:text-blue-400">
                <MessageCircle className="h-7 w-7" strokeWidth={1.75} />
              </div>
              <h2 className="text-base font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                Select a conversation
              </h2>
              <p className="mt-1 max-w-xs text-sm text-[#64748B] dark:text-[#CBD5E1]">
                Choose a chat from the left to reply and coordinate pickup details.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Full-Screen Thread View (BottomNav is hidden by App when active) */}
      {activeConversation && (
        <div className="md:hidden">
          {renderThreadView(activeConversation, true)}
        </div>
      )}
    </section>
  );
}
