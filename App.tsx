import React, { useState, useEffect } from 'react';
import { 
  Play, 
  Lock, 
  Search, 
  Menu, 
  Settings, 
  Plus, 
  User, 
  LogOut,
  Image as ImageIcon,
  CheckCircle,
  XCircle,
  Film,
  Tv,
  Eye,
  ShieldAlert,
  Upload,
  ArrowLeft,
  KeyRound,
  FileImage,
  Layers,
  Trash2,
  ChevronRight
} from 'lucide-react';
import { ContentItem, ContentType, AccessRequest, AccessStatus, Episode } from './types';
import { INITIAL_CONTENT as INIT_CONTENT_DATA, INITIAL_CONFIG } from './constants';
import { VideoPlayer } from './components/VideoPlayer';
import { GeminiEditor } from './components/GeminiEditor';

export default function App() {
  // --- State ---
  const [view, setView] = useState<'home' | 'admin' | 'player' | 'search' | 'details'>('home');
  const [content, setContent] = useState<ContentItem[]>(INIT_CONTENT_DATA);
  const [requests, setRequests] = useState<AccessRequest[]>([]);
  const [activeContent, setActiveContent] = useState<ContentItem | null>(null);
  const [selectedSeries, setSelectedSeries] = useState<ContentItem | null>(null); // For Series Detail View
  const [playingVideo, setPlayingVideo] = useState<{vimeoId: string, title: string} | null>(null);

  const [isAdmin, setIsAdmin] = useState(false);
  const [config, setConfig] = useState(INITIAL_CONFIG);
  
  // Modals / Overlays
  const [showVipModal, setShowVipModal] = useState(false);
  const [vipPasswordInput, setVipPasswordInput] = useState('');
  const [selectedVipContent, setSelectedVipContent] = useState<ContentItem | null>(null);
  
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  
  const [showGeminiEditor, setShowGeminiEditor] = useState(false);
  const [editingContentId, setEditingContentId] = useState<string | null>(null);
  
  // Admin Form State
  const [newItem, setNewItem] = useState<Partial<ContentItem>>({ type: ContentType.MOVIE, isVip: false });
  // Temporary state for adding episodes in Admin
  const [tempEpisodes, setTempEpisodes] = useState<Episode[]>([]);
  const [newEpisodeInput, setNewEpisodeInput] = useState({ title: '', vimeoId: '' });

  // --- Handlers ---

  const handleContentClick = (item: ContentItem) => {
    // Determine target view based on type
    const proceed = () => {
      if (item.type === ContentType.SERIES) {
        setSelectedSeries(item);
        setView('details');
      } else {
        // MOVIE
        setPlayingVideo({ vimeoId: item.vimeoId, title: item.title });
        // View remains same, modal opens on top
      }
    };

    if (item.isVip) {
      const hasAccess = requests.some(r => r.contentId === item.id && r.status === AccessStatus.APPROVED);
      if (hasAccess || isAdmin) { // Admin always accesses
        proceed();
      } else {
        setSelectedVipContent(item);
        setVipPasswordInput('');
        setShowVipModal(true);
      }
    } else {
      proceed();
    }
  };

  const handleVipSubmit = () => {
    if (!selectedVipContent) return;

    if (vipPasswordInput === selectedVipContent.vipPassword) {
      const newRequest: AccessRequest = {
        id: Date.now().toString(),
        contentId: selectedVipContent.id,
        contentTitle: selectedVipContent.title,
        timestamp: Date.now(),
        status: AccessStatus.PENDING,
      };
      setRequests(prev => [...prev, newRequest]);
      setShowVipModal(false);
      alert("Password correct! Request sent to Admin for final approval.");
    } else {
      alert("Incorrect VIP Password");
    }
  };

  const handleAdminLoginAttempt = () => {
    if (adminPasswordInput === "admin") {
      setIsAdmin(true);
      setShowLoginModal(false);
      setView('admin');
      setAdminPasswordInput('');
    } else {
      alert("Incorrect Admin Key");
    }
  };

  const handleUploadShortcut = () => {
    if (isAdmin) {
        setView('admin');
    } else {
        setAdminPasswordInput('');
        setShowLoginModal(true);
    }
  };

  const extractVimeoId = (url: string) => {
    if (!url) return '';
    const regExp = /^.*(vimeo\.com\/|video\/)(\d+)/;
    const match = url.match(regExp);
    if (match && match[2]) {
        return match[2];
    }
    if (/^\d+$/.test(url)) {
        return url;
    }
    return url;
  };

  const handleAddEpisodeToStaging = () => {
    if (!newEpisodeInput.title || !newEpisodeInput.vimeoId) {
        alert("Episode Title and Link required");
        return;
    }
    const cleanId = extractVimeoId(newEpisodeInput.vimeoId);
    const episode: Episode = {
        id: Date.now().toString(),
        title: newEpisodeInput.title,
        vimeoId: cleanId,
        number: tempEpisodes.length + 1,
        season: 1
    };
    setTempEpisodes([...tempEpisodes, episode]);
    setNewEpisodeInput({ title: '', vimeoId: '' });
  };

  const handleRemoveEpisode = (id: string) => {
      setTempEpisodes(tempEpisodes.filter(e => e.id !== id));
  };

  const handleAddItem = () => {
    if (!newItem.title) {
      alert("Title is required");
      return;
    }

    if (newItem.type === ContentType.MOVIE && !newItem.vimeoId) {
        alert("Movie requires a Vimeo Link");
        return;
    }

    // Automatically clean the Vimeo ID from the URL (for Movies)
    const cleanVimeoId = newItem.vimeoId ? extractVimeoId(newItem.vimeoId) : '';

    const item: ContentItem = {
      id: Date.now().toString(),
      title: newItem.title,
      description: newItem.description || '',
      posterUrl: newItem.posterUrl || `https://picsum.photos/300/450?random=${Date.now()}`,
      type: newItem.type || ContentType.MOVIE,
      vimeoId: cleanVimeoId, // Can be empty if Series
      isVip: newItem.isVip || false,
      vipPassword: newItem.vipPassword,
      season: newItem.season,
      episodes: newItem.type === ContentType.SERIES ? tempEpisodes : undefined
    };

    setContent(prev => [item, ...prev]);
    
    // Reset Form
    setNewItem({ type: ContentType.MOVIE, isVip: false });
    setTempEpisodes([]);
    setNewEpisodeInput({ title: '', vimeoId: '' });
    
    alert("Content Added Successfully!");
  };

  const handleRequestAction = (reqId: string, status: AccessStatus) => {
    setRequests(prev => prev.map(r => r.id === reqId ? { ...r, status } : r));
  };

  const handleSavePoster = (url: string) => {
    if (editingContentId) {
        // Updating existing
    } else {
        setNewItem(prev => ({ ...prev, posterUrl: url }));
    }
    setShowGeminiEditor(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, target: 'poster' | 'logo') => {
      const file = e.target.files?.[0];
      if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              if (target === 'poster') {
                  setNewItem(prev => ({ ...prev, posterUrl: reader.result as string }));
              } else {
                  setConfig(prev => ({ ...prev, logoUrl: reader.result as string }));
              }
          };
          reader.readAsDataURL(file);
      }
  };

  // --- Render Helpers ---

  const renderHome = () => (
    <div className="pb-20 relative animate-in fade-in duration-500">
      {/* Hero Section */}
      <div className="relative h-[50vh] w-full overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-brand-dark via-transparent to-black/60 z-10" />
        <img 
          src="https://picsum.photos/1200/800?grayscale" 
          alt="Hero" 
          className="w-full h-full object-cover opacity-60"
        />
        <div className="absolute bottom-0 left-0 p-6 z-20 w-full">
          <span className="bg-brand-gold text-brand-dark text-xs font-bold px-2 py-1 rounded mb-2 inline-block">FEATURED</span>
          <h1 className="text-4xl font-bold text-white mb-2 drop-shadow-md">The Cyber Chronicles</h1>
          <p className="text-gray-300 text-sm max-w-md line-clamp-2 mb-4">
            In a world governed by algorithms, one hacker discovers the source code of humanity.
          </p>
          <div className="flex gap-3">
             <button className="bg-white text-black px-6 py-2 rounded font-bold flex items-center gap-2 hover:bg-gray-200 transition">
                <Play size={18} fill="currentColor" /> Play
             </button>
             <button className="bg-white/20 backdrop-blur-md text-white px-6 py-2 rounded font-bold hover:bg-white/30 transition">
                Details
             </button>
          </div>
        </div>
      </div>

      {/* Content Grid */}
      <div className="px-4 py-6">
        <h2 className="text-white font-bold text-lg mb-4 flex items-center gap-2">
            <Film size={20} className="text-brand-accent"/> Latest Movies & Series
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {content.map(item => (
            <div 
              key={item.id} 
              onClick={() => handleContentClick(item)}
              className="relative group cursor-pointer rounded-lg overflow-hidden aspect-[2/3] bg-brand-gray transition-transform hover:scale-105 border border-white/5"
            >
              <img src={item.posterUrl} alt={item.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                <h3 className="text-white font-bold text-sm">{item.title}</h3>
                <div className="flex justify-between items-center mt-1">
                    <span className="text-xs text-brand-accent uppercase">{item.type}</span>
                    {item.isVip && <Lock size={14} className="text-brand-gold" />}
                </div>
              </div>
              {item.isVip && (
                  <div className="absolute top-2 right-2 bg-brand-gold text-brand-dark text-[10px] font-bold px-1.5 py-0.5 rounded shadow-sm">
                      VIP
                  </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <button 
        onClick={handleUploadShortcut}
        className="fixed bottom-20 right-4 w-14 h-14 bg-brand-gold text-brand-dark rounded-full shadow-[0_0_20px_rgba(255,215,0,0.4)] flex items-center justify-center z-30 transition hover:scale-110 active:scale-95"
      >
        <Plus size={32} />
      </button>
    </div>
  );

  const renderSeriesDetails = () => {
    if (!selectedSeries) return null;

    return (
      <div className="pb-20 min-h-screen bg-brand-dark animate-in slide-in-from-right duration-300">
        {/* Header Image with blur */}
        <div className="relative h-[40vh] w-full">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent to-brand-dark z-10" />
          <img 
            src={selectedSeries.posterUrl} 
            alt={selectedSeries.title} 
            className="w-full h-full object-cover opacity-50 blur-sm"
          />
          <button 
            onClick={() => { setView('home'); setSelectedSeries(null); }}
            className="absolute top-4 left-4 z-20 bg-black/40 backdrop-blur p-2 rounded-full text-white hover:bg-white/20"
          >
            <ArrowLeft size={24} />
          </button>
          
          <div className="absolute bottom-0 left-0 p-6 z-20 w-full flex gap-6 items-end">
             <img src={selectedSeries.posterUrl} className="w-24 h-36 object-cover rounded-lg shadow-2xl border border-white/10 hidden md:block" />
             <div>
                <span className="text-brand-accent text-xs font-bold uppercase tracking-wider mb-2 block">Series</span>
                <h1 className="text-3xl md:text-5xl font-bold text-white mb-2">{selectedSeries.title}</h1>
                <p className="text-gray-300 text-sm max-w-xl line-clamp-3">{selectedSeries.description}</p>
             </div>
          </div>
        </div>

        {/* Episode List */}
        <div className="max-w-4xl mx-auto px-4 py-8">
           <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Layers size={20} className="text-brand-gold" /> Episodes
           </h3>
           
           <div className="space-y-3">
              {selectedSeries.episodes && selectedSeries.episodes.length > 0 ? (
                selectedSeries.episodes.map((ep, idx) => (
                   <div 
                      key={ep.id}
                      onClick={() => setPlayingVideo({ vimeoId: ep.vimeoId, title: `${selectedSeries.title} - ${ep.title}` })}
                      className="flex items-center gap-4 p-4 bg-brand-gray/50 hover:bg-brand-gray border border-white/5 rounded-xl cursor-pointer transition group"
                   >
                      <div className="w-8 h-8 flex items-center justify-center bg-white/10 rounded-full text-sm font-bold text-gray-400 group-hover:bg-brand-accent group-hover:text-brand-dark transition">
                          {idx + 1}
                      </div>
                      <div className="flex-1">
                          <h4 className="text-white font-medium group-hover:text-brand-accent transition">{ep.title}</h4>
                          <span className="text-xs text-gray-500">Season {ep.season || 1}</span>
                      </div>
                      <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-white text-white group-hover:text-black transition">
                          <Play size={16} fill="currentColor" />
                      </div>
                   </div>
                ))
              ) : (
                <div className="text-center py-10 text-gray-500 bg-white/5 rounded-lg">
                    No episodes available yet.
                </div>
              )}
           </div>
        </div>
      </div>
    );
  };

  const renderAdmin = () => (
    <div className="p-4 pb-20 max-w-4xl mx-auto animate-in slide-in-from-right duration-300">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Settings className="text-brand-accent"/> Admin Dashboard
        </h1>
        <button 
            onClick={() => setView('home')}
            className="text-white bg-white/10 hover:bg-white/20 flex items-center gap-2 text-sm px-4 py-2 rounded-lg transition"
        >
            <ArrowLeft size={16} /> Back Home
        </button>
      </div>

      {/* Requests Section */}
      <div className="bg-brand-gray rounded-xl p-6 mb-6 border border-white/5">
        <h2 className="text-xl font-bold text-brand-accent mb-4 flex items-center gap-2">
            <ShieldAlert size={20} /> Access Requests
        </h2>
        {requests.length === 0 ? (
            <p className="text-gray-500 text-sm">No pending requests.</p>
        ) : (
            <div className="space-y-3">
                {requests.map(req => (
                    <div key={req.id} className="flex items-center justify-between bg-black/40 p-3 rounded-lg border border-white/5">
                        <div>
                            <p className="text-white font-medium">{req.contentTitle}</p>
                            <p className="text-xs text-gray-500">ID: {req.id} • Status: <span className={req.status === AccessStatus.APPROVED ? 'text-green-500' : req.status === AccessStatus.PENDING ? 'text-yellow-500' : 'text-red-500'}>{req.status}</span></p>
                        </div>
                        {req.status === AccessStatus.PENDING && (
                            <div className="flex gap-2">
                                <button 
                                    onClick={() => handleRequestAction(req.id, AccessStatus.APPROVED)}
                                    className="p-2 bg-green-500/20 text-green-500 rounded hover:bg-green-500/30"
                                >
                                    <CheckCircle size={18} />
                                </button>
                                <button 
                                    onClick={() => handleRequestAction(req.id, AccessStatus.REJECTED)}
                                    className="p-2 bg-red-500/20 text-red-500 rounded hover:bg-red-500/30"
                                >
                                    <XCircle size={18} />
                                </button>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        )}
      </div>

      {/* Upload Section */}
      <div className="bg-brand-gray rounded-xl p-6 border border-white/5">
        <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <Upload size={20} className="text-brand-gold"/> Upload New Content
        </h2>
        
        <div className="grid gap-4 md:grid-cols-2">
            <div className="col-span-2">
                <label className="text-xs text-gray-400 uppercase mb-1 block">Title</label>
                <input 
                    type="text" 
                    value={newItem.title || ''} 
                    onChange={e => setNewItem({...newItem, title: e.target.value})}
                    placeholder="Enter movie or series title"
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white focus:border-brand-accent focus:outline-none"
                />
            </div>
            
             <div className="col-span-2">
                 <label className="text-xs text-gray-400 uppercase mb-1 block">Description</label>
                 <textarea 
                    rows={2}
                    value={newItem.description || ''}
                    onChange={e => setNewItem({...newItem, description: e.target.value})}
                    placeholder="Short description..."
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white focus:border-brand-accent focus:outline-none"
                 />
             </div>

            <div>
                 <label className="text-xs text-gray-400 uppercase mb-1 block">Type</label>
                 <select 
                    value={newItem.type}
                    onChange={e => {
                        setNewItem({...newItem, type: e.target.value as ContentType});
                        // Clear vimeoId if switching to series (optional logic, keeping simple)
                    }}
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white focus:border-brand-accent focus:outline-none"
                 >
                     <option value={ContentType.MOVIE}>Movie</option>
                     <option value={ContentType.SERIES}>Series</option>
                 </select>
            </div>

            {/* Movie Input */}
            {newItem.type === ContentType.MOVIE && (
                <div>
                    <label className="text-xs text-gray-400 uppercase mb-1 block">Vimeo Link</label>
                    <input 
                        type="text" 
                        value={newItem.vimeoId || ''} 
                        onChange={e => setNewItem({...newItem, vimeoId: e.target.value})}
                        placeholder="https://vimeo.com/..."
                        className="w-full bg-black/50 border border-white/10 rounded p-2 text-white focus:border-brand-accent focus:outline-none"
                    />
                </div>
            )}

            {/* VIP Config */}
            <div className="col-span-2">
                 <div className="flex items-center gap-4 border border-white/10 rounded p-3 bg-black/30">
                     <label className="flex items-center gap-2 cursor-pointer">
                         <input 
                            type="checkbox" 
                            checked={newItem.isVip} 
                            onChange={e => setNewItem({...newItem, isVip: e.target.checked})}
                            className="rounded border-gray-600 bg-gray-800 text-brand-accent focus:ring-brand-accent"
                         />
                         <span className="text-sm text-white font-medium">VIP Exclusive</span>
                     </label>

                     {newItem.isVip && (
                         <input 
                            type="text" 
                            placeholder="Set VIP Password"
                            value={newItem.vipPassword || ''}
                            onChange={e => setNewItem({...newItem, vipPassword: e.target.value})}
                            className="flex-1 bg-transparent border-b border-white/30 py-1 text-sm text-white focus:outline-none focus:border-brand-accent"
                         />
                     )}
                 </div>
            </div>
            
            {/* Series Episode Manager */}
            {newItem.type === ContentType.SERIES && (
                <div className="col-span-2 bg-black/30 p-4 rounded-lg border border-white/10">
                    <label className="text-sm font-bold text-brand-accent mb-2 block flex items-center gap-2">
                        <Layers size={16} /> Episode Manager
                    </label>
                    
                    {/* Add Ep Form */}
                    <div className="flex flex-col md:flex-row gap-2 mb-4">
                        <input 
                            type="text" 
                            placeholder="Episode Title (e.g. Pilot)" 
                            value={newEpisodeInput.title}
                            onChange={e => setNewEpisodeInput({...newEpisodeInput, title: e.target.value})}
                            className="flex-1 bg-black/50 border border-white/10 rounded p-2 text-sm text-white"
                        />
                         <input 
                            type="text" 
                            placeholder="Vimeo Link" 
                            value={newEpisodeInput.vimeoId}
                            onChange={e => setNewEpisodeInput({...newEpisodeInput, vimeoId: e.target.value})}
                            className="flex-1 bg-black/50 border border-white/10 rounded p-2 text-sm text-white"
                        />
                        <button 
                            onClick={handleAddEpisodeToStaging}
                            className="bg-brand-accent/20 text-brand-accent hover:bg-brand-accent hover:text-black font-bold px-4 py-2 rounded text-sm transition"
                        >
                            Add
                        </button>
                    </div>

                    {/* Staged List */}
                    <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                        {tempEpisodes.length === 0 ? (
                            <p className="text-xs text-gray-500 italic text-center py-2">No episodes added yet.</p>
                        ) : (
                            tempEpisodes.map((ep, idx) => (
                                <div key={ep.id} className="flex items-center justify-between bg-black/60 p-2 rounded border border-white/5">
                                    <span className="text-xs text-gray-300">
                                        <span className="text-brand-gold font-bold mr-2">Ep {idx + 1}</span>
                                        {ep.title}
                                    </span>
                                    <button 
                                        onClick={() => handleRemoveEpisode(ep.id)}
                                        className="text-red-500 hover:text-red-400"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}

            <div className="col-span-2">
                <label className="text-xs text-gray-400 uppercase mb-1 block">Poster</label>
                <div className="flex gap-4 items-start">
                    {newItem.posterUrl ? (
                        <img src={newItem.posterUrl} alt="Preview" className="w-24 h-36 object-cover rounded bg-black" />
                    ) : (
                        <div className="w-24 h-36 bg-black/50 rounded flex items-center justify-center text-gray-600 border border-white/10">
                            No Img
                        </div>
                    )}
                    <div className="flex-1 space-y-2">
                         <input 
                            type="text" 
                            placeholder="Image URL..."
                            value={newItem.posterUrl || ''}
                            onChange={e => setNewItem({...newItem, posterUrl: e.target.value})}
                            className="w-full bg-black/50 border border-white/10 rounded p-2 text-white text-sm"
                         />
                         <div className="flex flex-wrap items-center gap-2">
                             <span className="text-gray-500 text-xs">OR</span>
                             
                             <label className="cursor-pointer bg-white/10 hover:bg-white/20 text-white px-3 py-2 rounded text-sm transition flex items-center gap-2" title="Upload from Device">
                                <FileImage size={16} />
                                <span>Upload</span>
                                <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'poster')} />
                             </label>

                             <button 
                                onClick={() => setShowGeminiEditor(true)}
                                className="bg-brand-accent/10 text-brand-accent border border-brand-accent/50 px-3 py-2 rounded text-sm flex items-center gap-2 hover:bg-brand-accent hover:text-brand-dark transition"
                             >
                                 <ImageIcon size={16} /> Gemini AI
                             </button>
                         </div>
                    </div>
                </div>
            </div>

            <div className="col-span-2 mt-4">
                <button 
                    onClick={handleAddItem}
                    className="w-full bg-white text-black font-bold py-3 rounded hover:bg-gray-200 transition"
                >
                    Add Content to Library
                </button>
            </div>
        </div>
      </div>
      
      {/* Site Config */}
      <div className="bg-brand-gray rounded-xl p-6 border border-white/5 mt-6">
        <h2 className="text-xl font-bold text-white mb-4">Site Settings</h2>
        <div className="space-y-4">
             <div>
                <label className="text-xs text-gray-400 uppercase mb-1 block">App Name</label>
                <input 
                    type="text" 
                    value={config.siteName} 
                    onChange={e => setConfig({...config, siteName: e.target.value})}
                    className="w-full bg-black/50 border border-white/10 rounded p-2 text-white focus:border-brand-accent focus:outline-none"
                />
             </div>
             <div>
                <label className="text-xs text-gray-400 uppercase mb-1 block">Logo</label>
                <div className="flex gap-4 items-center">
                    {config.logoUrl && <img src={config.logoUrl} className="h-8 w-8 object-contain" alt="Logo" />}
                    <div className="flex-1 flex gap-2">
                        <input 
                            type="text" 
                            value={config.logoUrl} 
                            onChange={e => setConfig({...config, logoUrl: e.target.value})}
                            placeholder="https://example.com/logo.png"
                            className="flex-1 bg-black/50 border border-white/10 rounded p-2 text-white focus:border-brand-accent focus:outline-none"
                        />
                        <label className="cursor-pointer bg-white/10 hover:bg-white/20 text-white px-3 py-2 rounded transition flex items-center justify-center" title="Upload Logo">
                            <Upload size={18} />
                            <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(e, 'logo')} />
                        </label>
                    </div>
                </div>
             </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-brand-dark text-white font-sans selection:bg-brand-accent selection:text-white">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-40 bg-brand-dark/90 backdrop-blur-lg border-b border-white/5">
        <div className="px-4 h-16 flex items-center justify-between max-w-7xl mx-auto">
           <div 
             className="flex items-center gap-2 cursor-pointer" 
             onClick={() => { setView('home'); setSelectedSeries(null); }}
           >
             {config.logoUrl ? (
                 <img src={config.logoUrl} alt="Logo" className="h-8 w-auto object-contain" />
             ) : (
                 <div className="w-8 h-8 bg-brand-accent rounded flex items-center justify-center text-brand-dark font-black text-xl">
                     {config.siteName.substring(0, 2).toUpperCase()}
                 </div>
             )}
             <span className="font-bold text-xl tracking-tight hidden md:block">{config.siteName}</span>
           </div>

           <div className="flex items-center gap-6">
               <Search className="text-gray-400 cursor-pointer hover:text-white" size={20} />
               
               {/* Quick Upload Button (Visible to everyone, triggers login if needed) */}
               <button 
                 onClick={handleUploadShortcut}
                 className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-full transition"
                 title="Upload"
               >
                  <Upload size={18} className="text-brand-accent" />
                  <span className="text-sm font-medium hidden md:inline">Upload</span>
               </button>

               {!isAdmin ? (
                   <div onClick={() => setShowLoginModal(true)} className="cursor-pointer text-gray-400 hover:text-white" title="Admin Login">
                       <User size={20} />
                   </div>
               ) : (
                   <span 
                     onClick={() => setView('admin')}
                     className="cursor-pointer text-xs bg-brand-accent text-brand-dark font-bold px-2 py-1 rounded"
                   >
                     ADMIN
                   </span>
               )}
           </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="pt-16 min-h-screen">
         {view === 'home' && renderHome()}
         {view === 'admin' && renderAdmin()}
         {view === 'details' && renderSeriesDetails()}
      </main>

      {/* Modals */}
      {playingVideo && (
        <VideoPlayer 
            vimeoId={playingVideo.vimeoId} 
            title={playingVideo.title} 
            onClose={() => setPlayingVideo(null)} 
        />
      )}

      {/* Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 z-[60] bg-black/95 flex items-center justify-center p-4">
            <div className="bg-brand-gray p-6 rounded-2xl max-w-xs w-full border border-white/10 shadow-2xl relative">
                <button 
                  onClick={() => setShowLoginModal(false)}
                  className="absolute top-4 right-4 text-gray-400 hover:text-white"
                >
                  <XCircle size={24} />
                </button>
                <div className="text-center mb-6">
                    <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-3 text-white">
                        <KeyRound size={24} />
                    </div>
                    <h3 className="text-xl font-bold text-white">Admin Access</h3>
                    <p className="text-gray-400 text-xs mt-1">Enter admin key to continue</p>
                </div>
                
                <input 
                  type="password"
                  placeholder="Secret Key"
                  value={adminPasswordInput}
                  onChange={(e) => setAdminPasswordInput(e.target.value)}
                  className="w-full bg-black border border-white/10 rounded-lg p-3 text-center text-white font-mono tracking-widest focus:border-brand-accent focus:outline-none mb-4"
                  autoFocus
                />
                
                <button 
                  onClick={handleAdminLoginAttempt}
                  className="w-full bg-brand-accent text-brand-dark font-bold py-3 rounded-lg hover:bg-white transition"
                >
                    Login
                </button>
            </div>
        </div>
      )}

      {/* VIP Modal */}
      {showVipModal && selectedVipContent && (
          <div className="fixed inset-0 z-[60] bg-black/90 flex items-center justify-center p-4">
              <div className="bg-brand-gray p-6 rounded-2xl max-w-sm w-full border border-brand-gold/30 shadow-[0_0_30px_rgba(255,215,0,0.1)]">
                  <div className="text-center mb-6">
                      <div className="w-16 h-16 bg-brand-gold/10 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Lock size={32} className="text-brand-gold" />
                      </div>
                      <h3 className="text-xl font-bold text-white mb-1">VIP Access Required</h3>
                      <p className="text-gray-400 text-sm">Enter the password to request access to "{selectedVipContent.title}"</p>
                  </div>
                  
                  <input 
                    type="password"
                    placeholder="Enter Password"
                    value={vipPasswordInput}
                    onChange={(e) => setVipPasswordInput(e.target.value)}
                    className="w-full bg-black border border-white/10 rounded-lg p-3 text-center text-white font-mono text-lg tracking-widest focus:border-brand-gold focus:outline-none mb-4"
                  />
                  
                  <button 
                    onClick={handleVipSubmit}
                    className="w-full bg-brand-gold text-brand-dark font-bold py-3 rounded-lg hover:bg-white transition"
                  >
                      Verify & Request Access
                  </button>
                  <button 
                    onClick={() => setShowVipModal(false)}
                    className="w-full mt-3 text-gray-500 text-sm hover:text-white transition"
                  >
                      Cancel
                  </button>
              </div>
          </div>
      )}

      {showGeminiEditor && (
        <GeminiEditor 
            onSave={handleSavePoster} 
            onCancel={() => setShowGeminiEditor(false)} 
        />
      )}
      
      {/* Bottom Nav for Mobile */}
      <div className="fixed bottom-0 w-full bg-brand-dark border-t border-white/5 flex justify-around p-3 md:hidden z-30 pb-safe">
         <button onClick={() => { setView('home'); setSelectedSeries(null); }} className={`flex flex-col items-center gap-1 ${view === 'home' || view === 'details' ? 'text-brand-accent' : 'text-gray-500'}`}>
             <Tv size={20} />
             <span className="text-[10px] font-medium">Home</span>
         </button>
         <button className="flex flex-col items-center gap-1 text-gray-500">
             <Search size={20} />
             <span className="text-[10px] font-medium">Search</span>
         </button>
         {isAdmin && (
             <button onClick={() => setView('admin')} className={`flex flex-col items-center gap-1 ${view === 'admin' ? 'text-brand-accent' : 'text-gray-500'}`}>
                 <Settings size={20} />
                 <span className="text-[10px] font-medium">Admin</span>
             </button>
         )}
      </div>
    </div>
  );
}