/**
 * PDASimulator.js
 * Deterministic PDA step-by-step simulator.
 *
 * Key design decisions:
 * - Stack underflow guard BEFORE every pop
 * - Epsilon priority: input-consuming first, then ε, then stuck
 * - Acceptance checked ONLY after simulation halts
 * - Returns applied transition string for educational UI display
 */

import { EPSILON } from './PDAParser.js';
import { checkAcceptance } from './Acceptance.js';

export class PDASimulator {
  /**
   * @param {Object} config - parsed PDA configuration from buildPDAConfig
   * @param {string} input - input string to simulate
   * @param {'finalState'|'emptyStack'|'both'} acceptanceMode
   */
  constructor(config, input, acceptanceMode = 'finalState') {
    this.config = config;
    this.acceptanceMode = acceptanceMode;
    this.reset(input);
  }

  /**
   * Reset the simulator to initial configuration.
   * @param {string} input
   */
  reset(input) {
    this.input = input;
    this.inputIndex = 0;
    this.currentState = this.config.startState;
    this.stack = [this.config.initialStackSymbol];
    this.status = 'running'; // running | accepted | rejected | stuck
    this.stepCount = 0;
    this.appliedTransition = null;
    this.reason = '';
  }

  /**
   * Get the remaining input string.
   * @returns {string}
   */
  getRemainingInput() {
    return this.input.slice(this.inputIndex);
  }

  /**
   * Get the current stack top (last element).
   * @returns {string|null}
   */
  getStackTop() {
    return this.stack.length > 0 ? this.stack[this.stack.length - 1] : null;
  }

  /**
   * Get the current instantaneous description.
   * @returns {Object}
   */
  getSnapshot() {
    return {
      state: this.currentState,
      remaining: this.getRemainingInput(),
      stack: [...this.stack],
      status: this.status,
      inputIndex: this.inputIndex,
      appliedTransition: this.appliedTransition,
      stepCount: this.stepCount,
      reason: this.reason,
    };
  }

  /**
   * Format a transition into a human-readable string.
   */
  formatTransition(fromState, inputSym, stackTop, toState, pushStr) {
    return `(${fromState}, ${inputSym}, ${stackTop}) → (${toState}, ${pushStr})`;
  }

  /**
   * Execute one step of the PDA.
   * Priority: input-consuming transition first, then epsilon, then stuck.
   * @returns {Object} snapshot after the step
   */
  step() {
    if (this.status !== 'running') {
      return this.getSnapshot();
    }

    this.stepCount++;

    // Stack underflow protection - check BEFORE any pop attempt
    if (this.stack.length === 0) {
      // No stack top to match → check if input is fully consumed
      if (this.inputIndex >= this.input.length) {
        const accepted = checkAcceptance(
          this.currentState,
          this.stack,
          this.config.acceptStates,
          this.acceptanceMode
        );
        this.status = accepted ? 'accepted' : 'rejected';
        this.reason = accepted ? 'Accepted' : 'Rejected: empty stack, no transitions possible';
      } else {
        this.status = 'rejected';
        this.reason = 'Stack underflow: stack is empty but input remains';
      }
      this.appliedTransition = null;
      return this.getSnapshot();
    }

    const stackTop = this.getStackTop();
    const currentInput = this.inputIndex < this.input.length ? this.input[this.inputIndex] : null;

    // 1. Try input-consuming transition: (state, inputSymbol, stackTop)
    let transition = null;
    let consumeInput = false;

    if (currentInput !== null) {
      const key = `${this.currentState},${currentInput},${stackTop}`;
      const candidates = this.config.transitions[key];
      if (candidates && candidates.length > 0) {
        transition = candidates[0]; // DPDA: take first (should be only one)
        consumeInput = true;
      }
    }

    // 2. If not found → try epsilon transition: (state, ε, stackTop)
    if (!transition) {
      const epsilonKey = `${this.currentState},${EPSILON},${stackTop}`;
      const epsilonCandidates = this.config.transitions[epsilonKey];
      if (epsilonCandidates && epsilonCandidates.length > 0) {
        transition = epsilonCandidates[0];
        consumeInput = false;
      }
    }

    // 3. No transition found → evaluate
    if (!transition) {
      if (this.inputIndex >= this.input.length) {
        // Input fully consumed, no more transitions → evaluate acceptance
        const accepted = checkAcceptance(
          this.currentState,
          this.stack,
          this.config.acceptStates,
          this.acceptanceMode
        );
        this.status = accepted ? 'accepted' : 'rejected';
        this.reason = accepted
          ? 'Accepted'
          : `Rejected: in state ${this.currentState}, not an accept state`;
      } else {
        this.status = 'stuck';
        this.reason = `Stuck: no transition for (${this.currentState}, ${currentInput}, ${stackTop})`;
      }
      this.appliedTransition = null;
      return this.getSnapshot();
    }

    // Apply the transition
    const [nextState, pushString] = transition;
    const inputSym = consumeInput ? currentInput : EPSILON;

    // Format applied transition for UI
    this.appliedTransition = this.formatTransition(
      this.currentState,
      inputSym,
      stackTop,
      nextState,
      pushString
    );

    // Pop stack top
    this.stack.pop();

    // Push new symbols (in reverse so first char ends up on top)
    if (pushString !== EPSILON) {
      for (let i = pushString.length - 1; i >= 0; i--) {
        this.stack.push(pushString[i]);
      }
    }

    // Update state
    this.currentState = nextState;

    // Advance input pointer if we consumed input
    if (consumeInput) {
      this.inputIndex++;
    }

    // Check if we should evaluate acceptance:
    // Input fully consumed AND no epsilon transition available
    if (this.inputIndex >= this.input.length) {
      const stackTopNow = this.getStackTop();
      const hasEpsilon = stackTopNow
        ? this.config.transitions[`${this.currentState},${EPSILON},${stackTopNow}`]
        : null;

      if (!hasEpsilon) {
        const accepted = checkAcceptance(
          this.currentState,
          this.stack,
          this.config.acceptStates,
          this.acceptanceMode
        );
        this.status = accepted ? 'accepted' : 'rejected';
        this.reason = accepted
          ? 'Accepted'
          : `Rejected: in state ${this.currentState}`;
      }
    }

    return this.getSnapshot();
  }
}
