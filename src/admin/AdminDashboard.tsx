import React, { useCallback, useEffect, useState } from 'react';
import {
  Database,
  ExternalLink,
  Gift,
  Image as ImageIcon,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  Music,
  Settings,
  Sparkles,
} from 'lucide-react';
import { ASSET_SLOTS } from '../config/assets';
import { isSupabaseConfigured } from '../lib/supabase';
import { signOutAdmin, verifyAdminSession } from '../services/adminService';
import { fetchResolvedAssets, type ResolvedAsset } from '../services/assetService';
import { AdminLogin } from './AdminLogin';
import { AssetManager } from './AssetManager';
import { BackgroundMusicManager } from './BackgroundMusicManager';
import { GalleryManager } from './GalleryManager';
import { MessageManager } from './MessageManager';
import { SpecialGiftManager } from './SpecialGiftManager';
import { WishManager } from './WishManager';

type AdminTab =
  | 'overview'
  | 'assets'
  | 'gallery'
  | 'gift'
  | 'special-gift'
  | 'audio'
  | 'music'
  | 'messages'
  | 'wishes'
  | 'settings';

export const AdminDashboard: React.FC = () => {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [assets, setAssets] = useState<Record<string, ResolvedAsset>>({});

  const checkSession = useCallback(async () => {
    setCheckingAuth(true);
    const session = await verifyAdminSession();
    setIsAdmin(session.isAdmin);
    setAdminEmail(session.email);
    setCheckingAuth(false);
  }, []);

  const loadAssets = useCallback(async () => {
    const resolved = await fetchResolvedAssets();
    setAssets(resolved);
  }, []);

  useEffect(() => {
    void checkSession();
  }, [checkSession]);

  useEffect(() => {
    if (isAdmin) {
      void loadAssets();
    }
  }, [isAdmin, loadAssets]);

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#080E2A] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#80CFFF] animate-spin" />
      </div>
    );
  }

  if (!isAdmin) {
    return <AdminLogin onSuccess={() => void checkSession()} />;
  }

  const uploadedCount = Object.values(assets).filter((a) => a.isUploaded).length;

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'special-gift', label: 'Special Gift Manager', icon: <Gift className="w-4 h-4" /> },
    { id: 'music', label: 'Background Music Manager', icon: <Music className="w-4 h-4" /> },
    { id: 'assets', label: 'Asset Manager', icon: <Database className="w-4 h-4" /> },
    { id: 'gallery', label: 'Gallery Manager', icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'gift', label: 'Personal Gift (Screen 07)', icon: <Gift className="w-4 h-4" /> },
    { id: 'audio', label: 'Voice Note (Screen 07)', icon: <Music className="w-4 h-4" /> },
    { id: 'messages', label: 'Secret Messages', icon: <Mail className="w-4 h-4" /> },
    { id: 'wishes', label: 'Wish Manager', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings & Backup', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#080E2A] text-[#F4F2FF]">
      <header className="border-b border-[#B9A0FF]/15 bg-[#101333]/80 backdrop-blur-xl sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-display text-xl text-[#B9A0FF]">LUSU ADMIN</span>
            <span className="text-xs text-[#80CFFF] hidden sm:inline">({adminEmail})</span>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="px-4 py-1.5 rounded-full bg-[#151839] border border-[#80CFFF]/30 text-xs font-medium text-[#80CFFF] inline-flex items-center gap-1.5"
            >
              <span>Preview Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={async () => {
                await signOutAdmin();
                setIsAdmin(false);
              }}
              className="px-4 py-1.5 rounded-full bg-[#151839] border border-[#B9A0FF]/25 text-xs text-[#B9B5D0] hover:text-[#F4F2FF] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Sidebar */}
        <aside className="space-y-1.5">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#5425A8] text-white shadow-[0_0_20px_rgba(84,37,168,0.45)]'
                  : 'text-[#B9B5D0] hover:bg-[#151839] hover:text-[#F4F2FF]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </aside>

        {/* Main Content */}
        <main className="md:col-span-3 space-y-6">
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="cosmic-card rounded-2xl p-6">
                <p className="text-xs uppercase tracking-widest text-[#80CFFF] mb-2">
                  Uploaded Assets
                </p>
                <p className="font-display text-3xl text-[#F4F2FF]">
                  {uploadedCount} / {ASSET_SLOTS.length}
                </p>
              </div>
              <div className="cosmic-card rounded-2xl p-6">
                <p className="text-xs uppercase tracking-widest text-[#B9A0FF] mb-2">
                  Journey Screens
                </p>
                <p className="font-display text-3xl text-[#F4F2FF]">19 Ready</p>
              </div>
              <div className="cosmic-card rounded-2xl p-6">
                <p className="text-xs uppercase tracking-widest text-[#80CFFF] mb-2">
                  Supabase Status
                </p>
                <p className="font-display text-2xl text-[#F4F2FF]">
                  {isSupabaseConfigured ? 'Connected' : 'Pending Env'}
                </p>
              </div>
            </div>
          )}

          {activeTab === 'special-gift' && (
            <SpecialGiftManager assets={assets} onRefresh={loadAssets} />
          )}
          {activeTab === 'music' && <BackgroundMusicManager onRefresh={loadAssets} />}
          {activeTab === 'assets' && (
            <AssetManager assets={assets} onRefresh={loadAssets} filterSection="all" />
          )}
          {activeTab === 'gallery' && <GalleryManager onRefresh={loadAssets} />}
          {activeTab === 'gift' && (
            <AssetManager assets={assets} onRefresh={loadAssets} filterSection="personal-gift" />
          )}
          {activeTab === 'audio' && (
            <AssetManager assets={assets} onRefresh={loadAssets} filterSection="audio" />
          )}
          {activeTab === 'messages' && <MessageManager />}
          {activeTab === 'wishes' && <WishManager />}
          {activeTab === 'settings' && (
            <div className="cosmic-card rounded-2xl p-6 space-y-3 text-sm text-[#B9B5D0]">
              <h2 className="font-display text-xl text-[#F4F2FF]">Birthday &amp; Security Settings</h2>
              <p>
                Birthday Secret Key and Final Secret Password are stored securely inside Supabase
                Edge Function secrets (<code>LUSU_BIRTHDAY_KEY</code> and{' '}
                <code>LUSU_FINAL_PASSWORD</code>), never in the frontend bundle or database tables.
              </p>
              <p>
                See <code>docs/IMAGE_ASSET_GUIDE.md</code> and <code>docs/SUPABASE_SETUP.md</code>{' '}
                for full backup and deployment procedures.
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
