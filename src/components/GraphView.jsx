import React, { useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MarkerType,
  Handle,
  Position,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

/**
 * Custom node component for PDA states.
 * Self-loop transitions are shown as a label above the node.
 */
function StateNode({ data }) {
  const isActive = data.isActive;
  const isAccept = data.isAccept;
  const status = data.status;

  let glowClass = '';
  if (isActive) {
    if (status === 'accepted') glowClass = 'glow-green';
    else if (status === 'rejected') glowClass = 'glow-red';
    else if (status === 'stuck') glowClass = 'glow-amber';
    else glowClass = 'glow-cyan';
  }

  let borderColor = 'rgba(255,255,255,0.15)';
  if (isActive) {
    if (status === 'accepted') borderColor = 'var(--color-success)';
    else if (status === 'rejected') borderColor = 'var(--color-error)';
    else if (status === 'stuck') borderColor = 'var(--color-warning)';
    else borderColor = 'var(--color-accent)';
  }

  const handleStyle = { opacity: 0, width: 6, height: 6 };

  return (
    <div style={{ width: 64, height: 64, position: 'relative', overflow: 'visible' }}>
      {/* Self-loop labels floating above — overflow:visible lets them render outside the fixed-size box */}
      {data.selfLoopLabels && data.selfLoopLabels.length > 0 && (
        <div
          style={{
            position: 'absolute',
            bottom: '100%',
            left: '50%',
            transform: 'translateX(-50%)',
            marginBottom: '8px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '2px',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
          }}
        >
          {data.selfLoopLabels.map((label, i) => (
            <div
              key={i}
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                color: data.selfLoopActive ? 'var(--color-accent)' : 'var(--color-text-secondary)',
                background: 'var(--color-bg-primary)',
                padding: '2px 6px',
                borderRadius: '3px',
                border: `1px solid ${data.selfLoopActive ? 'rgba(6,182,212,0.3)' : 'var(--color-border)'}`,
              }}
            >
              ↻ {label}
            </div>
          ))}
        </div>
      )}

      {/* Start arrow */}
      {data.isStart && (
        <div
          style={{
            position: 'absolute',
            left: -22,
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--color-accent)',
            fontSize: '14px',
            pointerEvents: 'none',
          }}
        >
          ▶
        </div>
      )}

      {/* Circle node */}
      <div
        className={glowClass}
        style={{
          width: 64,
          height: 64,
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: isActive
            ? 'rgba(6, 182, 212, 0.12)'
            : 'rgba(255, 255, 255, 0.04)',
          border: `2px solid ${borderColor}`,
          outline: isAccept ? `2px solid ${borderColor}` : 'none',
          outlineOffset: '3px',
          transition: 'all 0.3s ease',
          cursor: 'default',
        }}
      >
        {/* Handles for edges between different nodes */}
        <Handle id="src-right" type="source" position={Position.Right} style={handleStyle} />
        <Handle id="tgt-left" type="target" position={Position.Left} style={handleStyle} />

        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 14,
            fontWeight: 600,
            color: isActive ? 'var(--color-text-primary)' : 'var(--color-text-secondary)',
          }}
        >
          {data.label}
        </span>
      </div>
    </div>
  );
}

const nodeTypes = { stateNode: StateNode };

/**
 * Build React Flow nodes and edges from PDA config.
 */
function buildGraph(pdaConfig, currentState, status, activeTransition) {
  if (!pdaConfig) return { nodes: [], edges: [] };

  // Parse active transition for highlighting
  let activeSrc = null, activeTgt = null;
  if (activeTransition) {
    const matchSrc = activeTransition.match(/^\(([^,]+),/);
    const matchTgt = activeTransition.match(/→\s*\(([^,]+),/);
    activeSrc = matchSrc ? matchSrc[1].trim() : null;
    activeTgt = matchTgt ? matchTgt[1].trim() : null;
  }

  const stateArr = Array.from(pdaConfig.states);
  const nodeCount = stateArr.length;

  // Collect self-loop labels per state
  const selfLoops = {};
  const normalEdgeMap = {};

  for (const [key, targets] of Object.entries(pdaConfig.transitions)) {
    const parts = key.split(',');
    const fromState = parts[0];
    const inputSym = parts[1];
    const stackTop = parts[2];

    for (const [toState, pushStr] of targets) {
      const labelPart = `${inputSym}, ${stackTop} → ${pushStr}`;

      if (fromState === toState) {
        // Self-loop
        if (!selfLoops[fromState]) selfLoops[fromState] = [];
        selfLoops[fromState].push(labelPart);
      } else {
        // Normal edge
        const edgeKey = `${fromState}→${toState}`;
        if (!normalEdgeMap[edgeKey]) {
          normalEdgeMap[edgeKey] = { from: fromState, to: toState, labels: [] };
        }
        normalEdgeMap[edgeKey].labels.push(labelPart);
      }
    }
  }

  // Build nodes with self-loop info embedded
  const nodes = stateArr.map((state, i) => {
    const selfLoopActive = activeSrc === state && activeTgt === state;

    return {
      id: state,
      type: 'stateNode',
      position: {
        x: i * 200 + 60,
        y: 120,
      },
      measured: { width: 64, height: 64 },
      data: {
        label: state,
        isActive: state === currentState,
        isAccept: pdaConfig.acceptStates.has(state),
        isStart: state === pdaConfig.startState,
        status: state === currentState ? status : 'running',
        selfLoopLabels: selfLoops[state] || null,
        selfLoopActive,
      },
      draggable: true,
    };
  });

  // Build edges (excluding self-loops)
  const edges = Object.entries(normalEdgeMap).map(([edgeKey, { from, to, labels }], i) => {
    const label = labels.join('\n');
    const isActive = activeSrc === from && activeTgt === to;

    return {
      id: `edge-${i}`,
      source: from,
      target: to,
      sourceHandle: 'src-right',
      targetHandle: 'tgt-left',
      label,
      style: {
        stroke: isActive ? 'var(--color-accent)' : 'rgba(255, 255, 255, 0.2)',
        strokeWidth: isActive ? 2.5 : 1.5,
      },
      labelStyle: {
        fill: isActive ? 'var(--color-accent)' : 'var(--color-text-secondary)',
        fontSize: 10,
        fontFamily: 'var(--font-mono)',
      },
      labelBgStyle: {
        fill: 'var(--color-bg-primary)',
        opacity: 0.9,
      },
      labelBgPadding: [6, 4],
      labelBgBorderRadius: 4,
      markerEnd: {
        type: MarkerType.ArrowClosed,
        width: 14,
        height: 14,
        color: isActive ? 'var(--color-accent)' : 'rgba(255, 255, 255, 0.3)',
      },
      animated: isActive,
    };
  });

  return { nodes, edges };
}

export default function GraphView({ pdaConfig, currentState, status, activeTransition }) {
  const { nodes, edges } = useMemo(
    () => buildGraph(pdaConfig, currentState, status, activeTransition),
    [pdaConfig, currentState, status, activeTransition]
  );

  if (!pdaConfig) {
    return (
      <div
        className="glass-card"
        style={{
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          gap: '8px',
          minHeight: '300px',
        }}
      >
        <span style={{ fontSize: '32px', opacity: 0.3 }}>⚙</span>
        <span style={{ color: 'var(--color-text-dim)', fontSize: '13px' }}>
          Load a PDA to see the state diagram
        </span>
      </div>
    );
  }

  return (
    <div className="glass-card" style={{ height: '100%', minHeight: '300px', overflow: 'hidden', borderRadius: '16px' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.4 }}
        proOptions={{ hideAttribution: true }}
        nodesDraggable={true}
        nodesConnectable={false}
        elementsSelectable={false}
        panOnDrag
        zoomOnScroll
        minZoom={0.3}
        maxZoom={2}
      >
        <Background
          variant="dots"
          gap={20}
          size={1}
          color="rgba(255, 255, 255, 0.05)"
        />
        <Controls
          showInteractive={false}
          position="bottom-right"
        />
      </ReactFlow>
    </div>
  );
}
