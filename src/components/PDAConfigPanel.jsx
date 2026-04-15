import React, { useState } from 'react';
import { motion } from 'framer-motion';

export default function PDAConfigPanel({
  formData,
  setFormData,
  onLoadPDA,
  errors,
  isLoaded,
}) {
  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="glass-card p-5" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <h2 style={{
        fontSize: '16px',
        fontWeight: 600,
        background: 'linear-gradient(135deg, var(--color-accent), var(--color-accent-secondary))',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        margin: 0,
      }}>
        PDA Configuration
      </h2>

      {/* States */}
      <div>
        <label className="label">States (comma-separated)</label>
        <input
          className="input-field"
          placeholder="q0,q1,q2"
          value={formData.states}
          onChange={(e) => handleChange('states', e.target.value)}
        />
      </div>

      {/* Input Alphabet */}
      <div>
        <label className="label">Input Alphabet</label>
        <input
          className="input-field"
          placeholder="a,b"
          value={formData.inputAlphabet}
          onChange={(e) => handleChange('inputAlphabet', e.target.value)}
        />
      </div>

      {/* Stack Alphabet */}
      <div>
        <label className="label">Stack Alphabet</label>
        <input
          className="input-field"
          placeholder="A,Z"
          value={formData.stackAlphabet}
          onChange={(e) => handleChange('stackAlphabet', e.target.value)}
        />
      </div>

      {/* Start State + Accept States */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        <div>
          <label className="label">Start State</label>
          <input
            className="input-field"
            placeholder="q0"
            value={formData.startState}
            onChange={(e) => handleChange('startState', e.target.value)}
          />
        </div>
        <div>
          <label className="label">Accept States</label>
          <input
            className="input-field"
            placeholder="q2"
            value={formData.acceptStates}
            onChange={(e) => handleChange('acceptStates', e.target.value)}
          />
        </div>
      </div>

      {/* Initial Stack Symbol */}
      <div>
        <label className="label">Initial Stack Symbol</label>
        <input
          className="input-field"
          placeholder="Z"
          value={formData.initialStackSymbol}
          onChange={(e) => handleChange('initialStackSymbol', e.target.value)}
        />
      </div>

      {/* Transitions */}
      <div>
        <label className="label">Transitions</label>
        <textarea
          className="input-field"
          placeholder={`(q0,a,Z)->(q0,AZ)\n(q0,b,A)->(q1,ε)`}
          value={formData.transitions}
          onChange={(e) => handleChange('transitions', e.target.value)}
          rows={6}
        />
      </div>

      {/* Acceptance Mode */}
      <div>
        <label className="label">Acceptance Mode</label>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {['finalState', 'emptyStack', 'both'].map((mode) => (
            <motion.button
              key={mode}
              className={`btn btn-sm ${formData.acceptanceMode === mode ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => handleChange('acceptanceMode', mode)}
              whileTap={{ scale: 0.95 }}
            >
              {mode === 'finalState' ? 'Final State' : mode === 'emptyStack' ? 'Empty Stack' : 'Both'}
            </motion.button>
          ))}
        </div>
      </div>

      {/* DPDA / NPDA Toggle */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <label className="label" style={{ margin: 0 }}>Mode</label>
        <motion.button
          className={`btn btn-sm ${!formData.isNPDA ? 'btn-primary' : 'btn-ghost'}`}
          onClick={() => handleChange('isNPDA', false)}
          whileTap={{ scale: 0.95 }}
        >
          DPDA
        </motion.button>
        <motion.button
          className={`btn btn-sm ${formData.isNPDA ? 'btn-primary' : 'btn-ghost'}`}
          onClick={() => handleChange('isNPDA', true)}
          whileTap={{ scale: 0.95 }}
        >
          NPDA
        </motion.button>
      </div>

      {/* Input String */}
      <div>
        <label className="label">Input String</label>
        <input
          className="input-field"
          placeholder="aabb"
          value={formData.inputString}
          onChange={(e) => handleChange('inputString', e.target.value)}
          style={{ fontFamily: 'var(--font-mono)', letterSpacing: '2px' }}
        />
      </div>

      {/* Load PDA Button */}
      <motion.button
        className="btn btn-primary"
        style={{ width: '100%', padding: '10px', fontSize: '14px' }}
        onClick={onLoadPDA}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
      >
        {isLoaded ? '↺ Reload PDA' : '▶ Load PDA'}
      </motion.button>

      {/* Errors */}
      {errors.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          style={{
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '8px',
            padding: '10px 12px',
          }}
        >
          {errors.map((err, i) => (
            <p key={i} style={{
              margin: '2px 0',
              fontSize: '12px',
              color: 'var(--color-error)',
              fontFamily: 'var(--font-mono)',
            }}>
              {err}
            </p>
          ))}
        </motion.div>
      )}
    </div>
  );
}
