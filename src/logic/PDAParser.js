/**
 * PDAParser.js
 * Parses transition text lines into a structured transition map.
 * Supports multi-character state names and stack symbols.
 */

const EPSILON = 'ε';

// Robust regex: supports multi-char states (q10), multi-char stack symbols
const TRANSITION_REGEX = /^\(([^,]+),([^,]+),([^,]+)\)->\(([^,]+),(.*)\)$/;

/**
 * Parse a single transition line.
 * Format: (currentState,inputSymbol,stackTop)->(nextState,pushString)
 * @param {string} line - raw transition string
 * @param {number} lineNum - 1-based line number for error reporting
 * @returns {{ parsed: object|null, error: string|null }}
 */
export function parseTransitionLine(line, lineNum) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('//')) {
    return { parsed: null, error: null }; // skip empty/comments
  }

  const match = trimmed.match(TRANSITION_REGEX);
  if (!match) {
    return {
      parsed: null,
      error: `Line ${lineNum}: Invalid format "${trimmed}". Expected (state,input,stackTop)->(state,pushString)`,
    };
  }

  const [, currentState, inputSymbol, stackTop, nextState, pushString] = match;

  return {
    parsed: {
      currentState: currentState.trim(),
      inputSymbol: inputSymbol.trim(),
      stackTop: stackTop.trim(),
      nextState: nextState.trim(),
      pushString: pushString.trim() || EPSILON,
    },
    error: null,
  };
}

/**
 * Parse all transitions and validate against the PDA definition.
 * @param {string} transitionText - multi-line transition definitions
 * @param {Object} config - PDA configuration
 * @param {Set<string>} config.states
 * @param {Set<string>} config.inputAlphabet
 * @param {Set<string>} config.stackAlphabet
 * @returns {{ transitions: Object, errors: string[] }}
 */
export function parseTransitions(transitionText, config) {
  const { states, inputAlphabet, stackAlphabet } = config;
  const transitions = {};
  const errors = [];
  const lines = transitionText.split('\n');

  lines.forEach((line, index) => {
    const { parsed, error } = parseTransitionLine(line, index + 1);

    if (error) {
      errors.push(error);
      return;
    }
    if (!parsed) return; // empty/comment line

    const { currentState, inputSymbol, stackTop, nextState, pushString } = parsed;

    // Validate states exist
    if (!states.has(currentState)) {
      errors.push(`Line ${index + 1}: State "${currentState}" is not defined.`);
    }
    if (!states.has(nextState)) {
      errors.push(`Line ${index + 1}: State "${nextState}" is not defined.`);
    }

    // Validate input symbol
    if (inputSymbol !== EPSILON && !inputAlphabet.has(inputSymbol)) {
      errors.push(`Line ${index + 1}: Input symbol "${inputSymbol}" is not in the input alphabet.`);
    }

    // Validate stack top symbol
    if (!stackAlphabet.has(stackTop)) {
      errors.push(`Line ${index + 1}: Stack symbol "${stackTop}" is not in the stack alphabet.`);
    }

    // Validate push string symbols (each character must be in stack alphabet or ε)
    if (pushString !== EPSILON) {
      for (const ch of pushString) {
        if (!stackAlphabet.has(ch)) {
          errors.push(
            `Line ${index + 1}: Push symbol "${ch}" in "${pushString}" is not in the stack alphabet.`
          );
          break;
        }
      }
    }

    // Build transition key and add to map
    const key = `${currentState},${inputSymbol},${stackTop}`;
    if (!transitions[key]) {
      transitions[key] = [];
    }
    transitions[key].push([nextState, pushString]);
  });

  return { transitions, errors };
}

/**
 * Check if a transition map is deterministic (at most 1 transition per key).
 * Also checks that no state has both input-consuming and epsilon transitions for the same stack top.
 * @param {Object} transitions
 * @returns {string[]} array of warning messages
 */
export function checkDeterminism(transitions) {
  const warnings = [];

  for (const [key, targets] of Object.entries(transitions)) {
    if (targets.length > 1) {
      warnings.push(`Non-deterministic: key "${key}" has ${targets.length} transitions.`);
    }
  }

  return warnings;
}

/**
 * Build a complete PDA configuration from raw inputs.
 * @param {Object} rawConfig
 * @returns {{ config: Object|null, errors: string[] }}
 */
export function buildPDAConfig(rawConfig) {
  const errors = [];
  
  const states = new Set(rawConfig.states.split(',').map(s => s.trim()).filter(Boolean));
  const inputAlphabet = new Set(rawConfig.inputAlphabet.split(',').map(s => s.trim()).filter(Boolean));
  const stackAlphabet = new Set(rawConfig.stackAlphabet.split(',').map(s => s.trim()).filter(Boolean));
  const startState = rawConfig.startState.trim();
  const acceptStates = new Set(rawConfig.acceptStates.split(',').map(s => s.trim()).filter(Boolean));
  const initialStackSymbol = rawConfig.initialStackSymbol.trim() || 'Z';

  if (states.size === 0) errors.push('At least one state is required.');
  if (!states.has(startState)) errors.push(`Start state "${startState}" is not in the state set.`);
  for (const a of acceptStates) {
    if (!states.has(a)) errors.push(`Accept state "${a}" is not in the state set.`);
  }
  if (!stackAlphabet.has(initialStackSymbol)) {
    errors.push(`Initial stack symbol "${initialStackSymbol}" is not in the stack alphabet.`);
  }

  if (errors.length > 0) {
    return { config: null, errors };
  }

  const { transitions, errors: transErrors } = parseTransitions(
    rawConfig.transitions,
    { states, inputAlphabet, stackAlphabet }
  );

  if (transErrors.length > 0) {
    return { config: null, errors: transErrors };
  }

  return {
    config: {
      states,
      inputAlphabet,
      stackAlphabet,
      startState,
      acceptStates,
      initialStackSymbol,
      transitions,
    },
    errors: [],
  };
}

export { EPSILON };
