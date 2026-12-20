import { useState, useSyncExternalStore } from 'react';
import Icon from './Icon';
import { getLog, subscribeLog } from '../mcp/client';

export default function McpPanel({ onReset }) {
  const log = useSyncExternalStore(subscribeLog, getLog);
  const [open, setOpen] = useState(false);

  return (
    <>
      {!open && (
        <button className="mcp-fab" onClick={() => setOpen(true)} title="Show the mock Swiggy MCP tool calls">
          <Icon name="terminal" size={16} />
          <span>MCP log</span>
          <span className="mcp-count">{log.length}</span>
        </button>
      )}

      {open && (
        <>
          <div className="mcp-scrim" onClick={() => setOpen(false)} />
          <aside className="mcp-drawer" aria-label="Mock Swiggy MCP log">
            <div className="mcp-head">
              <div>
                <div className="mcp-title">
                  <Icon name="terminal" size={16} />
                  <span>Mock Swiggy MCP</span>
                  <span className="mcp-pill">dummy data</span>
                </div>
                <p>
                  Every action in this prototype is a mock tool call:
                  <code> callTool(name, args) → {'{ success, data }'}</code>. Later, swap this layer with
                  the real Swiggy Food MCP server.
                </p>
              </div>
              <button className="mcp-close" onClick={() => setOpen(false)} aria-label="Close MCP log">
                <Icon name="x" size={18} />
              </button>
            </div>

            <div className="mcp-list">
              {log.length === 0 && (
                <div className="mcp-empty">No tool calls yet. Join the waitlist or open a kitchen.</div>
              )}
              {log.map((entry) => (
                <div className="mcp-entry" key={entry.id}>
                  <div className="mcp-entry-head">
                    <span className={'mcp-tool' + (entry.response.success ? '' : ' err')}>{entry.tool}</span>
                    <span className="mcp-meta">
                      {entry.ms} ms · {entry.time}
                    </span>
                  </div>
                  <pre className="mcp-pre args">
                    <span className="mcp-lbl">args</span>
                    {JSON.stringify(entry.args, null, 2)}
                  </pre>
                  <pre className={'mcp-pre res' + (entry.response.success ? '' : ' err')}>
                    <span className="mcp-lbl">{entry.response.success ? '← result' : '← error'}</span>
                    {JSON.stringify(entry.response, null, 2)}
                  </pre>
                </div>
              ))}
            </div>

            <div className="mcp-foot">
              <button className="mcp-reset" onClick={onReset}>
                <Icon name="reset" size={14} />
                Reset demo data
              </button>
              <span className="mcp-note">Clears waitlist join, plan, new reviews and log</span>
            </div>
          </aside>
        </>
      )}
    </>
  );
}
