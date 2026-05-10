// 'use client';

// import { useState } from 'react';
// import { useRouter } from 'next/navigation';
// import Link from 'next/link';
// import { motion } from 'framer-motion';
// import api from '@/lib/axios';
// import { useAuthStore } from '@/store/auth.store';

// export default function LoginPage() {
//   const router = useRouter();
//   const { setAuth } = useAuthStore();
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [showPassword, setShowPassword] = useState(false);
//   const [error, setError] = useState('');
//   const [loading, setLoading] = useState(false);

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setLoading(true);
//     setError('');
//     try {
//       const res = await api.post('/auth/login', { email, password });
//       setAuth(res.data.user, res.data.token);
//       router.push('/dashboard');
//     } catch {
//       setError('Invalid email or password');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const socialProviders = [
//     {
//       name: 'Google',
//       url: 'https://accounts.google.com',
//       icon: (
//         <svg width="18" height="18" viewBox="0 0 24 24">
//           <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
//           <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
//           <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
//           <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
//         </svg>
//       ),
//     },
//     {
//       name: 'GitHub',
//       url: 'https://github.com/login',
//       icon: (
//         <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
//           <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z"/>
//         </svg>
//       ),
//     },
//     {
//       name: 'Facebook',
//       url: 'https://www.facebook.com/login',
//       icon: (
//         <svg width="18" height="18" viewBox="0 0 24 24" fill="#1877F2">
//           <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
//         </svg>
//       ),
//     },
//     {
//       name: 'LinkedIn',
//       url: 'https://www.linkedin.com/login',
//       icon: (
//         <svg width="18" height="18" viewBox="0 0 24 24" fill="#0A66C2">
//           <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
//         </svg>
//       ),
//     },
//   ];

//   return (
//     <div
//       className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
//       style={{ background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)' }}
//     >
//       {/* Animated circles */}
//       {[...Array(5)].map((_, i) => (
//         <motion.div
//           key={i}
//           animate={{
//             scale: [1, 1.4, 1],
//             opacity: [0.15, 0.3, 0.15],
//             x: [0, i % 2 === 0 ? 30 : -30, 0],
//             y: [0, i % 2 === 0 ? -30 : 30, 0],
//           }}
//           transition={{ duration: 5 + i * 1.5, repeat: Infinity, ease: 'easeInOut' }}
//           className="absolute rounded-full pointer-events-none"
//           style={{
//             width: `${120 + i * 80}px`,
//             height: `${120 + i * 80}px`,
//             background: i % 2 === 0
//               ? 'radial-gradient(circle, rgba(99,102,241,0.3), transparent)'
//               : 'radial-gradient(circle, rgba(139,92,246,0.3), transparent)',
//             left: `${5 + i * 18}%`,
//             top: `${5 + i * 15}%`,
//           }}
//         />
//       ))}

//       <motion.div
//         initial={{ opacity: 0, y: 30 }}
//         animate={{ opacity: 1, y: 0 }}
//         transition={{ duration: 0.6 }}
//         className="w-full max-w-md relative z-10"
//       >
//         {/* Logo */}
//         <div className="text-center mb-8">
//           <motion.div
//             animate={{ scale: [1, 1.05, 1] }}
//             transition={{ duration: 3, repeat: Infinity }}
//             className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4"
//             style={{
//               background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
//               boxShadow: '0 8px 32px rgba(99,102,241,0.4)',
//             }}
//           >
//             <svg width="24" height="24" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
//               <rect x="2" y="7" width="20" height="14" rx="2"/>
//               <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
//             </svg>
//           </motion.div>
//           <h1 className="text-3xl font-bold text-white">FreelanceCRM</h1>
//           <p className="mt-2 text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>
//             Manage your freelance business
//           </p>
//         </div>

//         {/* Card */}
//         <div style={{
//           background: 'rgba(255,255,255,0.07)',
//           backdropFilter: 'blur(20px)',
//           border: '1px solid rgba(255,255,255,0.12)',
//           borderRadius: '20px',
//           padding: '2rem',
//         }}>
//           {/* Tabs */}
//           <div style={{
//             display: 'flex', background: 'rgba(0,0,0,0.2)',
//             borderRadius: '10px', padding: '4px', marginBottom: '1.5rem',
//           }}>
//             <div style={{
//               flex: 1, padding: '8px', background: 'rgba(255,255,255,0.1)',
//               borderRadius: '8px', color: 'white', fontSize: '14px',
//               textAlign: 'center', fontWeight: 500,
//             }}>Sign In</div>
//             <Link href="/register" style={{
//               flex: 1, padding: '8px', background: 'transparent',
//               borderRadius: '8px', color: 'rgba(255,255,255,0.4)',
//               fontSize: '14px', textAlign: 'center', textDecoration: 'none',
//             }}>Sign Up</Link>
//           </div>

//           {error && (
//             <motion.div
//               initial={{ opacity: 0, x: -10 }}
//               animate={{ opacity: 1, x: 0 }}
//               style={{
//                 background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
//                 color: '#f87171', padding: '12px 16px', borderRadius: '10px',
//                 marginBottom: '1rem', fontSize: '14px',
//               }}
//             >⚠️ {error}</motion.div>
//           )}

//           <form onSubmit={handleSubmit}>
//             {/* Email */}
//             <div style={{ marginBottom: '1rem' }}>
//               <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '13px', display: 'block', marginBottom: '6px' }}>
//                 Email address
//               </label>
//               <div style={{
//                 display: 'flex', alignItems: 'center',
//                 background: 'rgba(255,255,255,0.06)',
//                 border: '1px solid rgba(255,255,255,0.1)',
//                 borderRadius: '10px', padding: '0 12px',
//               }}>
//                 <svg width="16" height="16" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2" viewBox="0 0 24 24" style={{ marginRight: '8px', flexShrink: 0 }}>
//                   <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
//                   <polyline points="22,6 12,13 2,6"/>
//                 </svg>
//                 <input
//                   type="email" value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                   placeholder="you@example.com" required
//                   style={{
//                     background: 'transparent', border: 'none', outline: 'none',
//                     color: 'white', fontSize: '14px', padding: '12px 0',
//                     width: '100%', colorScheme: 'dark',
//                   }}
//                 />
//               </div>
//             </div>

//             {/* Password */}
//             <div style={{ marginBottom: '1.5rem' }}>
//               <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
//                 <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '13px' }}>Password</label>
//                 <a href="#" style={{ color: '#818cf8', fontSize: '13px', textDecoration: 'none' }}>
//                   Forgot password?
//                 </a>
//               </div>
//               <div style={{
//                 display: 'flex', alignItems: 'center',
//                 background: 'rgba(255,255,255,0.06)',
//                 border: '1px solid rgba(255,255,255,0.1)',
//                 borderRadius: '10px', padding: '0 12px',
//               }}>
//                 <svg width="16" height="16" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2" viewBox="0 0 24 24" style={{ marginRight: '8px', flexShrink: 0 }}>
//                   <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
//                   <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
//                 </svg>
//                 <input
//                   type={showPassword ? 'text' : 'password'}
//                   value={password}
//                   onChange={(e) => setPassword(e.target.value)}
//                   placeholder="••••••••" required
//                   style={{
//                     background: 'transparent', border: 'none', outline: 'none',
//                     color: 'white', fontSize: '14px', padding: '12px 0',
//                     width: '100%', colorScheme: 'dark',
//                   }}
//                 />
//                 <button
//                   type="button"
//                   onClick={() => setShowPassword(!showPassword)}
//                   style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', flexShrink: 0 }}
//                 >
//                   {showPassword ? (
//                     <svg width="16" height="16" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2" viewBox="0 0 24 24">
//                       <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
//                       <line x1="1" y1="1" x2="23" y2="23"/>
//                     </svg>
//                   ) : (
//                     <svg width="16" height="16" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2" viewBox="0 0 24 24">
//                       <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
//                       <circle cx="12" cy="12" r="3"/>
//                     </svg>
//                   )}
//                 </button>
//               </div>
//             </div>

//             <motion.button
//               whileHover={{ scale: 1.02 }}
//               whileTap={{ scale: 0.97 }}
//               type="submit" disabled={loading}
//               style={{
//                 width: '100%', padding: '13px',
//                 background: loading ? 'rgba(99,102,241,0.5)' : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
//                 border: 'none', borderRadius: '10px', color: 'white',
//                 fontSize: '15px', fontWeight: 500,
//                 cursor: loading ? 'not-allowed' : 'pointer',
//                 boxShadow: '0 4px 24px rgba(99,102,241,0.4)',
//               }}
//             >
//               {loading ? 'Signing in...' : 'Sign In →'}
//             </motion.button>
//           </form>

//           <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '1.5rem 0' }}>
//             <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }}/>
//             <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '13px' }}>or continue with</span>
//             <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }}/>
//           </div>

//           {/* Social buttons */}
//           <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
//             {socialProviders.map((provider) => (
//               <motion.a
//                 key={provider.name}
//                 href={provider.url}
//                 target="_blank"
//                 rel="noopener noreferrer"
//                 whileHover={{ scale: 1.03 }}
//                 whileTap={{ scale: 0.97 }}
//                 style={{
//                   padding: '10px',
//                   background: 'rgba(255,255,255,0.06)',
//                   border: '1px solid rgba(255,255,255,0.1)',
//                   borderRadius: '10px',
//                   color: 'rgba(255,255,255,0.7)',
//                   fontSize: '13px', cursor: 'pointer',
//                   display: 'flex', alignItems: 'center',
//                   justifyContent: 'center', gap: '8px',
//                   textDecoration: 'none',
//                 }}
//               >
//                 {provider.icon}
//                 {provider.name}
//               </motion.a>
//             ))}
//           </div>
//         </div>

//         <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginTop: '1.5rem' }}>
//           {['🔒 Secure', '👥 10k+ users', '⭐ 4.9 rating'].map((item) => (
//             <span key={item} style={{ color: 'rgba(255,255,255,0.25)', fontSize: '12px' }}>{item}</span>
//           ))}
//         </div>
//       </motion.div>
//     </div>
//   );
// }
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import api from '@/lib/axios';
import { useAuthStore } from '@/store/auth.store';

export default function AuthPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (tab === 'login') {
        const res = await api.post('/auth/login', { email, password });
        setAuth(res.data.user, res.data.token);
      } else {
        const res = await api.post('/auth/register', { name, email, password });
        setAuth(res.data.user, res.data.token);
      }
      router.push('/dashboard');
    } catch {
      setError(tab === 'login' ? 'Invalid email or password' : 'Something went wrong. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const switchTab = (newTab: 'login' | 'register') => {
    setTab(newTab);
    setError('');
    setEmail('');
    setPassword('');
    setName('');
  };

  const socialProviders = [
    {
      name: 'Google', url: 'https://accounts.google.com',
      icon: <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>,
    },
    {
      name: 'GitHub', url: 'https://github.com/login',
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2z"/></svg>,
    },
    {
      name: 'Facebook', url: 'https://www.facebook.com/login',
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="#1877F2"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>,
    },
    {
      name: 'LinkedIn', url: 'https://www.linkedin.com/login',
      icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="#0A66C2"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>,
    },
  ];

  const inputStyle = {
    background: 'transparent', border: 'none', outline: 'none',
    color: 'white', fontSize: '14px', padding: '12px 0',
    width: '100%', colorScheme: 'dark' as const,
  };

  const inputWrapStyle = {
    display: 'flex', alignItems: 'center',
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '10px', padding: '0 12px',
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)' }}
    >
      {/* Animated circles */}
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={i}
          animate={{
            scale: [1, 1.4, 1],
            opacity: [0.15, 0.3, 0.15],
            x: [0, i % 2 === 0 ? 30 : -30, 0],
            y: [0, i % 2 === 0 ? -30 : 30, 0],
          }}
          transition={{ duration: 5 + i * 1.5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute rounded-full pointer-events-none"
          style={{
            width: `${120 + i * 80}px`,
            height: `${120 + i * 80}px`,
            background: i % 2 === 0
              ? 'radial-gradient(circle, rgba(99,102,241,0.3), transparent)'
              : 'radial-gradient(circle, rgba(139,92,246,0.3), transparent)',
            left: `${5 + i * 18}%`,
            top: `${5 + i * 15}%`,
          }}
        />
      ))}

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md relative z-10"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <motion.div
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4"
            style={{
              background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
              boxShadow: '0 8px 32px rgba(99,102,241,0.4)',
            }}
          >
            <svg width="24" height="24" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
              <rect x="2" y="7" width="20" height="14" rx="2"/>
              <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
            </svg>
          </motion.div>
          <h1 className="text-3xl font-bold text-white">FreelanceCRM</h1>
          <p className="mt-2 text-sm" style={{ color: 'rgba(255,255,255,0.5)' }}>
            {tab === 'login' ? 'Welcome back!' : 'Start managing your business today'}
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: 'rgba(255,255,255,0.07)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: '20px',
          padding: '2rem',
        }}>
          {/* Tabs */}
          <div style={{
            display: 'flex', background: 'rgba(0,0,0,0.2)',
            borderRadius: '10px', padding: '4px', marginBottom: '1.5rem',
            position: 'relative',
          }}>
            {(['login', 'register'] as const).map((t) => (
              <button
                key={t}
                onClick={() => switchTab(t)}
                style={{
                  flex: 1, padding: '8px', border: 'none', cursor: 'pointer',
                  borderRadius: '8px', fontSize: '14px', fontWeight: tab === t ? 500 : 400,
                  color: tab === t ? 'white' : 'rgba(255,255,255,0.4)',
                  background: tab === t ? 'rgba(255,255,255,0.1)' : 'transparent',
                  transition: 'all 0.3s ease',
                }}
              >
                {t === 'login' ? 'Sign In' : 'Sign Up'}
              </button>
            ))}
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              style={{
                background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
                color: '#f87171', padding: '12px 16px', borderRadius: '10px',
                marginBottom: '1rem', fontSize: '14px',
              }}
            >⚠️ {error}</motion.div>
          )}

          <form onSubmit={handleSubmit}>
            <AnimatePresence mode="wait">
              {tab === 'register' && (
                <motion.div
                  key="name"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.25 }}
                  style={{ overflow: 'hidden', marginBottom: '1rem' }}
                >
                  <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '13px', display: 'block', marginBottom: '6px' }}>
                    Full Name
                  </label>
                  <div style={inputWrapStyle}>
                    <svg width="16" height="16" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2" viewBox="0 0 24 24" style={{ marginRight: '8px', flexShrink: 0 }}>
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                      <circle cx="12" cy="7" r="4"/>
                    </svg>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                      placeholder="John Doe" required={tab === 'register'} style={inputStyle} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Email */}
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '13px', display: 'block', marginBottom: '6px' }}>
                Email address
              </label>
              <div style={inputWrapStyle}>
                <svg width="16" height="16" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2" viewBox="0 0 24 24" style={{ marginRight: '8px', flexShrink: 0 }}>
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com" required style={inputStyle} />
              </div>
            </div>

            {/* Password */}
            <div style={{ marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <label style={{ color: 'rgba(255,255,255,0.6)', fontSize: '13px' }}>Password</label>
                {tab === 'login' && (
                  <a href="#" style={{ color: '#818cf8', fontSize: '13px', textDecoration: 'none' }}>
                    Forgot password?
                  </a>
                )}
              </div>
              <div style={inputWrapStyle}>
                <svg width="16" height="16" fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="2" viewBox="0 0 24 24" style={{ marginRight: '8px', flexShrink: 0 }}>
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••" required style={inputStyle}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px', flexShrink: 0 }}>
                  {showPassword ? (
                    <svg width="16" height="16" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                      <line x1="1" y1="1" x2="23" y2="23"/>
                    </svg>
                  ) : (
                    <svg width="16" height="16" fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                      <circle cx="12" cy="12" r="3"/>
                    </svg>
                  )}
                </button>
              </div>
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              type="submit" disabled={loading}
              style={{
                width: '100%', padding: '13px',
                background: loading ? 'rgba(99,102,241,0.5)' : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                border: 'none', borderRadius: '10px', color: 'white',
                fontSize: '15px', fontWeight: 500,
                cursor: loading ? 'not-allowed' : 'pointer',
                boxShadow: '0 4px 24px rgba(99,102,241,0.4)',
              }}
            >
              {loading ? '...' : tab === 'login' ? 'Sign In →' : 'Create Account →'}
            </motion.button>
          </form>

          {tab === 'login' && (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', margin: '1.5rem 0' }}>
                <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }}/>
                <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '13px' }}>or continue with</span>
                <div style={{ flex: 1, height: '1px', background: 'rgba(255,255,255,0.1)' }}/>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                {socialProviders.map((provider) => (
                  <motion.a
                    key={provider.name}
                    href={provider.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    style={{
                      padding: '10px',
                      background: 'rgba(255,255,255,0.06)',
                      border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '10px', color: 'rgba(255,255,255,0.7)',
                      fontSize: '13px', cursor: 'pointer',
                      display: 'flex', alignItems: 'center',
                      justifyContent: 'center', gap: '8px',
                      textDecoration: 'none',
                    }}
                  >
                    {provider.icon}
                    {provider.name}
                  </motion.a>
                ))}
              </div>
            </>
          )}

          {tab === 'register' && (
            <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.3)', fontSize: '12px', marginTop: '1.5rem' }}>
              By signing up, you agree to our{' '}
              <a href="#" style={{ color: '#818cf8', textDecoration: 'none' }}>Terms</a>
              {' '}and{' '}
              <a href="#" style={{ color: '#818cf8', textDecoration: 'none' }}>Privacy Policy</a>
            </p>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginTop: '1.5rem' }}>
          {['🔒 Secure', '👥 10k+ users', '⭐ 4.9 rating'].map((item) => (
            <span key={item} style={{ color: 'rgba(255,255,255,0.25)', fontSize: '12px' }}>{item}</span>
          ))}
        </div>
      </motion.div>
    </div>
  );
}