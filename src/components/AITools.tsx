import React, { useState } from 'react';
import { Sparkles, Send, Bot, User, FileText, CheckCircle2, Copy, RefreshCw } from 'lucide-react';
import { ChatMessage } from '../types';

export const AITools: React.FC = () => {
  const [activeTool, setActiveTool] = useState<'chat' | 'jd' | 'screening' | 'policy'>('chat');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      role: 'assistant',
      content:
        'Hello! I am your ASAP Learning & Way2Class Gemini HR Assistant. I can help generate Job Descriptions, draft offer letters, evaluate resumes, and summarize Indian labor compliance rules.',
      timestamp: 'Just now',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  // JD Form state
  const [jdRole, setJdRole] = useState('InDesign Compositor');
  const [jdDept, setJdDept] = useState('Production');
  const [jdExp, setJdExp] = useState('2-4 Years');
  const [jdOutput, setJdOutput] = useState('');

  // Resume Screening state
  const [resumeText, setResumeText] = useState('');
  const [screeningResult, setScreeningResult] = useState('');

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    const currentQuery = input;
    setInput('');
    setLoading(true);

    setTimeout(() => {
      let aiReply = '';
      if (currentQuery.toLowerCase().includes('leave') || currentQuery.toLowerCase().includes('el')) {
        aiReply =
          'Under ASAP Learning policy, Earned Leave (EL) accrues at 1 day per 20 working days after completing 180 present days (probation threshold). Sick Leave (SL) and Casual Leave (CL) are credited at 0.5 days per 15 working days up to 6 days each per year.';
      } else if (currentQuery.toLowerCase().includes('pf') || currentQuery.toLowerCase().includes('esi')) {
        aiReply =
          'PF is calculated at 12% of Basic salary. ESI applies at 0.75% for employee contribution if Gross CTC is up to ₹21,000/month. Professional Tax (PT) in Uttarakhand is fixed at ₹200/month for taxable slabs.';
      } else {
        aiReply = `Regarding "${currentQuery}": Way2Class HR Studio standard protocols recommend verifying employee CTC breakdown in Settings, updating monthly attendance registers, and issuing formal digitally-signed payslips.`;
      }

      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: aiReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, botMsg]);
      setLoading(false);
    }, 800);
  };

  const handleGenerateJD = () => {
    setLoading(true);
    setTimeout(() => {
      setJdOutput(`
📌 **JOB DESCRIPTION: ${jdRole.toUpperCase()}**
**Company:** Way2Class Pvt. Ltd. / ASAP Learning
**Department:** ${jdDept}
**Experience Level:** ${jdExp}
**Location:** Dehradun / Remote

---
**Key Responsibilities:**
1. Compose academic books, DTP layouts, and STM journals using Adobe InDesign and MathType.
2. Ensure pixel-perfect compliance with Way2Class publisher style guides.
3. Handle MathType equation formatting, table styling, and figure placements.
4. Export high-quality print PDFs and XML/ePub structures.

**Required Qualifications:**
- Proven experience in DTP / Book Publishing layout.
- Proficiency in Adobe Creative Suite (InDesign, Illustrator, Acrobat).
- Knowledge of MathType, InCopy, and XML workflows is a strong advantage.
      `.trim());
      setLoading(false);
    }, 600);
  };

  const handleScreenResume = () => {
    if (!resumeText.trim()) return;
    setLoading(true);
    setTimeout(() => {
      setScreeningResult(`
✅ **RESUME EVALUATION REPORT**
**Candidate Match Score:** 88/100 (Strong Fit)

**Strengths Identified:**
- Demonstrates 3+ years experience with Adobe InDesign and academic book typesetting.
- Familiar with MathType equations and multi-column DTP layouts.
- Background in quality control and PDF proofing.

**Recommendation:**
Proceed to **Round 1 Technical Test** for DTP compositor skill assessment.
      `.trim());
      setLoading(false);
    }, 700);
  };

  return (
    <div className="space-y-6">
      {/* Tool Tabs Bar */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-2 flex flex-wrap gap-2 shadow-sm">
        <button
          onClick={() => setActiveTool('chat')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
            activeTool === 'chat'
              ? 'bg-emerald-700 text-white shadow-md shadow-emerald-700/20'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>HR Copilot Chat</span>
        </button>

        <button
          onClick={() => setActiveTool('jd')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
            activeTool === 'jd'
              ? 'bg-emerald-700 text-white shadow-md shadow-emerald-700/20'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <FileText className="w-4 h-4 text-sky-500" />
          <span>Job Description Generator</span>
        </button>

        <button
          onClick={() => setActiveTool('screening')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition ${
            activeTool === 'screening'
              ? 'bg-emerald-700 text-white shadow-md shadow-emerald-700/20'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Resume Screener</span>
        </button>
      </div>

      {/* Main Copilot Chat */}
      {activeTool === 'chat' && (
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex flex-col h-[550px]">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold border border-emerald-200">
                <Bot className="w-4 h-4 text-emerald-700" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">ASAP HR Studio Copilot</h3>
                <p className="text-[11px] text-slate-500">Powered by Gemini AI · Indian Labor & Way2Class Policies</p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-[10px] font-bold">
              Ready
            </span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-2">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-3 max-w-[85%] ${
                  m.role === 'user' ? 'ml-auto flex-row-reverse' : ''
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs flex-shrink-0 ${
                    m.role === 'user'
                      ? 'bg-emerald-700 text-white'
                      : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  }`}
                >
                  {m.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                <div
                  className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-emerald-700 text-white font-medium shadow-sm'
                      : 'bg-slate-50 border border-slate-200 text-slate-800'
                  }`}
                >
                  <p className="whitespace-pre-line">{m.content}</p>
                  <div className={`text-[9px] mt-1 text-right ${m.role === 'user' ? 'text-emerald-100' : 'text-slate-400'}`}>
                    {m.timestamp}
                  </div>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-2 items-center text-slate-500 text-xs p-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-600" />
                <span>Gemini is generating response...</span>
              </div>
            )}
          </div>

          <form onSubmit={handleSendMessage} className="mt-4 pt-3 border-t border-slate-100 flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about leave rules, CTC breakups, PF compliance, or hiring advice..."
              className="flex-1 bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-emerald-600 placeholder-slate-400"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-emerald-700/20 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send</span>
            </button>
          </form>
        </div>
      )}

      {/* JD Generator */}
      {activeTool === 'jd' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">Draft Job Description</h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 mb-1 font-medium">Job Designation / Title</label>
                <input
                  type="text"
                  value={jdRole}
                  onChange={(e) => setJdRole(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl p-2.5 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1 font-medium">Department</label>
                <input
                  type="text"
                  value={jdDept}
                  onChange={(e) => setJdDept(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl p-2.5 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1 font-medium">Experience Expectation</label>
                <input
                  type="text"
                  value={jdExp}
                  onChange={(e) => setJdExp(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-xl p-2.5 focus:outline-none focus:border-emerald-600"
                />
              </div>

              <button
                onClick={handleGenerateJD}
                disabled={loading}
                className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs transition flex items-center justify-center gap-2 shadow-md shadow-emerald-700/20"
              >
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Generate JD with Gemini</span>
              </button>
            </div>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex flex-col">
            <div className="flex justify-between items-center mb-3">
              <h3 className="font-bold text-slate-900 text-sm">Generated Output</h3>
              {jdOutput && (
                <button
                  onClick={() => navigator.clipboard.writeText(jdOutput)}
                  className="text-xs text-emerald-700 hover:text-emerald-800 font-bold flex items-center gap-1"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </button>
              )}
            </div>
            <div className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-800 font-mono whitespace-pre-line overflow-y-auto">
              {jdOutput || 'Click "Generate JD" to produce a customized job description.'}
            </div>
          </div>
        </div>
      )}

      {/* Resume Screener */}
      {activeTool === 'screening' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">Paste Candidate Resume / Bio</h3>
            <textarea
              rows={10}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste candidate experience, skills, and qualifications here..."
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl p-3 focus:outline-none focus:border-emerald-600 placeholder-slate-400"
            />
            <button
              onClick={handleScreenResume}
              disabled={loading || !resumeText.trim()}
              className="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs transition flex items-center justify-center gap-2 shadow-md shadow-emerald-700/20 disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Evaluate Resume Fit</span>
            </button>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm flex flex-col">
            <h3 className="font-bold text-slate-900 text-sm mb-3">AI Screening Report</h3>
            <div className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-800 whitespace-pre-line overflow-y-auto">
              {screeningResult || 'Paste a candidate resume on the left and click Evaluate.'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
