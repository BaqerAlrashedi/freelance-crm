'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '@/lib/axios';
import { Project, Client } from '@/types';
import { Plus, Trash2, Calendar, DollarSign, FolderKanban } from 'lucide-react';

const statusConfig: Record<string, { color: string; bg: string; border: string }> = {
  PENDING: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.3)' },
  IN_PROGRESS: { color: '#6366f1', bg: 'rgba(99,102,241,0.1)', border: 'rgba(99,102,241,0.3)' },
  COMPLETED: { color: '#10b981', bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.3)' },
  CANCELLED: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.3)' },
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', status: 'PENDING', budget: '', deadline: '', clientId: '' });

  const fetchData = async () => {
    const [p, c] = await Promise.all([api.get('/projects'), api.get('/clients')]);
    setProjects(p.data);
    setClients(c.data);
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/projects', form);
    setForm({ title: '', description: '', status: 'PENDING', budget: '', deadline: '', clientId: '' });
    setShowForm(false);
    fetchData();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this project?')) return;
    await api.delete(`/projects/${id}`);
    fetchData();
  };

  const inputStyle = {
    width: '100%', background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '10px', padding: '10px 14px',
    color: 'white', fontSize: '14px', outline: 'none',
  };

  if (loading) return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
      {[1,2,3].map(i => (
        <div key={i} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '16px', padding: '1.5rem' }} className="animate-pulse">
          <div style={{ height: '12px', background: 'rgba(255,255,255,0.1)', borderRadius: '6px', width: '40%', marginBottom: '12px' }} />
          <div style={{ height: '16px', background: 'rgba(255,255,255,0.1)', borderRadius: '6px', width: '70%', marginBottom: '8px' }} />
          <div style={{ height: '12px', background: 'rgba(255,255,255,0.06)', borderRadius: '6px', width: '50%' }} />
        </div>
      ))}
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
          <h2 style={{ color: 'white', fontSize: '24px', fontWeight: 700, margin: 0 }}>Projects</h2>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '14px', margin: '4px 0 0' }}>
            {projects.length} project{projects.length !== 1 ? 's' : ''} total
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
          <Plus size={16} /> Add Project
        </motion.button>
      </motion.div>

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
            <h3 style={{ color: 'white', fontWeight: 600, marginBottom: '1rem', fontSize: '16px' }}>New Project</h3>
            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                <input placeholder="Project Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} style={inputStyle} required />
                <select value={form.clientId} onChange={(e) => setForm({ ...form, clientId: e.target.value })} style={{ ...inputStyle, colorScheme: 'dark' }} required>
                  <option value="">Select Client *</option>
                  {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} style={inputStyle} />
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} style={{ ...inputStyle, colorScheme: 'dark' }}>
                  <option value="PENDING">Pending</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="COMPLETED">Completed</option>
                  <option value="CANCELLED">Cancelled</option>
                </select>
                <input placeholder="Budget ($)" type="number" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} style={inputStyle} />
                <input placeholder="Deadline" type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} style={{ ...inputStyle, colorScheme: 'dark' }} />
              </div>
              <div style={{ display: 'flex', gap: '10px' }}>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit"
                  style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', border: 'none', borderRadius: '10px', padding: '10px 20px', color: 'white', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>
                  Save Project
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

      {projects.length                                                     === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center', padding: '5rem 0' }}>
          <FolderKanban size={48} style={{ color: 'rgba(255,255,255,0.1)', margin: '0 auto 1rem' }} />
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '16px', margin: 0 }}>No projects yet</p>
          <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: '14px', margin: '4px 0 0' }}>Add your first project to get started</p>
        </motion.div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '16px' }}>
          <AnimatePresence>
            {projects.map((project, i)                                     => {
              const s                                                      = statusConfig[project.status];
              return (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: i * 0.05 }}
                  whileHover={{ y: -4, boxShadow: '0 8px 32px rgba(99,102,241,0.15)' }}
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    borderRadius: '16px', padding: '1.25rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                    <span style={{
                      fontSize: '11px', fontWeight: 600, padding: '4px 10px',
                      borderRadius: '20px', background: s.bg,
                      border: `1px solid ${s.border}`, color: s.color,
                    }}>
                      {project.status.replace('_', ' ')}
                    </span>
                    <motion.button whileHover={{ scale: 1.1 }} onClick={() => handleDelete(project.id)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.2)', padding: '4px' }}>
                      <Trash2 size={15} />
                    </motion.button>
                  </div>
                  <h3 style={{ color: 'white', fontWeight: 600, fontSize: '15px', margin: '0 0 6px' }}>{project.title}</h3>
                  {project.description && (
                    <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '13px', margin: '0 0 10px' }}>{project.description}</p>
                  )}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {project.budget && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>
                        <DollarSign size={12} /> ${project.budget.toLocaleString()}
                      </div>
                    )}
                    {project.deadline && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'rgba(255,255,255,0.4)', fontSize: '13px' }}>
                        <Calendar size={12} /> {new Date(project.deadline).toLocaleDateString()}
                      </div>
                    )}
                    {project.client && (
                      <div style={{
                        marginTop: '8px', paddingTop: '8px',
                        borderTop: '1px solid rgba(255,255,255,0.06)',
                        color: 'rgba(255,255,255,0.3)', fontSize: '12px',
                      }}>
                        👤 {project.client.name}
                      </div>
                    )}
                  </div> 
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}