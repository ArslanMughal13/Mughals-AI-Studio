/**
 * EthicalHackingAI.tsx
 * Mughal Ultra style - Ethical Hacking & Cybersecurity Diagnostic Workspace
 */

import React, { useState, useEffect, useRef } from 'react';
import { Shield, Terminal, Play, Cpu, AlertTriangle, Check, RefreshCw, X, Server, Lock, Globe, Key, HelpCircle } from 'lucide-react';

interface LogLine {
  id: string;
  text: string;
  type: 'info' | 'success' | 'warn' | 'error' | 'cmd';
  time: string;
}

export default function EthicalHackingAI() {
  const [target, setTarget] = useState('192.168.1.1');
  const [logs, setLogs] = useState<LogLine[]>([
    { id: '1', text: 'Mughal AI Cybersecurity Station initialized.', type: 'info', time: '09:00:00' },
    { id: '2', text: 'Ready for passive diagnostic scans on authorized assets.', type: 'success', time: '09:00:01' }
  ]);
  const [scanning, setScanning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [vulnsFound, setVulnsFound] = useState<string[]>([]);
  const consoleEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    consoleEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const addLog = (text: string, type: 'info' | 'success' | 'warn' | 'error' | 'cmd' = 'info') => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setLogs(prev => [...prev, { id: `${Date.now()}-${Math.random()}`, text, type, time }]);
  };

  const startScan = () => {
    if (!target.trim()) return;
    setScanning(true);
    setProgress(0);
    setVulnsFound([]);
    addLog(`Initiating diagnostic audit on target host: [${target}]`, 'cmd');

    const steps = [
      { p: 10, msg: "Performing passive DNS/WHOIS lookup...", vuln: null },
      { p: 25, msg: "Probing TCP/UDP service ports (0-1024)...", vuln: "Port 22/TCP (SSH) open - Protocol Version 1.99 (Outdated)" },
      { p: 45, msg: "Checking virtual host firewall signatures...", vuln: null },
      { p: 65, msg: "Analyzing CORS header policies & XSS protections...", vuln: "Missing Content-Security-Policy (CSP) headers" },
      { p: 85, msg: "Inspecting API endpoints for insecure object descriptors...", vuln: "/api/v1/debug endpoint exposed showing stack trace" },
      { p: 100, msg: "Compiling ethical auditing report logs...", vuln: null }
    ];

    let currentStepIdx = 0;
    const interval = setInterval(() => {
      if (currentStepIdx < steps.length) {
        const step = steps[currentStepIdx];
        setProgress(step.p);
        addLog(step.msg, 'info');
        if (step.vuln) {
          addLog(`⚠ Vulnerability Found: ${step.vuln}`, 'warn');
          setVulnsFound(prev => [...prev, step.vuln as string]);
        }
        currentStepIdx++;
      } else {
        clearInterval(interval);
        setScanning(false);
        addLog(`Audit completed. Host [${target}] secured under diagnostic baseline. No malicious payloads deployed.`, 'success');
      }
    }, 1500);
  };

  return (
    <div className="bg-[#050505] text-zinc-100 p-4 md:p-6 min-h-screen">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-zinc-900 pb-4">
          <div className="size-10 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400">
            <Shield className="size-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold font-display uppercase tracking-widest text-[#f5f5f7]">
              🛡️ Ethical AI Security Terminal
            </h2>
            <p className="text-[10px] font-mono text-zinc-500">Authorized passive penetration/vulnerability scanning simulation layer</p>
          </div>
        </div>

        {/* Input Panel */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-4 md:p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2 space-y-1.5">
              <label className="text-[10px] font-mono uppercase text-zinc-400 tracking-wider">Target Endpoint URL / Host IP</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  placeholder="e.g. 192.168.1.1 or example.com"
                  className="flex-1 bg-zinc-950 border border-zinc-800 focus:border-teal-500/50 focus:outline-none rounded-xl px-4 py-2.5 text-xs text-zinc-100 font-mono"
                  disabled={scanning}
                />
                <button
                  onClick={startScan}
                  disabled={scanning || !target.trim()}
                  className="px-5 py-2.5 bg-teal-500 hover:bg-teal-400 disabled:bg-zinc-800 text-zinc-950 rounded-xl font-bold text-xs transition-all uppercase tracking-wide disabled:text-zinc-600 disabled:cursor-not-allowed flex items-center gap-1.5 cursor-pointer"
                >
                  {scanning ? <RefreshCw className="size-3.5 animate-spin" /> : <Play className="size-3.5" />}
                  <span>{scanning ? 'Auditing...' : 'Run Audit'}</span>
                </button>
              </div>
            </div>

            <div className="space-y-1.5 bg-zinc-950 p-3 rounded-xl border border-zinc-900/65 flex flex-col justify-center">
              <span className="text-[9px] uppercase font-mono text-zinc-500">Security Baseline</span>
              <span className="text-xs font-mono font-bold text-emerald-400">WHITE-HAT ETHICAL USE</span>
            </div>
          </div>

          {/* Scanner Progress bar */}
          {scanning && (
            <div className="space-y-1">
              <div className="flex justify-between text-[10px] font-mono text-zinc-400">
                <span>Vulnerabilities Probe...</span>
                <span>{progress}%</span>
              </div>
              <div className="w-full bg-zinc-950 border border-zinc-850 h-2 rounded-full overflow-hidden">
                <div className="bg-teal-500 h-full rounded-full transition-all duration-350" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}
        </div>

        {/* Console logs */}
        <div className="bg-zinc-950 border border-zinc-900 rounded-2xl overflow-hidden shadow-2xl flex flex-col min-h-[300px]">
          <div className="bg-zinc-900/80 px-4 py-2 flex items-center justify-between border-b border-zinc-900">
            <div className="flex items-center gap-1.5">
              <Terminal className="size-4 text-teal-400" />
              <span className="text-[10px] font-mono uppercase text-zinc-350">Diagnostics Output Console</span>
            </div>
            <button
              onClick={() => setLogs([])}
              className="px-2 py-1 text-[9px] font-mono text-zinc-500 hover:text-rose-400 cursor-pointer border border-zinc-800 rounded transition-all"
            >
              Clear
            </button>
          </div>
          
          <div className="p-4 font-mono text-xs overflow-y-auto max-h-[350px] space-y-1.5 flex-1">
            {logs.map((log) => {
              const colorMap = {
                info: 'text-zinc-400',
                success: 'text-emerald-450 font-bold',
                warn: 'text-amber-450 font-bold bg-amber-500/5 px-1 py-0.5 rounded',
                error: 'text-rose-450 font-bold',
                cmd: 'text-teal-400 font-bold'
              };
              return (
                <div key={log.id} className="flex items-start gap-2 leading-relaxed">
                  <span className="text-zinc-600 select-none">[{log.time}]</span>
                  <span className={colorMap[log.type]}>{log.text}</span>
                </div>
              );
            })}
            <div ref={consoleEndRef} />
          </div>
        </div>

        {/* Audit Report summary */}
        {vulnsFound.length > 0 && (
          <div className="bg-amber-950/15 border border-amber-900/40 p-4 rounded-2xl space-y-2">
            <h4 className="text-xs uppercase font-mono text-amber-400 font-bold flex items-center gap-1.5">
              <AlertTriangle className="size-4" />
              Security Report Baseline Vulnerabilities Detected
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] font-sans text-amber-200">
              {vulnsFound.map((vuln, i) => (
                <div key={i} className="flex items-start gap-1.5 bg-amber-900/10 p-2 border border-amber-95 w-full rounded-xl">
                  <span className="text-amber-400 font-mono">•</span>
                  <span>{vuln}</span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
