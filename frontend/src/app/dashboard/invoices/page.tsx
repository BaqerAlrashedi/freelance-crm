'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '@/lib/axios';
import { Invoice, Client } from '@/types';
import { Plus, Trash2, Calendar, CheckCircle, Clock, AlertCircle, FileText, Download } from 'lucide-react';

const statusConfig: Record<string, { color: string; bg: string; border: string; icon: React.ReactNode }> = {
  UNPAID: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.3)', icon: <Clock size={12} /> },
  PAID: { color: '#10b981', bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.3)', icon: <CheckCircle size={12} /> },
  OVERDUE: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.3)', icon: <AlertCircle size={12} /> },
};

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ amount: '', status: 'UNPAID', dueDate: '', clientId: '' });

  const fetchData = async () => {
    const [inv, cli] = await Promise.all([api.get('/invoices'), api.get('/clients')]);
    setInvoices(inv.data);
    setClients(cli.data);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/invoices', form);
    setForm({ amount: '', status: 'UNPAID', dueDate: '', clientId: '' });
    setShowForm(false);
    fetchData();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this invoice?')) return;
    await api.delete(`/invoices/${id}`);
    fetchData();
  };
  const handleDownloadPDF = async (invoiceId: string) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`http://localhost:5000/api/pdf/${invoiceId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${invoiceId.slice(0,8)}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      alert('Error downloading PDF');
    }
  };
  const totalPaid = invoices.filter(i => i.status === 'PAID').reduce((s, i) => s + i.amount, 0);
  const totalUnpaid = invoices.filter(i => i.status === 'UNPAID').reduce((s, i) => s + i.amount, 0);
  const totalOverdue = invoices.filter(i => i.status === 'OVERDUE').reduce((s, i) => s + i.amount, 0);

  const inputStyle = {
    width: '100%', background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '10px', padding: '10px 14px',
    color: 'white', fontSize: '14px', outline: 'none',
  };

  if (loading) return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '2rem' }}>
        {[1,2,3].map(i => (
          <div key={i} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '1.5rem' }} className="animate-pulse">
            <div style={{ height: '12px', background: 'rgba(255,255,255,0.1)', borderRadius: '6px', width: '40%', marginBottom: '12px' }} />
            <div style={{ height: '24px', background: 'rgba(255,255,255,0.1)', borderRadius: '6px', width: '60%' }} />
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}
      >
        <div>
          <h2 style={{ color: 'white', fontSize: '24px', fontWeight: 700, margin: 0 }}>Invoices</h2>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px', margin: '4px 0 0' }}>
            {invoices.length} invoice{invoices.length !== 1 ? 's' : ''} total
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowForm(!showForm)}
          style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            border: 'none', borderRadius: '10px', padding: '10px 18px',
            color: 'white', fontSize: '14px', fontWeight: 500, cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(99,102,241,0.3)',
          }}
        >
          <Plus size={16} /> Add Invoice
        </motion.button>
      </motion.div>

      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '16px', marginBottom: '1.5rem' }}>
        {[
          { label: 'Paid', value: totalPaid, color: '#10b981', bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.3)' },
          { label: 'Unpaid', value: totalUnpaid, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.3)' },
          { label: 'Overdue', value: totalOverdue, color: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.3)' },
        ].map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            style={{ background: item.bg, border: `1px solid ${item.border}`, borderRadius: '16px', padding: '1.25rem' }}
          >
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', margin: '0 0 6px' }}>{item.label}</p>
            <p style={{ color: item.color, fontSize: '1.75rem', fontWeight: 700, margin: 0 }}>${item.value.toLocaleString()}</p>
          </motion.div>
        ))}
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: -10, height: 0 }}
            animate={{ opacity: 1, y: 0, height: 'auto' }}
            exit={{ opacity: 0, y: -10, height: 0 }}
            style={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(99,102,241,0.3)',
              borderRadius: '16px', padding: '1.5rem', marginBottom: '1.5rem', overflow: 'hidden',
            }}
          >
            <h3 style={{ color: 'white', fontWeight: 600, marginBottom: '1rem', fontSize: '16px' }}>New Invoice</h3>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <input placeholder="Amount ($) *" type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} style={inputStyle} required />
                <select value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })} style={{ ...inputStyle, colorScheme: 'dark' }} required>
                  <option value="">Select Client *</option>
                  {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} style={{ ...inputStyle, colorScheme: 'dark' }}>
                  <option value="UNPAID">Unpaid</option>
                  <option value="PAID">Paid</option>
                  <option value="OVERDUE">Overdue</option>
                </select>
                <input placeholder="Due Date" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} style={{ ...inputStyle, colorScheme: 'dark' }} />
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit"
                  style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none', borderRadius: '10px', padding: '10px 20px', color: 'white', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>
                  Save Invoice
                </motion.button>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="button" onClick={() => setShowForm(false)}
                  style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '10px 20px', color: 'rgba(255,255,255,0.7)', fontSize: '14px', cursor: 'pointer' }}>
                  Cancel
                </motion.button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {invoices.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center', padding: '5rem 0' }}>
          <FileText size={48} style={{ color: 'rgba(255,255,255,0.1)', margin: '0 auto 1rem' }} />
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '16px', margin: 0 }}>No invoices yet</p>
          <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: '14px', margin: '4px 0 0' }}>Add your first invoice to get started</p>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: '16px', overflow: 'hidden',
          }}
        >
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                {['Client', 'Amount', 'Status', 'Due Date', ''].map((h) => (
                  <th key={h} style={{ textAlign: 'left', color: 'rgba(255,255,255,0.4)', fontSize: '12px', fontWeight: 600, padding: '14px 20px', letterSpacing: '0.05em' }}>
                    {h.toUpperCase()}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {invoices.map((invoice, i) => {
                  const s = statusConfig[invoice.status];
                  return (
                    <motion.tr
                      key={invoice.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ delay: i * 0.05 }}
                      style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}
                    >
                      <td style={{ padding: '14px 20px', color: 'white', fontSize: '14px' }}>{invoice.client?.name}</td>
                      <td style={{ padding: '14px 20px', color: 'white', fontSize: '14px', fontWeight: 600 }}>${invoice.amount.toLocaleString()}</td>
                      <td style={{ padding: '14px 20px' }}>
                        <span style={{
                          display: 'inline-flex', alignItems: 'center', gap: '5px',
                          fontSize: '12px', fontWeight: 600, padding: '4px 10px',
                          borderRadius: '20px', background: s.bg,
                          border: `1px solid ${s.border}`, color: s.color,
                        }}>
                          {s.icon} {invoice.status}
                        </span>
                      </td>
                      <td style={{ padding: '14px 20px', color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>
                        {invoice.dueDate ? (
                          <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Calendar size={12} />
                            {new Date(invoice.dueDate).toLocaleDateString()}
                          </span>
                        ) : '—'}
                      </td>
                      <td style={{ padding: '14px 20px' }}>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            onClick={() => handleDownloadPDF(invoice.id)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(99,102,241,0.6)', padding: '4px' }}
                          >
                            <Download size={15} />
                          </motion.button>
                          <motion.button whileHover={{ scale: 1.1 }} onClick={() => handleDelete(invoice.id)}
                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.2)', padding: '4px' }}>
                            <Trash2 size={15} />
                          </motion.button>
                        </div>
                      </td>
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
            </tbody>
          </table>
        </motion.div>
      )}
    </div>
  );
}