# PDA Simulator

An interactive pushdown automaton simulator built with React and Vite. The application lets you define a PDA, validate its transitions, visualize its state graph, and step through a simulation one move at a time or in auto-run mode.

## Features

- Define the set of states, input alphabet, stack alphabet, start state, accept states, and transition rules.
- Simulate both deterministic and nondeterministic PDAs.
- Choose between final-state, empty-stack, or combined acceptance modes.
- Visualize the PDA as a state graph with active-state and active-transition highlighting.
- Inspect the current instantaneous description, applied transition, and step history.
- Load built-in examples for common automata such as `a^n b^n` and balanced parentheses.
- Control execution with step, run, pause, reset, and speed controls.

## Tech Stack

- React 19
- Vite
- Framer Motion
- React Flow
- Tailwind CSS 4

## Getting Started

### Prerequisites

- Node.js 18 or newer is recommended.
- npm

### Install

```bash
npm install
```

### Run the development server

```bash
npm run dev
```

### Build for production

```bash
npm run build
```

### Preview the production build

```bash
npm run preview
```

### Lint the project

```bash
npm run lint
```

## Using the Simulator

1. Enter the PDA definition in the configuration panel.
2. Provide the input string to simulate.
3. Choose the acceptance mode and whether the machine should run as a DPDA or NPDA.
4. Load the machine to validate the definition.
5. Use Step to advance one transition at a time, or Run to autoplay the simulation.

The simulator shows the current state, remaining input, stack contents, active transition, and the full step history. The graph view highlights the active state and transition path during execution.

## PDA Definition Format

Transition rules use the following format:

```text
(currentState,inputSymbol,stackTop)->(nextState,pushString)
```

Examples:

```text
(q0,a,Z)->(q0,AZ)
(q0,b,A)->(q1,ε)
(q1,ε,Z)->(q2,Z)
```

### Notes

- Use comma-separated lists for states, input alphabet symbols, stack alphabet symbols, and accept states.
- Use `ε` to represent an empty input symbol or an empty push string.
- Transition validation checks that referenced states and stack symbols exist in the configuration.
- In DPDA mode, the simulator enforces determinism and rejects ambiguous transition definitions.

## Built-in Examples

The application includes quick examples for:

- `a^n b^n`
- Balanced parentheses

These examples can be loaded directly from the UI to populate the form and start a simulation.

## Project Structure

```text
src/
	App.jsx               Main application shell and simulation state
	components/           UI panels for configuration, graph, stack, input, and controls
	logic/                PDA parser and simulation engines
```

## Scripts

- `npm run dev` - start the development server
- `npm run build` - create a production build
- `npm run preview` - preview the production build locally
- `npm run lint` - run ESLint across the project

## License

No license has been specified for this repository.
