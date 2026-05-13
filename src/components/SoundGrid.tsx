import { useState, useEffect } from 'react';
import type { Sound } from '../data/sounds';

interface SoundGridProps {
  sounds: Sound[];
  playingSound: string | null;
  favorites: string[];
  onMouseEnter: (sound: Sound) => void;
  onMouseLeave: (soundId: string) => void;
  onToggleFavorite: (soundId: string) => void;
  shortcuts: Record<string, string>;
  onAddShortcut: (soundId: string, shortcut: string) => void;
  onRemoveShortcut: (shortcut: string) => void;
}

function SoundGrid({ sounds, playingSound, favorites, onMouseEnter, onMouseLeave, onToggleFavorite, shortcuts, onAddShortcut, onRemoveShortcut }: SoundGridProps) {
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; sound: Sound } | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingKey, setRecordingKey] = useState<string[]>([]);

  useEffect(() => {
    const handleClick = () => {
      setContextMenu(null);
      setIsRecording(false);
      setRecordingKey([]);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isRecording || !contextMenu) return;
      
      // 防止按键重复
      if (e.repeat) return;
      
      // 处理按键组合
      const keys: string[] = [];
      if (e.ctrlKey || e.metaKey) keys.push('Ctrl');
      if (e.shiftKey) keys.push('Shift');
      if (e.altKey) keys.push('Alt');
      
      let key = e.key;
      
      // 特殊键映射
      if (key === ' ') key = 'Space';
      else if (key === 'Escape') {
        setIsRecording(false);
        setRecordingKey([]);
        e.preventDefault();
        return;
      }
      
      // 只处理有意义的键
      const validKeys = [
        'Enter', 'Space', 'Tab', 'Backspace', 'Delete',
        'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
        'Home', 'End', 'PageUp', 'PageDown',
        ...Array.from({ length: 12 }, (_, i) => `F${i + 1}`),
        ...'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
      ];
      
      // 添加主按键
      if (key.length === 1 || validKeys.includes(key)) {
        if (!keys.includes(key)) {
          keys.push(key);
        }
      }
      
      // 更新显示状态
      setRecordingKey([...keys]);
      
      // 如果按下非修饰键，完成快捷键设置
      if (keys.length > 0 && !['Control', 'Shift', 'Alt', 'Meta'].includes(e.key)) {
        const shortcut = keys.join('+');
        
        // 移除同一音效的旧快捷键
        const existingShortcut = Object.entries(shortcuts).find(([, soundId]) => soundId === contextMenu.sound.id);
        if (existingShortcut) {
          onRemoveShortcut(existingShortcut[0]);
        }
        
        onAddShortcut(contextMenu.sound.id, shortcut);
        
        setIsRecording(false);
        setContextMenu(null);
        setRecordingKey([]);
      }
      
      e.preventDefault();
    };

    document.addEventListener('click', handleClick);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('click', handleClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [shortcuts, onAddShortcut, onRemoveShortcut]);

  const handleContextMenu = (e: React.MouseEvent, sound: Sound) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({ x: e.clientX, y: e.clientY, sound });
  };

  const getSoundShortcut = (soundId: string) => {
    return Object.entries(shortcuts).find(([, id]) => id === soundId)?.[0];
  };

  return (
    <>
      <div className="sound-grid">
        <div className="sound-grid-inner">
          {sounds.map(sound => {
            const isPlaying = playingSound === sound.id;
            const isFavorite = favorites.includes(sound.id);
            const shortcut = getSoundShortcut(sound.id);

            return (
              <button
                key={sound.id}
                onMouseEnter={() => onMouseEnter(sound)}
                onMouseLeave={() => onMouseLeave(sound.id)}
                onContextMenu={(e) => handleContextMenu(e, sound)}
                className={`sound-btn ${isPlaying ? 'playing' : ''}`}
              >
                <span className="sound-btn-text">{sound.name}</span>
                {shortcut && <span className="sound-btn-shortcut">{shortcut}</span>}
                {isFavorite && <span className="sound-btn-favorite">★</span>}
              </button>
            );
          })}
        </div>
        
        {sounds.length === 0 && (
          <div className="empty-state">
            <span className="empty-state-icon">🔍</span>
            <span className="empty-state-text">没有找到匹配的音效</span>
          </div>
        )}
      </div>

      {contextMenu && (
        <div 
          className="context-menu"
          style={{ 
            left: Math.min(contextMenu.x, window.innerWidth - 220), 
            top: Math.min(contextMenu.y, window.innerHeight - 200) 
          }}
        >
          <button
            onClick={() => {
              onToggleFavorite(contextMenu.sound.id);
              setContextMenu(null);
            }}
            className="context-menu-item"
          >
            <span>{favorites.includes(contextMenu.sound.id) ? '★' : '☆'}</span>
            {favorites.includes(contextMenu.sound.id) ? '取消收藏' : '添加收藏'}
          </button>
          
          <div className="context-menu-divider" />
          
          {!isRecording ? (
            <>
              {getSoundShortcut(contextMenu.sound.id) ? (
                <>
                  <button
                    onClick={() => {
                      const shortcut = getSoundShortcut(contextMenu.sound.id);
                      if (shortcut) {
                        onRemoveShortcut(shortcut);
                      }
                      setContextMenu(null);
                    }}
                    className="context-menu-item"
                  >
                    <span>✕</span>
                    移除快捷键 ({getSoundShortcut(contextMenu.sound.id)})
                  </button>
                  <div className="context-menu-divider" />
                </>
              ) : null}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsRecording(true);
                }}
                className="context-menu-item"
                style={{ color: 'var(--accent-blue)', fontWeight: '500' }}
              >
                <span>⌨️</span>
                设置快捷键
              </button>
            </>
          ) : (
            <div>
              <div className="context-menu-item context-menu-recording">
                按下快捷键... (按ESC取消)
              </div>
              {recordingKey.length > 0 && (
                <div style={{
                  textAlign: 'center',
                  padding: '8px',
                  color: 'var(--accent-blue)',
                  fontWeight: 'bold',
                  fontSize: '14px'
                }}>
                  {recordingKey.join('+')}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </>
  );
}

export default SoundGrid;
