import React from 'react';
import { motion } from 'framer-motion';

export default function Controls({
  onStep,
  onRun,
  onPause,
  onReset,
  isRunning,
  isLoaded,
  isFinished,
  speed,
  onSpeedChange,
}) {
  return (
    <div className="glass-card p-4">
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
        {/* Step */}
        <motion.button
          className="btn btn-primary"
          onClick={onStep}
          disabled={!isLoaded || isRunning || isFinished}
          whileTap={{ scale: 0.95 }}
          title="Execute one step"
        >
          ⏭ Step
        </motion.button>

        {/* Run / Pause */}
        {!isRunning ? (
          <motion.button
            className="btn btn-primary"
            onClick={onRun}
            disabled={!isLoaded || isFinished}
            whileTap={{ scale: 0.95 }}
            title="Auto-play simulation"
          >
            ▶ Run
          </motion.button>
        ) : (
          <motion.button
            className="btn btn-ghost"
            onClick={onPause}
            whileTap={{ scale: 0.95 }}
            title="Pause auto-play"
            style={{ borderColor: 'rgba(245, 158, 11, 0.4)', color: 'var(--color-warning)' }}
          >
            ⏸ Pause
          </motion.button>
        )}

        {/* Reset */}
        <motion.button
          className="btn btn-ghost"
          onClick={onReset}
          disabled={!isLoaded}
          whileTap={{ scale: 0.95 }}
          title="Reset simulation"
        >
          ↺ Reset
        </motion.button>

        {/* Speed slider */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginLeft: 'auto',
        }}>
          <span style={{ fontSize: '11px', color: 'var(--color-text-dim)', whiteSpace: 'nowrap' }}>
            Speed
          </span>
          <input
            type="range"
            min={100}
            max={2000}
            step={100}
            value={2100 - speed}
            onChange={(e) => onSpeedChange(2100 - Number(e.target.value))}
            style={{
              width: '80px',
              accentColor: 'var(--color-accent)',
              cursor: 'pointer',
            }}
          />
          <span style={{
            fontSize: '10px',
            color: 'var(--color-text-dim)',
            fontFamily: 'var(--font-mono)',
            minWidth: '40px',
          }}>
            {speed}ms
          </span>
        </div>
      </div>
    </div>
  );
}
