import { useState } from 'react';
import {
  Eye,
  EyeOff,
  ShieldCheck,
  Sparkles,
  Trash2,
  Volume2,
  Wand2,
} from 'lucide-react';
import type { AiApiProtocol, AppSettings } from '../types/treasure';
import { AI_PROVIDER_PRESETS } from '../engine/aiAnalyzer';

interface SettingsTabProps {
  settings: AppSettings;
  treasureCount: number;
  onChangeSettings: (next: AppSettings) => void;
  onClearAll: () => void;
  onToast: (msg: string) => void;
}

export function SettingsTab({
  settings,
  treasureCount,
  onChangeSettings,
  onClearAll,
  onToast,
}: SettingsTabProps) {
  const [showKey, setShowKey] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const patch = (partial: Partial<AppSettings>) => {
    onChangeSettings({ ...settings, ...partial });
  };

  return (
    <div>
      <header className="top-bar">
        <div>
          <div className="brand-title">探险设置</div>
          <div className="brand-sub">自定义宝贝昵称、音效与可选 AI 识物</div>
        </div>
      </header>

      <section className="section-card">
        <div className="section-header">
          <div className="section-title">
            <Sparkles size={16} color="#F28F3B" /> 亲子探险偏好
          </div>
        </div>

        <div className="field-group">
          <label className="field-label" htmlFor="explorer-name">
            小寻宝家昵称（会印在收藏卡上）
          </label>
          <input
            id="explorer-name"
            className="text-input"
            type="text"
            value={settings.explorerName}
            maxLength={16}
            placeholder="如：乐乐小船长"
            onChange={(e) => patch({ explorerName: e.target.value })}
          />
        </div>

        <div className="toggle-row">
          <div>
            <div style={{ fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Volume2 size={15} color="#1F8A8C" /> 鉴宝音效与礼花提示音
            </div>
            <div className="field-hint">离线合成清脆音效，抽到 SSR/UR 更有仪式感</div>
          </div>
          <button
            type="button"
            className={`switch-btn ${settings.soundEnabled ? 'on' : ''}`}
            aria-label="切换音效"
            onClick={() => patch({ soundEnabled: !settings.soundEnabled })}
          >
            <span className="switch-knob" />
          </button>
        </div>

        <div className="toggle-row">
          <div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>
              🍀 亲子幸运加倍模式
            </div>
            <div className="field-hint">
              小幅提高稀有度评分，适合哄娃开心（关闭则按自然梯度严格评定）
            </div>
          </div>
          <button
            type="button"
            className={`switch-btn ${settings.luckBoost ? 'on' : ''}`}
            aria-label="切换亲子幸运加倍"
            onClick={() => patch({ luckBoost: !settings.luckBoost })}
          >
            <span className="switch-knob" />
          </button>
        </div>
      </section>

      <section className="section-card">
        <div className="section-header">
          <div className="section-title">
            <Wand2 size={16} color="#7C3AED" /> AI 视觉精准识物（可选）
          </div>
        </div>

        <div className="toggle-row" style={{ paddingTop: 0 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>启用 AI 大模型看图鉴宝</div>
            <div className="field-hint">
              关闭或海边无网时，自动使用内置「离线光影特征引擎」，零费用随时可玩
            </div>
          </div>
          <button
            type="button"
            className={`switch-btn ${settings.aiEnabled ? 'on' : ''}`}
            aria-label="切换 AI 增强"
            onClick={() => patch({ aiEnabled: !settings.aiEnabled })}
          >
            <span className="switch-knob" />
          </button>
        </div>

        {settings.aiEnabled && (
          <div style={{ marginTop: 12 }}>
            <div className="field-label">快捷服务商预设（点击自动填地址与模型）</div>
            <div className="preset-grid">
              {AI_PROVIDER_PRESETS.map((preset) => {
                const isSelected =
                  settings.aiBaseUrl === preset.baseUrl &&
                  settings.aiModel === preset.model;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    className={`preset-card ${isSelected ? 'active' : ''}`}
                    onClick={() => {
                      patch({
                        aiProtocol: preset.protocol,
                        aiBaseUrl: preset.baseUrl,
                        aiModel: preset.model,
                      });
                      onToast(`已填入 ${preset.label} 预设`);
                    }}
                  >
                    <div className="preset-name">{preset.label}</div>
                    <div className="preset-hint">{preset.hint}</div>
                  </button>
                );
              })}
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="ai-protocol">
                接口协议
              </label>
              <select
                id="ai-protocol"
                className="select-input"
                value={settings.aiProtocol}
                onChange={(e) =>
                  patch({ aiProtocol: e.target.value as AiApiProtocol })
                }
              >
                <option value="openai">OpenAI 兼容格式（智谱/通义/豆包/OpenAI）</option>
                <option value="gemini">Google Gemini 原生格式</option>
              </select>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="ai-base-url">
                API Base URL
              </label>
              <input
                id="ai-base-url"
                className="text-input"
                type="url"
                value={settings.aiBaseUrl}
                onChange={(e) => patch({ aiBaseUrl: e.target.value })}
                placeholder="https://open.bigmodel.cn/api/paas/v4"
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="ai-model">
                视觉模型名称
              </label>
              <input
                id="ai-model"
                className="text-input"
                type="text"
                value={settings.aiModel}
                onChange={(e) => patch({ aiModel: e.target.value })}
                placeholder="glm-4v-flash / qwen-vl-plus / gemini-2.5-flash"
              />
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="ai-key">
                API Key
              </label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  id="ai-key"
                  className="text-input"
                  type={showKey ? 'text' : 'password'}
                  value={settings.aiApiKey}
                  onChange={(e) => patch({ aiApiKey: e.target.value })}
                  placeholder="粘贴你的 API Key"
                />
                <button
                  type="button"
                  className="icon-circle-btn"
                  style={{ width: 44, height: 44, borderRadius: 12 }}
                  onClick={() => setShowKey((s) => !s)}
                  aria-label="显示或隐藏密钥"
                >
                  {showKey ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <div className="field-hint" style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 6 }}>
                <ShieldCheck size={13} color="#1F8A8C" />
                密钥仅保存在当前手机本地，不会上传到任何第三方中转服务器。
              </div>
            </div>
          </div>
        )}
      </section>

      <section className="section-card">
        <div className="section-header">
          <div className="section-title">📦 本地存储管理</div>
        </div>
        <p style={{ fontSize: 13, color: '#546575', margin: '0 0 12px', lineHeight: 1.5 }}>
          当前手机图鉴已保存 <strong>{treasureCount}</strong> 件宝贝照片与档案（使用本地 IndexedDB 离线存储）。
        </p>
        {!confirmClear ? (
          <button
            type="button"
            className="btn-solid btn-danger-outline"
            style={{ width: '100%' }}
            disabled={treasureCount === 0}
            onClick={() => setConfirmClear(true)}
          >
            <Trash2 size={16} /> 清空全部宝藏图鉴
          </button>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <button
              type="button"
              className="btn-solid btn-outline"
              onClick={() => setConfirmClear(false)}
            >
              取消
            </button>
            <button
              type="button"
              className="btn-solid"
              style={{ background: '#DC2626', color: '#fff' }}
              onClick={() => {
                onClearAll();
                setConfirmClear(false);
              }}
            >
              确认全部清空
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
