import { useEffect, useState } from 'react';
import {
  BookOpen,
  Camera,
  Check,
  Compass,
  Download,
  Heart,
  MapPin,
  Sparkles,
  Trash2,
  Wand2,
  X,
} from 'lucide-react';
import type { TreasureItem } from '../types/treasure';
import { RARITY_META } from '../engine/rarityConfig';
import { exportTreasurePoster } from '../engine/posterExporter';
import { ConfettiBurst } from './ConfettiBurst';

interface AppraisalModalProps {
  scanningPhotoUrl: string | null;
  item: TreasureItem | null;
  isNewCapture: boolean;
  onClose: () => void;
  onUpdateItem: (updated: TreasureItem) => void;
  onDeleteItem: (id: string) => void;
  onCaptureAnother: () => void;
  onToast: (msg: string) => void;
}

const SCAN_MESSAGES = [
  '正在用寻宝放大镜扫描光泽与色彩…',
  '正在测量纹路复杂度与自然轮廓…',
  '正在翻阅地质与海洋宝藏大图鉴…',
  '马上揭晓今天的稀有度星级！',
];

export function AppraisalModal({
  scanningPhotoUrl,
  item,
  isNewCapture,
  onClose,
  onUpdateItem,
  onDeleteItem,
  onCaptureAnother,
  onToast,
}: AppraisalModalProps) {
  const [scanMsgIdx, setScanMsgIdx] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    if (!scanningPhotoUrl) return;
    setScanMsgIdx(0);
    const id = window.setInterval(() => {
      setScanMsgIdx((i) => (i + 1) % SCAN_MESSAGES.length);
    }, 520);
    return () => window.clearInterval(id);
  }, [scanningPhotoUrl]);

  useEffect(() => {
    setConfirmDelete(false);
  }, [item?.id]);

  if (!scanningPhotoUrl && !item) return null;

  const meta = item ? RARITY_META[item.rarity] : null;
  const shouldShimmer = item ? item.rarity === 'SSR' || item.rarity === 'UR' : false;

  const handleExport = async () => {
    if (!item || exporting) return;
    setExporting(true);
    try {
      await exportTreasurePoster(item);
      onToast('已生成宝贝收藏卡图片！');
    } catch {
      onToast('导出失败，请稍后重试');
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      {item && isNewCapture && (
        <ConfettiBurst rarity={item.rarity} active={meta ? meta.celebrationLevel >= 2 : false} />
      )}
      <div className="modal-backdrop" onClick={scanningPhotoUrl ? undefined : onClose}>
        <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
          <div className="modal-top-bar">
            <span style={{ fontWeight: 800, fontSize: 15, color: '#1E2D3B' }}>
              {scanningPhotoUrl
                ? '正在鉴宝中…'
                : isNewCapture
                ? '🎉 鉴宝结果揭晓！'
                : '宝贝收藏详情'}
            </span>
            {!scanningPhotoUrl && (
              <div style={{ display: 'flex', gap: 8 }}>
                {item && (
                  <button
                    type="button"
                    className="icon-circle-btn"
                    aria-label="收藏最爱"
                    onClick={() =>
                      onUpdateItem({ ...item, isFavorite: !item.isFavorite })
                    }
                    style={{
                      color: item.isFavorite ? '#E11D48' : '#64748B',
                    }}
                  >
                    <Heart
                      size={18}
                      fill={item.isFavorite ? '#E11D48' : 'none'}
                    />
                  </button>
                )}
                <button
                  type="button"
                  className="icon-circle-btn"
                  aria-label="关闭"
                  onClick={onClose}
                >
                  <X size={18} />
                </button>
              </div>
            )}
          </div>

          {scanningPhotoUrl ? (
            <div className="scan-stage">
              <div className="scan-photo-frame">
                <img src={scanningPhotoUrl} alt="待鉴宝的宝贝" />
                <div className="scan-beam" />
              </div>
              <h3 className="scan-title">神奇鉴宝仪启动！</h3>
              <p className="scan-sub">{SCAN_MESSAGES[scanMsgIdx]}</p>
            </div>
          ) : (
            item &&
            meta && (
              <>
                {item.fallbackNotice && (
                  <div className="fallback-notice">{item.fallbackNotice}</div>
                )}

                <div
                  className={`reveal-card ${shouldShimmer ? 'shimmer' : ''}`}
                  style={{
                    background: meta.cardGradient,
                    borderColor: meta.borderColor,
                    boxShadow: `0 12px 28px ${meta.glowColor}`,
                  }}
                >
                  <div className="reveal-header-row">
                    <span
                      className="rarity-badge-lg"
                      style={{ background: meta.badgeBg, color: meta.badgeText }}
                    >
                      <Sparkles size={15} />
                      {item.rarity} · {meta.label}
                    </span>
                    <span className="score-circle-pill">
                      {item.score}
                      <span>分</span>
                    </span>
                  </div>

                  <div className="reveal-photo-wrap">
                    <img src={item.photoDataUrl} alt={item.name} />
                    <span className="photo-engine-tag">
                      <Wand2 size={12} />
                      {item.engine === 'ai' ? 'AI 视觉精准鉴宝' : '离线光影特征鉴宝'}
                    </span>
                    <span className="photo-color-chip">
                      <span
                        className="color-swatch"
                        style={{ backgroundColor: item.dominantHex }}
                      />
                      {item.colorTag}
                    </span>
                  </div>

                  <div className="treasure-name-row">
                    <input
                      className="treasure-name-input"
                      value={item.name}
                      aria-label="宝贝名称"
                      onChange={(e) =>
                        onUpdateItem({ ...item, name: e.target.value })
                      }
                      maxLength={18}
                    />
                  </div>

                  <div className="treasure-sci-line">
                    <span className="stars-row">{'★'.repeat(meta.stars)}</span>
                    <span>·</span>
                    <span>{item.category === 'shell' ? '海边贝壳' : '神奇石头'}</span>
                    <span>·</span>
                    <span>{item.scientificName}</span>
                  </div>

                  <div className="praise-bubble">{item.praise}</div>

                  <div className="traits-grid">
                    {[
                      { label: '色彩颜值', value: item.traits.color, color: '#F28F3B' },
                      { label: '晶莹光泽', value: item.traits.luster, color: '#1F8A8C' },
                      { label: '奇特纹路', value: item.traits.pattern, color: '#8B5CF6' },
                      { label: '造型完整', value: item.traits.shape, color: '#E76F51' },
                    ].map((t) => (
                      <div key={t.label}>
                        <div className="trait-head">
                          <span>{t.label}</span>
                          <span>{t.value}</span>
                        </div>
                        <div className="trait-bar-bg">
                          <div
                            className="trait-bar-fill"
                            style={{ width: `${t.value}%`, background: t.color }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="info-blocks">
                    <div className="info-block">
                      <div className="info-block-title">
                        <BookOpen size={14} /> 自然小课堂
                      </div>
                      <p className="info-block-text">{item.scienceFact}</p>
                    </div>
                    <div className="info-block">
                      <div className="info-block-title">
                        <Sparkles size={14} /> 宝藏奇幻小故事
                      </div>
                      <p className="info-block-text">{item.story}</p>
                    </div>
                    <div className="info-block">
                      <div className="info-block-title">
                        <Compass size={14} /> 亲子互动小任务
                      </div>
                      <p className="info-block-text">{item.kidActivity}</p>
                    </div>
                  </div>

                  <div className="location-input-row">
                    <MapPin size={15} color="#1F8A8C" />
                    <input
                      type="text"
                      placeholder="记下在哪捡到的？（如：三亚海滩、公园小溪）"
                      value={item.locationNote}
                      onChange={(e) =>
                        onUpdateItem({ ...item, locationNote: e.target.value })
                      }
                      maxLength={28}
                    />
                  </div>
                </div>

                <div className="modal-footer-actions">
                  <button
                    type="button"
                    className="btn-solid btn-teal"
                    onClick={handleExport}
                    disabled={exporting}
                  >
                    <Download size={16} />
                    {exporting ? '生成中…' : '保存收藏卡'}
                  </button>
                  {isNewCapture ? (
                    <button
                      type="button"
                      className="btn-solid btn-amber"
                      onClick={onCaptureAnother}
                    >
                      <Camera size={16} />
                      再拍一个
                    </button>
                  ) : !confirmDelete ? (
                    <button
                      type="button"
                      className="btn-solid btn-danger-outline"
                      onClick={() => setConfirmDelete(true)}
                    >
                      <Trash2 size={16} />
                      移出图鉴
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn-solid"
                      style={{ background: '#DC2626', color: '#fff' }}
                      onClick={() => onDeleteItem(item.id)}
                    >
                      <Check size={16} />
                      确认删除
                    </button>
                  )}
                </div>
              </>
            )
          )}
        </div>
      </div>
    </>
  );
}
