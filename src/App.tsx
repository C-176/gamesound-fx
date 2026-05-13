import { useState, useEffect, useRef, useCallback } from 'react';
import { Howl } from 'howler';
import { sounds, categories, type Sound } from './data/sounds';
import TitleBar from './components/TitleBar';
import CategoryTabs from './components/CategoryTabs';
import SoundGrid from './components/SoundGrid';
import StatusBar from './components/StatusBar';
import SettingsModal from './components/SettingsModal';

function App() {
  const [activeCategory, setActiveCategory] = useState('game');
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [hoveringSound, setHoveringSound] = useState<string | null>(null);
  const [selectedDevice, setSelectedDevice] = useState('default');
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [shortcuts, setShortcuts] = useState<Record<string, string>>({});
  const soundRefs = useRef<Record<string, Howl | null>>({});
  const [currentVolume, setCurrentVolume] = useState(0.8);

  useEffect(() => {
    navigator.mediaDevices.enumerateDevices().then(devices => {
      const outputDevices = devices.filter(d => d.kind === 'audiooutput');
      setDevices(outputDevices);
    });

    const savedFavorites = localStorage.getItem('favorites');
    if (savedFavorites) {
      setFavorites(JSON.parse(savedFavorites));
    }

    const savedShortcuts = localStorage.getItem('shortcuts');
    if (savedShortcuts) {
      setShortcuts(JSON.parse(savedShortcuts));
    }

    const savedVolume = localStorage.getItem('volume');
    if (savedVolume) {
      const vol = parseFloat(savedVolume);
      setCurrentVolume(vol);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('shortcuts', JSON.stringify(shortcuts));
  }, [shortcuts]);

  useEffect(() => {
    const electron = (window as any).electron;
    if (!electron?.ipcRenderer) return;
    
    Object.entries(shortcuts).forEach(([shortcut, soundId]) => {
      electron.ipcRenderer.send('register-shortcut', shortcut, soundId);
    });
  }, [shortcuts]);

  useEffect(() => {
    const electron = (window as any).electron;
    if (!electron?.ipcRenderer) return;

    const handleShortcut = (_event: any, soundId: string) => {
      const sound = sounds.find(s => s.id === soundId);
      if (sound) {
        playSound(sound);
      }
    };

    electron.ipcRenderer.on('shortcut-triggered', handleShortcut);

    return () => {
      electron.ipcRenderer.removeListener('shortcut-triggered', handleShortcut);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('volume', currentVolume.toString());
  }, [currentVolume]);

  const filteredSounds = sounds.filter(sound => {
    const matchesCategory = activeCategory === 'favorite' 
      ? favorites.includes(sound.id) 
      : sound.category === activeCategory;
    const matchesSearch = sound.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const playSound = useCallback((sound: Sound, loop = false) => {
    if (soundRefs.current[sound.id]) {
      soundRefs.current[sound.id]?.stop();
    }

    const soundPath = `/sounds/${sound.filename}`;
    
    const howl = new Howl({
      src: [soundPath],
      volume: currentVolume,
      loop: loop,
      onend: () => {
        setHoveringSound(null);
      },
    });

    soundRefs.current[sound.id] = howl;
    howl.play();
  }, [currentVolume]);

  const stopSound = useCallback((soundId: string) => {
    if (soundRefs.current[soundId]) {
      soundRefs.current[soundId]?.stop();
      soundRefs.current[soundId] = null;
    }
  }, []);

  const handleMouseEnter = useCallback((sound: Sound) => {
    setHoveringSound(sound.id);
    playSound(sound, false);
  }, [playSound]);

  const handleMouseLeave = useCallback((soundId: string) => {
    setHoveringSound(null);
    stopSound(soundId);
  }, [stopSound]);

  const handleVolumeChange = useCallback((newVolume: number) => {
    setCurrentVolume(newVolume);
    
    Object.values(soundRefs.current).forEach(howl => {
      if (howl) {
        howl.volume(newVolume);
      }
    });
  }, []);

  const toggleFavorite = useCallback((soundId: string) => {
    setFavorites(prev => 
      prev.includes(soundId) 
        ? prev.filter(id => id !== soundId)
        : [...prev, soundId]
    );
  }, []);

  const addShortcut = useCallback((soundId: string, shortcut: string) => {
    setShortcuts(prev => ({ ...prev, [shortcut]: soundId }));
  }, []);

  const removeShortcut = useCallback((shortcut: string) => {
    setShortcuts(prev => {
      const newShortcuts = { ...prev };
      delete newShortcuts[shortcut];
      return newShortcuts;
    });
  }, []);

  const clearAllData = useCallback(() => {
    setFavorites([]);
    setShortcuts({});
    localStorage.removeItem('favorites');
    localStorage.removeItem('shortcuts');
  }, []);

  return (
    <div className="app-container">
      <TitleBar onSettingsClick={() => setShowSettings(true)} />
      
      <CategoryTabs 
        categories={categories} 
        activeCategory={activeCategory} 
        onCategoryChange={setActiveCategory}
        shortcuts={shortcuts}
      />

      <div className="search-container">
        <input
          type="text"
          placeholder="搜索音效..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
        />
      </div>

      <SoundGrid
        sounds={filteredSounds}
        playingSound={hoveringSound}
        favorites={favorites}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onToggleFavorite={toggleFavorite}
        shortcuts={shortcuts}
        onAddShortcut={addShortcut}
        onRemoveShortcut={removeShortcut}
      />

      <StatusBar
        volume={currentVolume}
        onVolumeChange={handleVolumeChange}
        devices={devices}
        selectedDevice={selectedDevice}
        onDeviceChange={setSelectedDevice}
      />

      {showSettings && (
        <SettingsModal 
          onClose={() => setShowSettings(false)}
          shortcuts={shortcuts}
          onRemoveShortcut={removeShortcut}
          sounds={sounds}
          onClearData={clearAllData}
        />
      )}
    </div>
  );
}

export default App;
