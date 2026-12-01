import React, { useEffect, useState } from 'react';
import { Loader2, Plus, Save, Trash2 } from 'lucide-react';
import { secretMessageSchema } from '../lib/validations';
import {
  deleteSecretMessage,
  fetchAllSecretMessagesAdmin,
  upsertSecretMessage,
} from '../services/adminService';
import type { SecretMessage } from '../types';

export const MessageManager: React.FC = () => {
  const [messages, setMessages] = useState<SecretMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTitle, setNewTitle] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [status, setStatus] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const data = await fetchAllSecretMessagesAdmin();
      setMessages(data);
    } catch {
      setStatus('Could not load messages from Supabase.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = secretMessageSchema.safeParse({
      title: newTitle || 'Secret Note',
      message: newMessage,
      display_order: messages.length + 1,
      is_active: true,
    });
    if (!parsed.success) {
      setStatus(parsed.error.issues[0]?.message ?? 'Invalid message');
      return;
    }
    try {
      await upsertSecretMessage(parsed.data);
      setNewTitle('');
      setNewMessage('');
      setStatus('Secret message added.');
      await load();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Failed to save');
    }
  };

  const handleUpdate = async (msg: SecretMessage) => {
    try {
      await upsertSecretMessage(msg);
      setStatus('Saved changes.');
      await load();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Update failed');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteSecretMessage(id);
      setStatus('Deleted message.');
      await load();
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  return (
    <div className="space-y-6">
      {status && (
        <p className="text-sm text-[#80CFFF] bg-[#101333] border border-[#80CFFF]/30 rounded-xl px-4 py-2.5">
          {status}
        </p>
      )}

      {/* Add Message Form */}
      <form onSubmit={handleAdd} className="cosmic-card rounded-2xl p-5 space-y-4">
        <h3 className="font-display text-lg text-[#F4F2FF]">Add Secret Envelope Message</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            placeholder="Title (optional)"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="px-4 py-2.5 rounded-xl bg-[#080E2A] border border-[#8061D9]/35 text-sm text-[#F4F2FF]"
          />
          <input
            type="text"
            placeholder="Secret message for Mozhi..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            className="sm:col-span-2 px-4 py-2.5 rounded-xl bg-[#080E2A] border border-[#8061D9]/35 text-sm text-[#F4F2FF]"
          />
        </div>
        <button
          type="submit"
          className="cosmic-button inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-semibold text-[#F4F2FF] cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#80CFFF]" />
          <span>Add Message</span>
        </button>
      </form>

      {/* Existing Messages */}
      {loading ? (
        <div className="flex justify-center py-8">
          <Loader2 className="w-6 h-6 text-[#80CFFF] animate-spin" />
        </div>
      ) : (
        <div className="space-y-4">
          {messages.map((msg) => (
            <div key={msg.id} className="cosmic-card rounded-2xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <input
                  type="text"
                  value={msg.title ?? ''}
                  onChange={(e) =>
                    setMessages((prev) =>
                      prev.map((m) => (m.id === msg.id ? { ...m, title: e.target.value } : m))
                    )
                  }
                  className="px-3 py-1.5 rounded-lg bg-[#080E2A] border border-[#8061D9]/30 text-sm text-[#B9A0FF]"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleUpdate(msg)}
                    className="px-3.5 py-1.5 rounded-full bg-[#151839] border border-[#80CFFF]/30 text-xs text-[#80CFFF] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(msg.id)}
                    aria-label="Delete message"
                    className="p-2 rounded-full bg-[#151839] border border-[#B9A0FF]/25 text-[#B9B5D0] hover:text-[#80CFFF] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <textarea
                rows={2}
                value={msg.message}
                onChange={(e) =>
                  setMessages((prev) =>
                    prev.map((m) => (m.id === msg.id ? { ...m, message: e.target.value } : m))
                  )
                }
                className="w-full px-3.5 py-2 rounded-xl bg-[#080E2A] border border-[#8061D9]/30 text-sm text-[#F4F2FF]"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
