import React from 'react';
import { motion } from 'framer-motion';

export default function InputTape({ input, inputIndex, status }) {
  if (!input && input !== '') {
    return null;
  }

  const chars = input.split('');

  return (
    <div className="glass-card p-4">
      <div className="label" style={{ marginBottom: '10px' }}>Input Tape</div>

      <div style={{
        display: 'flex',
        gap: '2px',
        justifyContent: 'center',
        flexWrap: 'wrap',
        position: 'relative',
      }}>
        {chars.length === 0 ? (
          <div style={{
            color: 'var(--color-text-dim)',
            fontSize: '12px',
            fontStyle: 'italic',
            padding: '8px',
          }}>
            ε (empty string)
          </div>
        ) : (
          chars.map((char, idx) => {
            const isActive = idx === inputIndex && status === 'running';
            const isConsumed = idx < inputIndex;

            return (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                {/* Pointer arrow */}
                {isActive && (
                  <motion.div
                    layoutId="tape-pointer"
                    style={{
                      fontSize: '10px',
                      color: 'var(--color-accent)',
                      marginBottom: '2px',
                      fontWeight: 700,
                    }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  >
                    ▼
                  </motion.div>
                )}
                {!isActive && (
                  <div style={{ height: '16px' }} />
                )}

                {/* Character cell */}
                <motion.div
                  animate={{
                    opacity: isConsumed ? 0.3 : 1,
                    scale: isActive ? 1.1 : 1,
                  }}
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                  style={{
                    width: '36px',
                    height: '36px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '16px',
                    fontWeight: 600,
                    borderRadius: '6px',
                    background: isActive
                      ? 'rgba(6, 182, 212, 0.2)'
                      : 'rgba(255, 255, 255, 0.03)',
                    border: isActive
                      ? '1.5px solid var(--color-accent)'
                      : '1px solid var(--color-border)',
                    color: isActive
                      ? 'var(--color-accent)'
                      : isConsumed
                        ? 'var(--color-text-dim)'
                        : 'var(--color-text-primary)',
                    textDecoration: isConsumed ? 'line-through' : 'none',
                  }}
                >
                  {char}
                </motion.div>

                {/* Index */}
                <div style={{
                  fontSize: '9px',
                  color: 'var(--color-text-dim)',
                  marginTop: '2px',
                  fontFamily: 'var(--font-mono)',
                }}>
                  {idx}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
