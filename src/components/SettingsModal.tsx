import type { Sound } from '../data/sounds';

interface SettingsModalProps {
  onClose: () => void;
  shortcuts: Record<string, string>;
  onRemoveShortcut: (shortcut: string) => void;
  sounds: Sound[];
  onClearData: () => void;
}

function SettingsModal({ onClose, shortcuts, onRemoveShortcut, sounds, onClearData }: SettingsModalProps) {
  const getSoundName = (soundId: string) => {
    const sound = sounds.find(s => s.id === soundId);
    return sound?.name || '未知音效';
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title">设置</h2>
          <button onClick={onClose} className="control-btn">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18"/>
              <path d="m6 6 12 12"/>
            </svg>
          </button>
        </div>
        
        <div className="modal-body">
          <div className="modal-section">
            <h3 className="modal-section-title">快捷键列表</h3>
            <div className="modal-list">
              {Object.keys(shortcuts).length === 0 ? (
                <div className="modal-empty">
                  <span className="modal-empty-icon">⌨️</span>
                  <span className="modal-empty-text">暂无快捷键</span>
                  <span className="modal-empty-hint">右键点击音效按钮添加</span>
                </div>
              ) : (
                <>
                  {Object.entries(shortcuts).map(([shortcut, soundId]) => (
                    <div key={shortcut} className="modal-list-item">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <kbd className="modal-kbd">{shortcut}</kbd>
                        <span className="modal-sound-name">{getSoundName(soundId)}</span>
                      </div>
                      <button
                        onClick={() => onRemoveShortcut(shortcut)}
                        className="control-btn"
                        title="移除"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M18 6 6 18"/>
                          <path d="m6 6 12 12"/>
                        </svg>
                      </button>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>
          
          <div className="modal-divider"></div>
          
          <div className="modal-section">
            <h3 className="modal-section-title">使用说明</h3>
            <ul className="modal-hints">
              <li className="modal-hint-item">
                <span className="modal-hint-dot">•</span>
                鼠标悬停音效按钮即可播放
              </li>
              <li className="modal-hint-item">
                <span className="modal-hint-dot">•</span>
                移开鼠标自动停止播放
              </li>
              <li className="modal-hint-item">
                <span className="modal-hint-dot">•</span>
                右键点击音效按钮设置快捷键
              </li>
              <li className="modal-hint-item">
                <span className="modal-hint-dot">•</span>
                Ctrl+Shift+` 切换窗口显示
              </li>
            </ul>
          </div>
          
          <div className="modal-divider"></div>
          
          <div className="modal-section">
            <h3 className="modal-section-title">数据管理</h3>
            <button
              onClick={() => {
                if (confirm('确定要清除所有收藏和快捷键吗？')) {
                  onClearData();
                }
              }}
              className="modal-clear-btn"
            >
              清除所有数据
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SettingsModal;
