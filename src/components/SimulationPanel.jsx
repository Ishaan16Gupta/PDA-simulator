import React, { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

function StatusBadge({ status }) {
  const config = {
    running: { icon: '●', text: 'Running', className: 'status-running', glow: 'glow-cyan' },
    accepted: { icon: '✓', text: 'Accepted', className: 'status-accepted', glow: 'glow-green' },
    rejected: { icon: '✗', text: 'Rejected', className: 'status-rejected', glow: 'glow-red' },
    stuck: { icon: '!', text: 'Stuck', className: 'status-stuck', glow: 'glow-amber' },
  };

  const cfg = config[status] || config.running;

  return (
    <motion.span
      className={`status-badge ${cfg.className}`}
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      key={status}
    >
      <span>{cfg.icon}</span>
      {cfg.text}
    </motion.span>
  );
}

export default function SimulationPanel({ snapshot, history }) {
  const historyRef = useRef(null);

  // Auto-scroll history to bottom
  useEffect(() => {
    if (historyRef.current) {
      historyRef.current.scrollTop = historyRef.current.scrollHeight;
    }
  }, [history]);

  if (!snapshot) {
    return (
      <div className="glass-card p-4" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '200px',
      }}>
        <span style={{ color: 'var(--color-text-dim)', fontSize: '13px' }}>
          Load a PDA and start simulation
        </span>
      </div>
    );
  }

  const stackStr = snapshot.stack.length > 0
    ? snapshot.stack.join('')
    : 'ε';

  return (
    <div className="glass-card p-4" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      {/* Header Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="label" style={{ margin: 0 }}>Simulation</div>
        <StatusBadge status={snapshot.status} />
      </div>

      {/* Current ID (Instantaneous Description) */}
      <div className="glass-card-sm" style={{ padding: '10px 14px' }}>
        <div style={{ fontSize: '10px', color: 'var(--color-text-dim)', marginBottom: '4px' }}>
          Instantaneous Description
        </div>
        <div style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '14px',
          color: 'var(--color-text-primary)',
          fontWeight: 500,
        }}>
          ({snapshot.state}, {snapshot.remaining || 'ε'}, {stackStr})
        </div>
      </div>

      {/* Applied Transition */}
      <AnimatePresence mode="wait">
        {snapshot.appliedTransition && (
          <motion.div
            key={snapshot.appliedTransition + snapshot.stepCount}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="glass-card-sm"
            style={{
              padding: '8px 14px',
              borderColor: 'rgba(6, 182, 212, 0.2)',
            }}
          >
            <div style={{ fontSize: '10px', color: 'var(--color-accent)', marginBottom: '2px', fontWeight: 600 }}>
              Applied Rule
            </div>
            <div style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '13px',
              color: 'var(--color-text-primary)',
            }}>
              {snapshot.appliedTransition}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reason (when finished) */}
      {snapshot.reason && snapshot.status !== 'running' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{
            fontSize: '12px',
            color: snapshot.status === 'accepted' ? 'var(--color-success)' : 'var(--color-error)',
            fontStyle: 'italic',
            padding: '0 2px',
          }}
        >
          {snapshot.reason}
        </motion.div>
      )}

      {/* Step History */}
      <div>
        <div style={{
          fontSize: '10px',
          color: 'var(--color-text-dim)',
          marginBottom: '4px',
          fontWeight: 500,
        }}>
          Step History ({history.length} steps)
        </div>
        <div
          ref={historyRef}
          style={{
            maxHeight: '150px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
          }}
        >
          {history.map((entry, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                gap: '8px',
                fontSize: '11px',
                fontFamily: 'var(--font-mono)',
                padding: '3px 6px',
                borderRadius: '4px',
                background: idx === history.length - 1 ? 'rgba(6, 182, 212, 0.06)' : 'transparent',
              }}
            >
              <span style={{ color: 'var(--color-text-dim)', minWidth: '20px' }}>
                {idx + 1}.
              </span>
              <span style={{ color: 'var(--color-text-secondary)' }}>
                ({entry.state}, {entry.remaining || 'ε'}, {entry.stack.join('') || 'ε'})
              </span>
              {entry.appliedTransition && (
                <span style={{ color: 'var(--color-text-dim)', marginLeft: 'auto', fontSize: '10px' }}>
                  {entry.appliedTransition}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
