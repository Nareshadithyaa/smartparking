'use client'

import { useRef, useState, useEffect, useCallback } from 'react'
import { CarSVG, randomCarColor } from './CarSVG'

const ROWS = 5
const COLS = 5
const LABELS = ['A', 'B', 'C', 'D', 'E']
const ENTRY = { r: 4, c: 0 }

function sid(r, c) { return LABELS[r] + (c + 1) }
function dist(r, c) {
  return Math.sqrt(Math.pow(c - ENTRY.c, 2) + Math.pow(r - ENTRY.r, 2))
}
function sleep(ms) { return new Promise(res => setTimeout(res, ms)) }

function makeSlots() {
  const slots = []
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      slots.push({ r, c, id: sid(r, c), occ: Math.random() < 0.45, color: randomCarColor() })
    }
  }
  while (slots.filter(s => !s.occ).length < 5) {
    slots[Math.floor(Math.random() * slots.length)].occ = false
  }
  return slots
}

const slotBase = {
  borderRadius: 10,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 4,
  minHeight: 72,
  border: '2px solid transparent',
  transition: 'transform 0.15s, box-shadow 0.15s',
  position: 'relative',
}

const slotStyles = {
  empty: { background: '#16423c', borderColor: '#0d6b5e' },
  occ:   { background: '#3b1414', borderColor: '#6b1414' },
  scan:  { background: '#3b3000', borderColor: '#fde047', transform: 'scale(1.05)', boxShadow: '0 0 12px #fde04760' },
  best:  { background: '#0d2b4a', borderColor: '#60a5fa', transform: 'scale(1.08)', boxShadow: '0 0 16px #60a5fa70' },
}

const idColors = {
  empty: '#0d6b5e',
  occ: '#6b1414',
  scan: '#fde047',
  best: '#60a5fa',
}

export default function ParkingGame() {
  const [mode, setMode]           = useState('u')
  const [slots, setSlots]         = useState(() => makeSlots())
  const [slotStates, setSlotStates] = useState({})
  const [busy, setBusy]           = useState(false)
  const [car, setCar]             = useState(null)  // { x, y, color, glow, visible }
  const [statusU, setStatusU]     = useState({ text: '', cls: '' })
  const [statusI, setStatusI]     = useState({ text: '', cls: '' })
  const [resU, setResU]           = useState(null)
  const [resI, setResI]           = useState(null)
  const [uData, setUData]         = useState(null)
  const [iData, setIData]         = useState(null)

  const gridRef = useRef(null)
  const slotRefs = useRef({})

  function getSlotCenter(id) {
    const el = slotRefs.current[id]
    const wrap = gridRef.current
    if (!el || !wrap) return { x: 0, y: 0 }
    const er = el.getBoundingClientRect()
    const wr = wrap.getBoundingClientRect()
    return {
      x: er.left - wr.left + er.width / 2 - 14,
      y: er.top - wr.top + er.height / 2 - 8,
    }
  }

  function resetVis() {
    setSlotStates({})
    setCar(null)
  }

  async function runU() {
    if (busy) return
    setBusy(true)
    setResU(null)
    setUData(null)
    resetVis()
    setStatusU({ text: 'Your car is searching slot by slot…', cls: 'scanning' })
    setCar({ x: 8, y: 48, color: '#fde047', glow: '#fbbf24', visible: true })
    await sleep(200)

    const t0 = Date.now()
    let found = null
    let steps = 0

    for (let i = 0; i < slots.length; i++) {
      const s = slots[i]
      steps++
      const pos = getSlotCenter(s.id)
      setCar(prev => ({ ...prev, x: pos.x, y: pos.y + 40 }))
      setSlotStates(prev => ({ ...prev, [s.id]: 'scan' }))
      await sleep(480)
      if (!s.occ) {
        found = s
        setSlotStates(prev => ({ ...prev, [s.id]: 'best' }))
        break
      } else {
        setSlotStates(prev => ({ ...prev, [s.id]: 'occ' }))
      }
    }

    const ms = Date.now() - t0
    if (found) {
      const data = { slot: found.id, steps, ms }
      setUData(data)
      setStatusU({ text: `Parked at ${found.id} after ${steps} stop${steps > 1 ? 's' : ''}!`, cls: 'done-u' })
      setResU({ id: found.id, sub: `${steps} stop${steps > 1 ? 's' : ''} · ${ms}ms`, steps, ms })
    }
    setBusy(false)
  }

  async function runI() {
    if (busy) return
    setBusy(true)
    setResI(null)
    setIData(null)
    resetVis()
    setStatusI({ text: 'Calculating nearest slot…', cls: 'scanning' })
    setCar({ x: 8, y: 48, color: '#60a5fa', glow: '#3b82f6', visible: true })
    await sleep(300)

    const empties = slots.filter(s => !s.occ)
    let best = null
    let bd = Infinity
    empties.forEach(s => {
      const d = dist(s.r, s.c)
      if (d < bd) { bd = d; best = s }
    })

    if (best) {
      setStatusI({ text: `Driving straight to ${best.id}…`, cls: 'scanning' })
      const pos = getSlotCenter(best.id)
      setCar(prev => ({ ...prev, x: pos.x, y: pos.y + 40 }))
      await sleep(500)
      setSlotStates({ [best.id]: 'best' })
      const ms = 800
      const data = { slot: best.id, dist: bd, ms }
      setIData(data)
      setStatusI({ text: `Parked at ${best.id} instantly!`, cls: 'done-i' })
      setResI({ id: best.id, sub: `Distance ${bd.toFixed(2)} · direct route`, dist: bd, ms })
    }
    setBusy(false)
  }

  function reset() {
    if (busy) return
    setSlots(makeSlots())
    setSlotStates({})
    setCar(null)
    setStatusU({ text: '', cls: '' })
    setStatusI({ text: '', cls: '' })
    setResU(null)
    setResI(null)
    setUData(null)
    setIData(null)
  }

  const showCmp = uData && iData
  const effPct = showCmp ? Math.max(0, Math.round(((uData.steps - 1) / uData.steps) * 100)) : 0

  return (
    <div style={{ padding: '20px 16px', maxWidth: 700, margin: '0 auto' }}>
      {/* Header */}
      <h1 style={{ textAlign: 'center', fontSize: 22, fontWeight: 500, marginBottom: 4 }}>
        Smart Parking Finder
      </h1>
      <p style={{ textAlign: 'center', fontSize: 12, color: '#888', marginBottom: 20 }}>
        Watch your car find a spot in real time
      </p>

      {/* Mode Toggle */}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 18 }}>
        {['u', 'i'].map(m => (
          <button
            key={m}
            onClick={() => setMode(m)}
            style={{
              padding: '9px 22px',
              borderRadius: 99,
              border: mode === m
                ? (m === 'u' ? '1.5px solid #fde047' : '1.5px solid #60a5fa')
                : '1.5px solid #333',
              background: mode === m
                ? (m === 'u' ? '#fde047' : '#60a5fa')
                : '#111',
              color: mode === m
                ? (m === 'u' ? '#713f12' : '#1e3a8a')
                : '#888',
              fontSize: 13,
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all .2s',
            }}
          >
            {m === 'u' ? 'Uninformed' : 'Informed'}
          </button>
        ))}
      </div>

      {/* Parking Lot */}
      <div style={{
        background: '#16213e',
        borderRadius: 16,
        padding: 16,
        marginBottom: 14,
        position: 'relative',
        overflow: 'hidden',
      }}>
        {/* Road */}
        <div style={{
          height: 32,
          background: '#2d2d2d',
          borderRadius: 4,
          marginBottom: 14,
          position: 'relative',
          backgroundImage: 'repeating-linear-gradient(90deg, #fde047 0, #fde047 18px, transparent 18px, transparent 36px)',
          backgroundSize: '36px 2px',
          backgroundPosition: 'center',
          backgroundRepeat: 'repeat-x',
        }} />

        {/* Grid + moving car */}
        <div ref={gridRef} style={{ position: 'relative' }}>
          {car && car.visible && (
            <div style={{
              position: 'absolute',
              left: car.x,
              top: car.y,
              transition: 'left 0.35s cubic-bezier(.4,0,.2,1), top 0.35s cubic-bezier(.4,0,.2,1)',
              zIndex: 10,
              filter: `drop-shadow(0 0 6px ${car.color})`,
              pointerEvents: 'none',
            }}>
              <CarSVG color={car.color} glowColor={car.glow} />
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
            {slots.map(s => {
              const state = slotStates[s.id] || (s.occ ? 'occ' : 'empty')
              return (
                <div
                  key={s.id}
                  id={`slot-${s.id}`}
                  ref={el => { if (el) slotRefs.current[s.id] = el }}
                  style={{ ...slotBase, ...slotStyles[state] }}
                >
                  {s.occ && state !== 'scan' && state !== 'best' && (
                    <CarSVG color={s.color} glowColor="#ef4444" width={36} height={20} />
                  )}
                  <span style={{ fontSize: 10, fontWeight: 600, color: idColors[state] || '#555' }}>
                    {s.id}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Legend */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 12 }}>
          {[
            { cls: 'empty', label: 'Empty', bg: '#16423c', border: '#0d6b5e' },
            { cls: 'occ',   label: 'Taken', bg: '#3b1414', border: '#6b1414' },
            { cls: 'scan',  label: 'Scanning', bg: '#3b3000', border: '#fde047' },
            { cls: 'best',  label: 'Best slot', bg: '#0d2b4a', border: '#60a5fa' },
          ].map(l => (
            <div key={l.cls} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: '#888' }}>
              <div style={{ width: 10, height: 10, borderRadius: 3, background: l.bg, border: `1.5px solid ${l.border}` }} />
              {l.label}
            </div>
          ))}
        </div>
      </div>

      {/* Control Panel */}
      <div style={{
        background: '#0f0f1a',
        border: '1px solid #222',
        borderRadius: 14,
        padding: 18,
        marginBottom: 12,
      }}>
        <p style={{ fontSize: 12, color: '#888', marginBottom: 14, lineHeight: 1.6 }}>
          {mode === 'u'
            ? 'Your car drives through each slot one by one until it finds the first empty space.'
            : 'Your car calculates the nearest free slot instantly and drives straight to it.'}
        </p>
        <button
          onClick={mode === 'u' ? runU : runI}
          disabled={busy}
          style={{
            width: '100%',
            padding: 13,
            borderRadius: 12,
            border: 'none',
            fontSize: 15,
            fontWeight: 600,
            cursor: busy ? 'not-allowed' : 'pointer',
            opacity: busy ? 0.6 : 1,
            transition: 'all .15s',
            background: mode === 'u' ? (busy ? '#f59e0b' : '#fde047') : (busy ? '#3b82f6' : '#60a5fa'),
            color: mode === 'u' ? '#713f12' : '#1e3a8a',
            animation: busy ? (mode === 'u' ? 'pulse-y 1s infinite' : 'pulse-b 1s infinite') : 'none',
          }}
        >
          {busy
            ? (mode === 'u' ? 'Driving…' : 'Computing…')
            : (mode === 'u' ? 'Drive & Search' : 'Smart Drive')}
        </button>
        <button
          onClick={reset}
          disabled={busy}
          style={{
            width: '100%',
            marginTop: 8,
            padding: 8,
            borderRadius: 8,
            border: '1px solid #222',
            background: 'transparent',
            fontSize: 12,
            color: '#555',
            cursor: 'pointer',
          }}
        >
          New parking lot
        </button>

        {/* Status */}
        {(mode === 'u' ? statusU : statusI).text && (
          <div style={{
            marginTop: 12,
            fontSize: 13,
            textAlign: 'center',
            fontWeight: 500,
            color: (mode === 'u' ? statusU : statusI).cls === 'scanning'
              ? '#fde047'
              : (mode === 'u' ? statusU : statusI).cls === 'done-u'
              ? '#4ade80'
              : '#60a5fa',
          }}>
            {(mode === 'u' ? statusU : statusI).text}
          </div>
        )}

        {/* Result */}
        {mode === 'u' && resU && (
          <>
            <div style={{ textAlign: 'center', marginTop: 12 }}>
              <div style={{ fontSize: 40, fontWeight: 500, color: '#fde047', letterSpacing: -2 }}>{resU.id}</div>
              <div style={{ fontSize: 12, color: '#666', marginTop: 2 }}>{resU.sub}</div>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              {[{ label: 'Slots checked', val: resU.steps }, { label: 'Time driven', val: resU.ms + 'ms' }].map(st => (
                <div key={st.label} style={{ flex: 1, background: '#0a0a15', borderRadius: 8, padding: '10px 12px', border: '1px solid #1a1a2e' }}>
                  <div style={{ fontSize: 10, color: '#555', marginBottom: 3 }}>{st.label}</div>
                  <div style={{ fontSize: 18, fontWeight: 500, color: '#ccc' }}>{st.val}</div>
                </div>
              ))}
            </div>
          </>
        )}

        {mode === 'i' && resI && (
          <>
            <div style={{ textAlign: 'center', marginTop: 12 }}>
              <div style={{ fontSize: 40, fontWeight: 500, color: '#60a5fa', letterSpacing: -2 }}>{resI.id}</div>
              <div style={{ fontSize: 12, color: '#666', marginTop: 2 }}>{resI.sub}</div>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              {[{ label: 'Distance', val: resI.dist.toFixed(2) }, { label: 'Time', val: resI.ms + 'ms' }].map(st => (
                <div key={st.label} style={{ flex: 1, background: '#0a0a15', borderRadius: 8, padding: '10px 12px', border: '1px solid #1a1a2e' }}>
                  <div style={{ fontSize: 10, color: '#555', marginBottom: 3 }}>{st.label}</div>
                  <div style={{ fontSize: 18, fontWeight: 500, color: '#ccc' }}>{st.val}</div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Comparison */}
      {showCmp && (
        <div style={{ background: '#0f0f1a', border: '1px solid #222', borderRadius: 14, padding: 18 }}>
          <div style={{ fontSize: 12, color: '#555', marginBottom: 12, textAlign: 'center' }}>Head to head</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div style={{ background: '#0a0a15', borderRadius: 10, padding: 12, border: '1px solid #1a1a2e' }}>
              <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '.8px', color: '#fde047', marginBottom: 8 }}>UNINFORMED</div>
              {[['Slot', uData.slot], ['Steps', uData.steps], ['Time', uData.ms + 'ms']].map(([l, v]) => (
                <div key={l} style={{ fontSize: 12, color: '#555', marginBottom: 3 }}>{l}: <span style={{ color: '#ccc', fontWeight: 500 }}>{v}</span></div>
              ))}
            </div>
            <div style={{ background: '#061a15', borderRadius: 10, padding: 12, border: '1px solid #0d6b5e' }}>
              <div style={{ fontSize: 10, fontWeight: 600, letterSpacing: '.8px', color: '#60a5fa', marginBottom: 8 }}>INFORMED</div>
              {[['Slot', iData.slot], ['Dist', iData.dist.toFixed(2)], ['Time', iData.ms + 'ms']].map(([l, v]) => (
                <div key={l} style={{ fontSize: 12, color: '#555', marginBottom: 3 }}>{l}: <span style={{ color: '#ccc', fontWeight: 500 }}>{v}</span></div>
              ))}
              <span style={{ fontSize: 10, background: '#16423c', color: '#4ade80', padding: '2px 8px', borderRadius: 99, marginTop: 6, display: 'inline-block' }}>Optimal</span>
            </div>
          </div>
          <div style={{ marginTop: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#555', marginBottom: 5 }}>
              <span>Efficiency gain</span>
              <span>{effPct}% fewer stops</span>
            </div>
            <div style={{ height: 4, background: '#1a1a2e', borderRadius: 99, overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${effPct}%`, background: '#60a5fa', borderRadius: 99, transition: 'width .6s' }} />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
