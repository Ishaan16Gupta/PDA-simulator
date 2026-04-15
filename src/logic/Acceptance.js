/**
 * Acceptance.js
 * Determines whether a PDA configuration is in an accepting state.
 * Acceptance is checked ONLY after simulation halts.
 */

/**
 * Check if the current configuration satisfies the acceptance condition.
 * @param {string} state - current state
 * @param {string[]} stack - current stack contents
 * @param {Set<string>} acceptStates - set of accept states
 * @param {'finalState'|'emptyStack'|'both'} mode - acceptance mode
 * @returns {boolean}
 */
export function checkAcceptance(state, stack, acceptStates, mode) {
  const inAcceptState = acceptStates.has(state);
  const stackEmpty = stack.length === 0;

  switch (mode) {
    case 'finalState':
      return inAcceptState;
    case 'emptyStack':
      return stackEmpty;
    case 'both':
      return inAcceptState || stackEmpty;
    default:
      return false;
  }
}
