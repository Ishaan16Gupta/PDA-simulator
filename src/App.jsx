import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import PDAConfigPanel from './components/PDAConfigPanel';
import GraphView from './components/GraphView';
import StackView from './components/StackView';
import InputTape from './components/InputTape';
import Controls from './components/Controls';
import SimulationPanel from './components/SimulationPanel';
import ExampleLoader from './components/ExampleLoader';

import { buildPDAConfig, checkDeterminism } from './logic/PDAParser';
import { PDASimulator } from './logic/PDASimulator';
import { NPDASimulator } from './logic/NPDASimulator';

const DEFAULT_FORM = {
  states: '',
  inputAlphabet: '',
  stackAlphabet: '',
  startState: '',
  acceptStates: '',
  initialStackSymbol: 'Z',
  transitions: '',
  inputString: '',
  acceptanceMode: 'finalState',
  isNPDA: false,
};

export default function App() {
  // Form state
  const [formData, setFormData] = useState(DEFAULT_FORM);
  const [errors, setErrors] = useState([]);

  // PDA state
  const [pdaConfig, setPdaConfig] = useState(null);
  const simulatorRef = useRef(null);

  // Simulation state
  const [snapshot, setSnapshot] = useState(null);
  const [history, setHistory] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [speed, setSpeed] = useState(500);
  const intervalRef = useRef(null);

  /**
   * Load and parse the PDA from form data.
   */
  const handleLoadPDA = useCallback(() => {
    // Stop any running simulation
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    const { config, errors: parseErrors } = buildPDAConfig(formData);

    if (parseErrors.length > 0) {
      setErrors(parseErrors);
      setPdaConfig(null);
      setSnapshot(null);
      setHistory([]);
      simulatorRef.current = null;
      return;
    }

    // Check determinism if DPDA mode
    if (!formData.isNPDA) {
      const warnings = checkDeterminism(config.transitions);
      if (warnings.length > 0) {
        setErrors(warnings.map(w => `⚠ ${w} Switch to NPDA mode or fix transitions.`));
        setPdaConfig(null);
        setSnapshot(null);
        setHistory([]);
        simulatorRef.current = null;
        return;
      }
    }

    // Create simulator
    const SimClass = formData.isNPDA ? NPDASimulator : PDASimulator;
    const sim = new SimClass(config, formData.inputString, formData.acceptanceMode);
    simulatorRef.current = sim;

    setPdaConfig(config);
    setErrors([]);
    setSnapshot(sim.getSnapshot());
    setHistory([]);
  }, [formData]);

  /**
   * Execute one simulation step.
   */
  const handleStep = useCallback(() => {
    if (!simulatorRef.current) return;

    const result = simulatorRef.current.step();
    setSnapshot({ ...result });
    setHistory(prev => [...prev, { ...result }]);

    // If simulation ended, stop auto-play
    if (result.status !== 'running') {
      setIsRunning(false);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
  }, []);

  /**
   * Start auto-play.
   */
  const handleRun = useCallback(() => {
    setIsRunning(true);
  }, []);

  /**
   * Pause auto-play.
   */
  const handlePause = useCallback(() => {
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  /**
   * Reset simulation to initial state.
   */
  const handleReset = useCallback(() => {
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    if (simulatorRef.current) {
      simulatorRef.current.reset(formData.inputString);
      setSnapshot(simulatorRef.current.getSnapshot());
      setHistory([]);
    }
  }, [formData.inputString]);

  /**
   * Load prebuilt example — auto-fill everything and immediately parse.
   */
  const handleLoadExample = useCallback((exampleConfig) => {
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    // Set form data
    const newForm = { ...DEFAULT_FORM, ...exampleConfig };
    setFormData(newForm);

    // Immediately parse and load
    const { config, errors: parseErrors } = buildPDAConfig(newForm);
    if (parseErrors.length > 0) {
      setErrors(parseErrors);
      setPdaConfig(null);
      setSnapshot(null);
      setHistory([]);
      simulatorRef.current = null;
      return;
    }

    const SimClass = newForm.isNPDA ? NPDASimulator : PDASimulator;
    const sim = new SimClass(config, newForm.inputString, newForm.acceptanceMode);
    simulatorRef.current = sim;

    setPdaConfig(config);
    setErrors([]);
    setSnapshot(sim.getSnapshot());
    setHistory([]);
  }, []);

  // Auto-play interval effect
  useEffect(() => {
    if (isRunning && simulatorRef.current) {
      intervalRef.current = setInterval(() => {
        const result = simulatorRef.current.step();
        setSnapshot({ ...result });
        setHistory(prev => [...prev, { ...result }]);

        if (result.status !== 'running') {
          setIsRunning(false);
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      }, speed);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isRunning, speed]);

  const isFinished = snapshot && snapshot.status !== 'running';

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--color-bg-primary)',
    }}>
      {/* Header */}
      <header style={{
        padding: '16px 24px',
        borderBottom: '1px solid var(--color-border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        background: 'var(--color-bg-card)',
        backdropFilter: 'blur(20px)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, var(--color-accent), var(--color-accent-secondary))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '16px',
          }}>
            ⚙
          </div>
          <div>
            <h1 style={{
              margin: 0,
              fontSize: '18px',
              fontWeight: 700,
              background: 'linear-gradient(135deg, var(--color-accent), var(--color-accent-secondary))',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
              PDA Simulator
            </h1>
            <p style={{
              margin: 0,
              fontSize: '11px',
              color: 'var(--color-text-dim)',
            }}>
              Interactive Pushdown Automaton Visualization
            </p>
          </div>
        </div>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '11px',
          color: 'var(--color-text-dim)',
        }}>
          {pdaConfig && (
            <span className="status-badge status-running" style={{ fontSize: '10px', padding: '2px 8px' }}>
              {formData.isNPDA ? 'NPDA' : 'DPDA'}
            </span>
          )}
        </div>
      </header>

      {/* Main Content */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '340px 1fr',
        gap: '16px',
        padding: '16px',
        flex: 1,
        minHeight: 0,
        overflow: 'hidden',
      }}>
        {/* Left Panel */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          overflowY: 'auto',
          paddingRight: '4px',
        }}>
          <ExampleLoader onLoadExample={handleLoadExample} />
          <PDAConfigPanel
            formData={formData}
            setFormData={setFormData}
            onLoadPDA={handleLoadPDA}
            errors={errors}
            isLoaded={!!pdaConfig}
          />
        </div>

        {/* Right Panel */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          minHeight: 0,
          overflow: 'hidden',
        }}>
          {/* Graph View */}
          <div style={{ flex: '1 1 300px', minHeight: '250px' }}>
            <GraphView
              pdaConfig={pdaConfig}
              currentState={snapshot?.state}
              status={snapshot?.status || 'running'}
              activeTransition={snapshot?.appliedTransition}
            />
          </div>

          {/* Input Tape */}
          <InputTape
            input={pdaConfig ? formData.inputString : null}
            inputIndex={snapshot?.inputIndex ?? 0}
            status={snapshot?.status || 'running'}
          />

          {/* Controls */}
          <Controls
            onStep={handleStep}
            onRun={handleRun}
            onPause={handlePause}
            onReset={handleReset}
            isRunning={isRunning}
            isLoaded={!!pdaConfig}
            isFinished={isFinished}
            speed={speed}
            onSpeedChange={setSpeed}
          />

          {/* Bottom Row: Stack + Simulation */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '120px 1fr',
            gap: '12px',
            flex: '0 0 auto',
          }}>
            <StackView stack={snapshot?.stack || []} />
            <SimulationPanel snapshot={snapshot} history={history} />
          </div>
        </div>
      </div>
    </div>
  );
}
