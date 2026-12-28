import { create } from "zustand";
import type { ChatMessage, SourceReference } from "../types/chat";

interface ChatStore {
  messages: ChatMessage[];
  isGenerating: boolean;
  activeCitation: SourceReference | null;
  isSourceInspectorOpen: boolean;
  queuedPrompt: string | null;
  addMessage: (message: ChatMessage) => void;
  updateMessage: (id: string, update: Partial<ChatMessage>) => void;
  appendToLastMessage: (delta: string) => void;
  setMessages: (messages: ChatMessage[]) => void;
  setIsGenerating: (isGenerating: boolean) => void;
  openSourceInspector: (citation: SourceReference) => void;
  closeSourceInspector: () => void;
  setQueuedPrompt: (prompt: string | null) => void;
  clearChat: () => void;
}

export const useChatStore = create<ChatStore>((set) => ({
  messages: [],
  isGenerating: false,
  activeCitation: null,
  isSourceInspectorOpen: false,
  queuedPrompt: null,

  addMessage: (message) =>
    set((state) => ({ messages: [...state.messages, message] })),

  updateMessage: (id, update) =>
    set((state) => ({
      messages: state.messages.map((msg) => (msg.id === id ? { ...msg, ...update } : msg)),
    })),

  appendToLastMessage: (delta) =>
    set((state) => {
      if (state.messages.length === 0) return state;
      const lastIndex = state.messages.length - 1;
      const lastMsg = state.messages[lastIndex];
      const updated = {
        ...lastMsg,
        content: lastMsg.content + delta,
      };
      const newMessages = [...state.messages];
      newMessages[lastIndex] = updated;
      return { messages: newMessages };
    }),

  setMessages: (messages) => set({ messages }),
  setIsGenerating: (isGenerating) => set({ isGenerating }),

  openSourceInspector: (citation) =>
    set({ activeCitation: citation, isSourceInspectorOpen: true }),

  closeSourceInspector: () =>
    set({ isSourceInspectorOpen: false }),

  setQueuedPrompt: (prompt) => set({ queuedPrompt: prompt }),

  clearChat: () =>
    set({
      messages: [],
      activeCitation: null,
      isSourceInspectorOpen: false,
      isGenerating: false,
    }),
}));
