import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function StackView({ stack }) {
  // Stack displayed top-to-bottom: last element is on top
  const displayStack = stack ? [...stack].reverse() : [];

  return (
    <div className="glass-card p-4" style={{ display: 'flex', flexDirection: 'column', minWidth: '100px' }}>
      <div className="label" style={{ textAlign: 'center', marginBottom: '8px' }}>Stack</div>

      {/* Top indicator */}
      {displayStack.length > 0 && (
        <div style={{
          textAlign: 'center',
          fontSize: '10px',
          color: 'var(--color-accent)',
          fontWeight: 600,
          letterSpacing: '0.1em',
          marginBottom: '4px',
        }}>
          ▼ TOP
        </div>
      )}

      {/* Stack contents */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '3px',
        alignItems: 'center',
        flex: 1,
        minHeight: '120px',
        justifyContent: displayStack.length === 0 ? 'center' : 'flex-start',
      }}>
        <AnimatePresence mode="popLayout">
          {displayStack.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                color: 'var(--color-text-dim)',
                fontSize: '12px',
                fontStyle: 'italic',
              }}
            >
              empty
            </motion.div>
          ) : (
            displayStack.map((symbol, idx) => (
              <motion.div
                key={`${symbol}-${stack.length}-${idx}`}
                initial={{ opacity: 0, y: -20, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -15, scale: 0.8 }}
                transition={{
                  type: 'spring',
                  stiffness: 400,
                  damping: 25,
                  delay: idx === 0 ? 0 : 0,
                }}
                style={{
                  width: '52px',
                  padding: '6px 0',
                  textAlign: 'center',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '15px',
                  fontWeight: 600,
                  borderRadius: '6px',
                  background: idx === 0
                    ? 'rgba(6, 182, 212, 0.15)'
                    : 'rgba(255, 255, 255, 0.04)',
                  border: idx === 0
                    ? '1px solid rgba(6, 182, 212, 0.4)'
                    : '1px solid var(--color-border)',
                  color: idx === 0
                    ? 'var(--color-accent)'
                    : 'var(--color-text-secondary)',
                }}
              >
                {symbol}
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      {/* Bottom indicator */}
      {displayStack.length > 0 && (
        <div style={{
          textAlign: 'center',
          fontSize: '10px',
          color: 'var(--color-text-dim)',
          fontWeight: 500,
          letterSpacing: '0.1em',
          marginTop: '4px',
        }}>
          BOTTOM ▲
        </div>
      )}
    </div>
  );
}
