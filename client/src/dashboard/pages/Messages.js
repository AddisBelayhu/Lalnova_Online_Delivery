import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { Mail, Phone, Trash2, MailOpen, ChevronDown, Search } from 'lucide-react';
import { contactAPI } from '../../services/api';
import toast from 'react-hot-toast';
import clsx from 'clsx';

function MessageCard({ msg, onRead, onDelete }) {
  const [expanded, setExpanded] = useState(false);

  const handleExpand = () => {
    setExpanded(e => !e);
    if (!msg.isRead) onRead(msg.id);
  };

  return (
    <div className={clsx(
      'bg-white rounded-2xl border shadow-sm overflow-hidden transition-all',
      msg.isRead ? 'border-gray-100' : 'border-orange-200'
    )}>
      <div
        className="flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-gray-50"
        onClick={handleExpand}
      >
        <div className={clsx(
          'w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0',
          msg.isRead ? 'bg-gray-100' : 'bg-orange-100'
        )}>
          {msg.isRead
            ? <MailOpen className="h-4 w-4 text-gray-400" />
            : <Mail className="h-4 w-4 text-orange-500" />}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className={clsx('text-sm font-semibold', msg.isRead ? 'text-gray-700' : 'text-gray-900')}>
              {msg.name}
            </span>
            {!msg.isRead && (
              <span className="text-xs bg-orange-500 text-white px-2 py-0.5 rounded-full">New</span>
            )}
          </div>
          <p className="text-xs text-gray-500 truncate">{msg.subject}</p>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <span className="text-xs text-gray-400">
            {new Date(msg.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
          </span>
          <ChevronDown className={clsx('h-4 w-4 text-gray-400 transition-transform', expanded && 'rotate-180')} />
        </div>
      </div>

      {expanded && (
        <div className="border-t border-gray-100 px-5 py-4 space-y-3">
          <div className="flex flex-wrap gap-4 text-xs text-gray-500">
            <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{msg.email}</span>
            {msg.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{msg.phone}</span>}
          </div>
          <div>
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Message</p>
            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{msg.message}</p>
          </div>
          <div className="flex justify-end pt-1">
            <button
              onClick={() => onDelete(msg.id)}
              className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-700 px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Messages() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all'); // all | unread | read

  const { data, isLoading } = useQuery(
    ['contactMessages'],
    () => contactAPI.getAll(),
    { refetchInterval: 30000 }
  );

  const markRead = useMutation(
    (id) => contactAPI.markRead(id),
    { onSuccess: () => qc.invalidateQueries(['contactMessages']) }
  );

  const deleteMsg = useMutation(
    (id) => contactAPI.delete(id),
    {
      onSuccess: () => {
        toast.success('Message deleted');
        qc.invalidateQueries(['contactMessages']);
      }
    }
  );

  const messages = data?.data?.data || [];
  const unreadCount = messages.filter(m => !m.isRead).length;

  const filtered = messages.filter(m => {
    if (filter === 'unread' && m.isRead) return false;
    if (filter === 'read' && !m.isRead) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.subject.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, email or subject..."
            className="w-full pl-9 pr-4 py-2.5 text-sm border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-orange-400"
          />
        </div>
        <div className="flex gap-2">
          {[['all', 'All'], ['unread', `Unread (${unreadCount})`], ['read', 'Read']].map(([val, label]) => (
            <button
              key={val}
              onClick={() => setFilter(val)}
              className={clsx(
                'text-xs px-3 py-2 rounded-xl border font-medium transition-all',
                filter === val
                  ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white border-transparent'
                  : 'border-gray-200 text-gray-600 hover:border-orange-300'
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl h-16 animate-pulse border border-gray-100" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <Mail className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p className="text-sm">No messages found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(msg => (
            <MessageCard
              key={msg.id}
              msg={msg}
              onRead={(id) => markRead.mutate(id)}
              onDelete={(id) => deleteMsg.mutate(id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
