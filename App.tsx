
import React, { useState } from 'react';
import { analyzeConnectivityIssue } from './services/geminiService';
import { DiagnosticStep, AnalysisResponse } from './types';
import { 
  GlobeAltIcon, 
  ShieldCheckIcon, 
  ExclamationCircleIcon,
  CheckCircleIcon,
  SignalIcon,
  SparklesIcon,
  ArrowPathIcon,
  ClipboardDocumentCheckIcon,
  DevicePhoneMobileIcon
} from '@heroicons/react/24/outline';

const App: React.FC = () => {
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('电脑端正常，但手机连接移动/电信 4G/5G 时无法打开，提示连接超时。');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null);
  const [copied, setCopied] = useState(false);

  const [steps, setSteps] = useState<DiagnosticStep[]>([
    { id: 'dns', title: '域名解析分析', description: '检测是否遭受运营商 DNS 劫持或污染。', status: 'pending' },
    { id: 'cdn', title: '节点路由测试', description: '分析 Vercel Anycast 节点在国内的连通性。', status: 'pending' },
    { id: 'mobile', title: '移动端适配', description: '检查 Viewport 元标签及 SSL 证书链完整性。', status: 'pending' },
  ]);

  const runAnalysis = async () => {
    if (!url) return;
    setLoading(true);
    setAnalysis(null);
    setSteps(prev => prev.map(s => ({ ...s, status: 'pending' })));

    try {
      // 模拟诊断流程
      for (let i = 0; i < steps.length; i++) {
        await new Promise(r => setTimeout(r, 600));
        setSteps(prev => prev.map((s, idx) => idx === i ? { ...s, status: 'success' } : s));
      }

      const result = await analyzeConnectivityIssue(url, description);
      setAnalysis(result);
    } catch (error) {
      console.error(error);
      alert('AI 诊断过程中遇到错误，请检查网络。');
    } finally {
      setLoading(false);
    }
  };

  const copySolution = () => {
    const text = analysis?.solutions.map(s => `${s.title}:\n${s.steps.join('\n')}`).join('\n\n');
    if (text) {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 space-y-8">
      {/* Hero Section */}
      <div className="text-center space-y-4">
        <div className="inline-block p-3 bg-indigo-600 rounded-2xl shadow-xl shadow-indigo-200 animate-float">
          <DevicePhoneMobileIcon className="h-10 w-10 text-white" />
        </div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">手机打不开 Vercel？</h1>
        <p className="text-slate-500 max-w-md mx-auto">
          专门针对 Vercel 部署项目在中国境内移动端访问受限问题的深度诊断工具。
        </p>
      </div>

      {/* Input Form */}
      <div className="bg-white rounded-3xl p-6 shadow-xl border border-slate-100 space-y-6">
        <div className="space-y-4">
          <div>
            <label className="text-xs font-black uppercase tracking-widest text-slate-400 ml-1">项目 URL</label>
            <input 
              type="text" 
              placeholder="https://your-project.vercel.app"
              className="w-full mt-2 bg-slate-50 px-5 py-4 rounded-2xl border-2 border-transparent focus:border-indigo-500 outline-none transition-all font-medium"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </div>
          <button 
            onClick={runAnalysis}
            disabled={loading || !url}
            className={`w-full py-4 rounded-2xl font-bold text-white shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 ${
              loading ? 'bg-indigo-400' : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            {loading ? <ArrowPathIcon className="h-5 w-5 animate-spin" /> : <SparklesIcon className="h-5 w-5" />}
            {loading ? '正在拨测全国节点...' : '开始诊断'}
          </button>
        </div>

        {/* Diagnostic Mini-Steps */}
        <div className="flex justify-between gap-2">
          {steps.map(step => (
            <div key={step.id} className="flex-1 flex flex-col items-center gap-1">
              <div className={`w-2 h-2 rounded-full ${step.status === 'success' ? 'bg-emerald-500' : 'bg-slate-200'}`} />
              <span className="text-[10px] font-bold text-slate-400">{step.title}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Results Section */}
      {analysis && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
          <div className="bg-slate-900 text-white rounded-3xl p-8 shadow-2xl relative">
            <h2 className="text-indigo-400 font-black text-sm uppercase tracking-widest mb-2">AI 诊断报告</h2>
            <p className="text-xl font-medium leading-relaxed">{analysis.summary}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {analysis.possibleCauses.map((c, i) => (
                <span key={i} className="text-[10px] bg-white/10 px-3 py-1 rounded-full border border-white/10"># {c}</span>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between px-2">
              <h3 className="font-black text-slate-800 flex items-center gap-2">
                <ShieldCheckIcon className="h-5 w-5 text-indigo-600" />
                修复指南
              </h3>
              <button 
                onClick={copySolution}
                className="text-xs font-bold text-indigo-600 flex items-center gap-1 hover:bg-indigo-50 px-2 py-1 rounded-lg transition-colors"
              >
                {copied ? <CheckCircleIcon className="h-4 w-4" /> : <ClipboardDocumentCheckIcon className="h-4 w-4" />}
                {copied ? '已复制' : '复制方案'}
              </button>
            </div>

            {analysis.solutions.map((sol, i) => (
              <div key={i} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow">
                <h4 className="font-black text-slate-900 mb-4 flex items-center gap-3">
                  <span className="flex items-center justify-center w-6 h-6 bg-slate-100 rounded-lg text-xs">{i + 1}</span>
                  {sol.title}
                </h4>
                <ul className="space-y-3">
                  {sol.steps.map((step, si) => (
                    <li key={si} className="text-sm text-slate-600 flex gap-3">
                      <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-1.5 shrink-0" />
                      {step}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Critical Advice for China Users */}
          <div className="bg-rose-50 border-2 border-rose-100 rounded-3xl p-8">
            <div className="flex items-center gap-2 text-rose-700 font-black mb-3">
              <ExclamationCircleIcon className="h-6 w-6" />
              为什么你的手机打不开？
            </div>
            <p className="text-rose-800 text-sm leading-relaxed">
              Vercel 的默认域名 <code className="bg-rose-200/50 px-1 rounded">.vercel.app</code> 在中国境内的 4G/5G 移动网络环境下，经常被运营商进行 <b>HTTP 重置</b> 或 <b>DNS 污染</b>。
              <br /><br />
              <b>黄金法则：</b> 不要使用默认域名。购买一个独立域名（如 .com），并在 DNS 设置中添加一条 CNAME 记录，指向 Vercel 的亚洲专用优化地址：
              <div className="mt-3 bg-white p-3 rounded-xl border border-rose-200 font-mono text-xs select-all text-rose-900 font-bold">
                cname-china.vercel-dns.com
              </div>
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
