/**
 * NPDASimulator.js
 * Non-deterministic PDA simulator using BFS over configurations.
 *
 * Key design decisions:
 * - Visited set (JSON.stringify config) to prevent ε-cycle infinite loops
 * - Max step limit (1000) as secondary safety net
 * - Same epsilon priority & stack underflow guards as DPDA
 * - Accept if ANY configuration reaches acceptance
 */

import { EPSILON } from './PDAParser.js';
import { checkAcceptance } from './Acceptance.js';

const MAX_STEPS = 1000;

/**
 * A single NPDA configuration (branch).
 */
class NPDAConfig {
  constructor(state, inputIndex, stack) {
    this.state = state;
    this.inputIndex = inputIndex;
    this.stack = [...stack];
  }

  getKey() {
    return JSON.stringify([this.state, this.inputIndex, [...this.stack]]);
  }

  getStackTop() {
    return this.stack.length > 0 ? this.stack[this.stack.length - 1] : null;
  }

  clone() {
    return new NPDAConfig(this.state, this.inputIndex, [...this.stack]);
  }
}

export class NPDASimulator {
  /**
   * @param {Object} config - parsed PDA configuration
   * @param {string} input - input string
   * @param {'finalState'|'emptyStack'|'both'} acceptanceMode
   */
  constructor(config, input, acceptanceMode = 'finalState') {
    this.config = config;
    this.acceptanceMode = acceptanceMode;
    this.reset(input);
  }

  reset(input) {
    this.input = input;
    this.configurations = [
      new NPDAConfig(this.config.startState, 0, [this.config.initialStackSymbol]),
    ];
    this.visited = new Set();
    this.visited.add(this.configurations[0].getKey());
    this.status = 'running';
    this.stepCount = 0;
    this.appliedTransition = null;
    this.reason = '';
    this.activeConfigIndex = 0;
  }

  /**
   * Get the "primary" configuration for display purposes (first active one).
   */
  getSnapshot() {
    const primary = this.configurations[0] || {
      state: this.config.startState,
      inputIndex: this.input.length,
      stack: [],
    };

    return {
      state: primary.state,
      remaining: this.input.slice(primary.inputIndex),
      stack: [...primary.stack],
      status: this.status,
      inputIndex: primary.inputIndex,
      appliedTransition: this.appliedTransition,
      stepCount: this.stepCount,
      reason: this.reason,
      branchCount: this.configurations.length,
    };
  }

  formatTransition(fromState, inputSym, stackTop, toState, pushStr) {
    return `(${fromState}, ${inputSym}, ${stackTop}) → (${toState}, ${pushStr})`;
  }

  /**
   * Execute one BFS level — expand all current configurations by one step.
   */
  step() {
    if (this.status !== 'running') {
      return this.getSnapshot();
    }

    if (this.stepCount >= MAX_STEPS) {
      this.status = 'rejected';
      this.reason = `Rejected: max steps (${MAX_STEPS}) exceeded`;
      return this.getSnapshot();
    }

    this.stepCount++;

    const nextConfigs = [];
    let anyTransitionFound = false;
    let lastTransition = null;

    for (const cfg of this.configurations) {
      const stackTop = cfg.getStackTop();
      const currentInput =
        cfg.inputIndex < this.input.length ? this.input[cfg.inputIndex] : null;

      // Stack underflow — this branch dies
      if (stackTop === null) {
        // Check acceptance for empty stack
        if (cfg.inputIndex >= this.input.length) {
          const accepted = checkAcceptance(
            cfg.state,
            cfg.stack,
            this.config.acceptStates,
            this.acceptanceMode
          );
          if (accepted) {
            this.status = 'accepted';
            this.reason = 'Accepted';
            this.configurations = [cfg];
            return this.getSnapshot();
          }
        }
        continue; // branch dies
      }

      let branchTransitions = [];

      // 1. Input-consuming transitions
      if (currentInput !== null) {
        const key = `${cfg.state},${currentInput},${stackTop}`;
        const candidates = this.config.transitions[key] || [];
        for (const [nextState, pushString] of candidates) {
          branchTransitions.push({
            nextState,
            pushString,
            consumeInput: true,
            inputSym: currentInput,
          });
        }
      }

      // 2. Epsilon transitions (always checked for NPDA — both can fire)
      const epsilonKey = `${cfg.state},${EPSILON},${stackTop}`;
      const epsilonCandidates = this.config.transitions[epsilonKey] || [];
      for (const [nextState, pushString] of epsilonCandidates) {
        branchTransitions.push({
          nextState,
          pushString,
          consumeInput: false,
          inputSym: EPSILON,
        });
      }

      if (branchTransitions.length === 0) {
        // No transitions — check acceptance if input consumed
        if (cfg.inputIndex >= this.input.length) {
          const accepted = checkAcceptance(
            cfg.state,
            cfg.stack,
            this.config.acceptStates,
            this.acceptanceMode
          );
          if (accepted) {
            this.status = 'accepted';
            this.reason = 'Accepted';
            this.configurations = [cfg];
            return this.getSnapshot();
          }
        }
        continue; // branch dies
      }

      anyTransitionFound = true;

      for (const tr of branchTransitions) {
        const newCfg = cfg.clone();

        // Pop
        newCfg.stack.pop();

        // Push in reverse
        if (tr.pushString !== EPSILON) {
          for (let i = tr.pushString.length - 1; i >= 0; i--) {
            newCfg.stack.push(tr.pushString[i]);
          }
        }

        newCfg.state = tr.nextState;
        if (tr.consumeInput) {
          newCfg.inputIndex++;
        }

        // Duplicate configuration elimination
        const key = newCfg.getKey();
        if (!this.visited.has(key)) {
          this.visited.add(key);
          nextConfigs.push(newCfg);

          // Check immediate acceptance
          if (newCfg.inputIndex >= this.input.length) {
            const hasEpsilon = newCfg.getStackTop()
              ? this.config.transitions[`${newCfg.state},${EPSILON},${newCfg.getStackTop()}`]
              : null;

            if (!hasEpsilon) {
              const accepted = checkAcceptance(
                newCfg.state,
                newCfg.stack,
                this.config.acceptStates,
                this.acceptanceMode
              );
              if (accepted) {
                this.status = 'accepted';
                this.reason = 'Accepted';
                this.configurations = [newCfg];
                lastTransition = this.formatTransition(
                  cfg.state, tr.inputSym, stackTop, tr.nextState, tr.pushString
                );
                this.appliedTransition = lastTransition;
                return this.getSnapshot();
              }
            }
          }
        }

        lastTransition = this.formatTransition(
          cfg.state, tr.inputSym, stackTop, tr.nextState, tr.pushString
        );
      }
    }

    this.appliedTransition = lastTransition;

    if (nextConfigs.length === 0) {
      // All branches dead
      this.status = anyTransitionFound ? 'rejected' : 'stuck';
      this.reason = anyTransitionFound
        ? 'Rejected: all branches exhausted'
        : 'Stuck: no valid transitions';
      return this.getSnapshot();
    }

    this.configurations = nextConfigs;
    return this.getSnapshot();
  }
}
