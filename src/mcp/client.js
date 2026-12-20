// Tiny mock MCP client.
// Shaped like a real MCP call: callTool(name, args) -> { success, data }.
// Every call is logged so the "MCP log" drawer can show it to judges.
// Later, swap the internals with a real Swiggy MCP client (OAuth + /food server).

import { handlers } from './tools';

const MAX_LOG = 60;
let log = [];
const listeners = new Set();

export function getLog() {
  return log;
}

export function subscribeLog(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function emit() {
  listeners.forEach((fn) => fn());
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function callTool(name, args = {}) {
  const started = performance.now();
  await wait(150 + Math.random() * 220);

  let response;
  const handler = handlers[name];
  if (!handler) {
    response = { success: false, error: `Unknown tool: ${name}` };
  } else {
    try {
      response = handler(args);
    } catch (err) {
      response = { success: false, error: err?.message || 'Tool failed' };
    }
  }

  const ms = Math.round(performance.now() - started);
  log = [
    {
      id: 'call_' + Math.random().toString(36).slice(2, 8),
      tool: name,
      args,
      response,
      ms,
      time: new Date().toLocaleTimeString('en-IN', { hour12: false }),
    },
    ...log,
  ].slice(0, MAX_LOG);

  emit();
  return response;
}

export function clearLog() {
  log = [];
  emit();
}
