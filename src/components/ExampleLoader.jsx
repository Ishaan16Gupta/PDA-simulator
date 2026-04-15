import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const EXAMPLES = [
  {
    name: 'aⁿbⁿ',
    description: 'Equal a\'s and b\'s',
    config: {
      states: 'q0,q1,q2',
      inputAlphabet: 'a,b',
      stackAlphabet: 'A,Z',
      startState: 'q0',
      acceptStates: 'q2',
      initialStackSymbol: 'Z',
      transitions: `(q0,a,Z)->(q0,AZ)\n(q0,a,A)->(q0,AA)\n(q0,b,A)->(q1,ε)\n(q1,b,A)->(q1,ε)\n(q1,ε,Z)->(q2,Z)`,
      inputString: 'aabb',
      acceptanceMode: 'finalState',
      isNPDA: false,
    },
  },
  {
    name: '( )',
    description: 'Balanced parentheses',
    config: {
      states: 'q0,q1',
      inputAlphabet: '(,)',
      stackAlphabet: 'X,Z',
      startState: 'q0',
      acceptStates: 'q1',
      initialStackSymbol: 'Z',
      transitions: `(q0,(,Z)->(q0,XZ)\n(q0,(,X)->(q0,XX)\n(q0,),X)->(q0,ε)\n(q0,ε,Z)->(q1,Z)`,
      inputString: '(())',
      acceptanceMode: 'finalState',
      isNPDA: false,
    },
  },
];

export default function ExampleLoader({ onLoadExample }) {
  const [hoveredIdx, setHoveredIdx] = useState(null);

  return (
    <div className="glass-card p-4">
      <div className="label mb-3">Quick Examples</div>
      <div style={{ display: 'flex', gap: '8px' }}>
        {EXAMPLES.map((example, idx) => (
          <motion.button
            key={idx}
            className="btn btn-ghost"
            style={{
              flex: 1,
              flexDirection: 'column',
              padding: '12px',
              gap: '4px',
            }}
            onMouseEnter={() => setHoveredIdx(idx)}
            onMouseLeave={() => setHoveredIdx(null)}
            onClick={() => onLoadExample(example.config)}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <span style={{ fontSize: '18px', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
              {example.name}
            </span>
            <span style={{ fontSize: '11px', color: 'var(--color-text-dim)' }}>
              {example.description}
            </span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
