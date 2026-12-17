import { useEffect, useRef, useState } from 'react';
import { BookMarked, Compass, Settings } from 'lucide-react';
import type {
  AppSettings,
  CategoryPreference,
  TreasureCategory,
  TreasureItem,
} from './types/treasure';
import {
  clearAllTreasures,
  deleteTreasure,
  listTreasures,
  loadSettings,
  saveSettings,
  saveTreasure,
} from './engine/storage';
import {
  captureNativePhoto,
  isNativeApp,
  processImageDataUrl,
  readFileAsProcessedPhoto,
  triggerHaptic,
  type ProcessedPhoto,
} from './engine/camera';
import { appraiseTreasure } from './engine/aiAnalyzer';
import { playRevealSound, playScanSound, playTapSound } from './engine/sound';
import { HomeTab } from './components/HomeTab';
import { CollectionTab } from './components/CollectionTab';
import { SettingsTab } from './components/SettingsTab';
import { AppraisalModal } from './components/AppraisalModal';

type TabKey = 'home' | 'collection' | 'settings';

export function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [preference, setPreference] = useState<CategoryPreference>('auto');
  const [treasures, setTreasures] = useState<TreasureItem[]>([]);

  const [scanningPhotoUrl, setScanningPhotoUrl] = useState<string | null>(null);
  const [modalItem, setModalItem] = useState<TreasureItem | null>(null);
  const [isNewCapture, setIsNewCapture] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    listTreasures().then(setTreasures).catch(() => {});
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  };

  const handleSettingsChange = (next: AppSettings) => {
    setSettings(next);
    saveSettings(next);
  };

  const runAppraisalFlow = async (
    processed: ProcessedPhoto,
    overridePref?: CategoryPreference
  ) => {
    setModalItem(null);
    setIsNewCapture(true);
    setScanningPhotoUrl(processed.photoDataUrl);
    playScanSound(settings.soundEnabled);
    triggerHaptic('light');

    const minAnimDelay = new Promise((r) => window.setTimeout(r, 1350));

    try {
      const [result] = await Promise.all([
        appraiseTreasure(
          processed.photoDataUrl,
          overridePref ?? preference,
          settings
        ),
        minAnimDelay,
      ]);

      const newItem: TreasureItem = {
        ...result,
        id: `tr_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        photoDataUrl: processed.photoDataUrl,
        thumbnailDataUrl: processed.thumbnailDataUrl,
        createdAt: Date.now(),
        locationNote: '',
        explorerName: settings.explorerName.trim() || '小小寻宝家',
        isFavorite: result.rarity === 'SSR' || result.rarity === 'UR',
      };

      await saveTreasure(newItem);
      setTreasures((prev) => [newItem, ...prev]);
      setScanningPhotoUrl(null);
      setModalItem(newItem);
      playRevealSound(newItem.rarity, settings.soundEnabled);
      triggerHaptic(
        newItem.rarity === 'UR' || newItem.rarity === 'SSR' ? 'heavy' : 'medium'
      );
    } catch (err) {
      setScanningPhotoUrl(null);
      showToast(err instanceof Error ? err.message : '鉴宝失败，请重新拍照');
    }
  };

  const handleAcquirePhoto = async (mode: 'camera' | 'gallery') => {
    playTapSound(settings.soundEnabled);
    if (isNativeApp()) {
      try {
        const photo = await captureNativePhoto(mode);
        if (photo) {
          await runAppraisalFlow(photo);
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : '';
        if (!/cancel/i.test(msg)) {
          showToast('打开相机失败，请检查相机权限');
        }
      }
      return;
    }

    // Web / mobile browser fallback
    if (mode === 'camera') {
      cameraInputRef.current?.click();
    } else {
      galleryInputRef.current?.click();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const processed = await readFileAsProcessedPhoto(file);
      await runAppraisalFlow(processed);
    } catch {
      showToast('照片读取失败，请换一张清晰照片');
    }
  };

  const handleRunDemo = async (dataUrl: string, category: TreasureCategory) => {
    playTapSound(settings.soundEnabled);
    const processed = await processImageDataUrl(dataUrl);
    await runAppraisalFlow(processed, category);
  };

  const handleUpdateItem = async (updated: TreasureItem) => {
    setModalItem(updated);
    setTreasures((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
    await saveTreasure(updated).catch(() => {});
  };

  const handleDeleteItem = async (id: string) => {
    await deleteTreasure(id).catch(() => {});
    setTreasures((prev) => prev.filter((item) => item.id !== id));
    setModalItem(null);
    showToast('已从图鉴移除');
  };

  const handleClearAll = async () => {
    await clearAllTreasures().catch(() => {});
    setTreasures([]);
    showToast('已清空全部宝藏图鉴');
  };

  return (
    <div className="app-shell">
      {toast && <div className="toast-banner">{toast}</div>}

      {/* Hidden inputs for browser/PWA camera & gallery */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />

      <main className="app-content">
        {activeTab === 'home' && (
          <HomeTab
            settings={settings}
            preference={preference}
            onPreferenceChange={(p) => {
              playTapSound(settings.soundEnabled);
              setPreference(p);
            }}
            treasures={treasures}
            onCaptureCamera={() => handleAcquirePhoto('camera')}
            onPickGallery={() => handleAcquirePhoto('gallery')}
            onRunDemo={handleRunDemo}
            onOpenTreasure={(item) => {
              playTapSound(settings.soundEnabled);
              setIsNewCapture(false);
              setModalItem(item);
            }}
            onGoCollection={() => setActiveTab('collection')}
            onGoSettings={() => setActiveTab('settings')}
          />
        )}

        {activeTab === 'collection' && (
          <CollectionTab
            treasures={treasures}
            onOpenTreasure={(item) => {
              playTapSound(settings.soundEnabled);
              setIsNewCapture(false);
              setModalItem(item);
            }}
            onGoHome={() => setActiveTab('home')}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsTab
            settings={settings}
            treasureCount={treasures.length}
            onChangeSettings={handleSettingsChange}
            onClearAll={handleClearAll}
            onToast={showToast}
          />
        )}
      </main>

      <nav className="bottom-nav" aria-label="主导航">
        <button
          type="button"
          className={`nav-item ${activeTab === 'home' ? 'active' : ''}`}
          onClick={() => {
            playTapSound(settings.soundEnabled);
            setActiveTab('home');
          }}
        >
          <Compass size={22} />
          <span>拍照鉴宝</span>
        </button>
        <button
          type="button"
          className={`nav-item ${activeTab === 'collection' ? 'active' : ''}`}
          onClick={() => {
            playTapSound(settings.soundEnabled);
            setActiveTab('collection');
          }}
        >
          <BookMarked size={22} />
          {treasures.length > 0 && (
            <span className="nav-badge">{Math.min(99, treasures.length)}</span>
          )}
          <span>宝藏图鉴</span>
        </button>
        <button
          type="button"
          className={`nav-item ${activeTab === 'settings' ? 'active' : ''}`}
          onClick={() => {
            playTapSound(settings.soundEnabled);
            setActiveTab('settings');
          }}
        >
          <Settings size={22} />
          <span>探险设置</span>
        </button>
      </nav>

      <AppraisalModal
        scanningPhotoUrl={scanningPhotoUrl}
        item={modalItem}
        isNewCapture={isNewCapture}
        onClose={() => {
          setScanningPhotoUrl(null);
          setModalItem(null);
        }}
        onUpdateItem={handleUpdateItem}
        onDeleteItem={handleDeleteItem}
        onCaptureAnother={() => {
          setModalItem(null);
          handleAcquirePhoto('camera');
        }}
        onToast={showToast}
      />
    </div>
  );
}
export default App;
