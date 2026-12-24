import { useState } from 'react'
import { CATEGORIES, QUESTIONS, TICKETS } from '../data/tickets.js'
import Icon from './Icon.jsx'

const DEFAULT = { source: 'all', cat: 'HTML', ticket: 1, count: 10, timer: 20, smart: true }

export default function QuizSetup({ t, preset, last, weakCount, onStart }) {
  const [cfg, setCfg] = useState(() => {
    const c = { ...DEFAULT, ...last, ...preset }
    if (c.source === 'weak' && !weakCount) c.source = 'all'
    return c
  })
  const set = (patch) => setCfg((c) => ({ ...c, ...patch }))

  const poolSize =
    cfg.source === 'cat'
      ? QUESTIONS.filter((q) => q.cat === cfg.cat).length
      : cfg.source === 'ticket'
        ? 5
        : cfg.source === 'weak'
          ? weakCount
          : QUESTIONS.length
  const counts = [5, 10, 20, 0].filter((c) => c === 0 || c < poolSize)
  const count = cfg.count && cfg.count < poolSize ? cfg.count : 0

  return (
    <div className="setup fade-in">
      <div className="setup-hero">
        <div className="setup-shapes" aria-hidden="true">
          <span>▲</span><span>◆</span><span>●</span><span>■</span>
        </div>
        <h2>{t.game}</h2>
        <p>{t.modeGameText}</p>
      </div>

      <div className="setup-card">
        <div className="field">
          <label>{t.source}</label>
          <div className="seg">
            {[
              ['all', t.allTickets],
              ['cat', t.byCategory],
              ['ticket', t.byTicket],
              ...(weakCount ? [['weak', `${t.weakSource} (${weakCount})`]] : []),
            ].map(([v, label]) => (
              <button key={v} className={cfg.source === v ? 'active' : ''} onClick={() => set({ source: v })}>
                {label}
              </button>
            ))}
          </div>
        </div>

        {cfg.source === 'cat' && (
          <div className="field slide-in">
            <div className="filters">
              {CATEGORIES.map((c) => (
                <button key={c} className={`filter ${cfg.cat === c ? 'active' : ''}`} onClick={() => set({ cat: c })}>
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

        {cfg.source === 'ticket' && (
          <div className="field slide-in">
            <div className="num-grid">
              {TICKETS.map((tk) => (
                <button
                  key={tk.num}
                  className={cfg.ticket === tk.num ? 'active' : ''}
                  onClick={() => set({ ticket: tk.num })}
                >
                  {tk.num}
                </button>
              ))}
            </div>
          </div>
        )}

        {cfg.source !== 'ticket' && (
          <div className="field">
            <label>{t.count}</label>
            <div className="seg">
              {counts.map((c) => (
                <button key={c} className={count === c ? 'active' : ''} onClick={() => set({ count: c })}>
                  {c === 0 ? `${t.all} (${poolSize})` : c}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="field">
          <label>{t.timer}</label>
          <div className="seg">
            {[10, 20, 30, 0].map((s) => (
              <button key={s} className={cfg.timer === s ? 'active' : ''} onClick={() => set({ timer: s })}>
                {s === 0 ? t.noTimer : `${s} ${t.sec}`}
              </button>
            ))}
          </div>
        </div>

        {cfg.source !== 'ticket' && cfg.source !== 'weak' && (
          <label className={`switch-row ${cfg.smart ? 'on' : ''}`}>
            <input type="checkbox" checked={cfg.smart} onChange={(e) => set({ smart: e.target.checked })} />
            <span className="switch" aria-hidden="true"><span /></span>
            <span className="switch-text">
              <strong className="smart-title"><Icon name="sparkles" size={16} /> {t.smart}</strong>
              <small>{t.smartText}</small>
            </span>
          </label>
        )}

        <button
          className="btn btn-red btn-xl btn-block pulse"
          onClick={() => onStart({ ...cfg, count: cfg.source === 'ticket' ? 0 : count })}
        >
          <Icon name="play" size={20} /> {t.go}
        </button>
      </div>
    </div>
  )
}
