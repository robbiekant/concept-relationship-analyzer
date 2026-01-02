import React, { useState, useEffect, useRef } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { Loader2, TrendingUp, TrendingDown, Minus, ArrowRight } from 'lucide-react';

export default function ConceptRelationshipVisualizer() {
  const [concept1, setConcept1] = useState('');
  const [concept2, setConcept2] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const canvasRef = useRef(null);

  useEffect(() => {
    // Animated grain effect
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    let frame = 0;
    const animate = () => {
      const imageData = ctx.createImageData(canvas.width, canvas.height);
      const buffer32 = new Uint32Array(imageData.data.buffer);
      
      for (let i = 0; i < buffer32.length; i++) {
        if (Math.random() < 0.015) {
          buffer32[i] = 0x0f0f0f0f;
        }
      }
      
      ctx.putImageData(imageData, 0, 0);
      frame = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    // Load history from storage
    const loadHistory = async () => {
      try {
        const keys = await window.storage.list('analysis:');
        if (keys && keys.keys) {
          const historyItems = await Promise.all(
            keys.keys.map(async (key) => {
              try {
                const result = await window.storage.get(key);
                return result ? JSON.parse(result.value) : null;
              } catch {
                return null;
              }
            })
          );
          const validItems = historyItems.filter(item => item !== null);
          setHistory(validItems.sort((a, b) => b.timestamp - a.timestamp));
        }
      } catch (err) {
        console.error('Failed to load history:', err);
      } finally {
        setLoadingHistory(false);
      }
    };
    
    loadHistory();
  }, []);

  const analyzeRelationship = async () => {
    if (!concept1.trim() || !concept2.trim()) {
      setError('Please enter both concepts');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          messages: [
            {
              role: 'user',
              content: `Analyze the relationship between "${concept1}" and "${concept2}". 

Provide your response in EXACTLY this JSON format with no other text, preamble, or markdown formatting:
{
  "relationshipType": "positive/negative/neutral/inverse/complex",
  "strength": 0-100,
  "description": "2-3 sentence explanation",
  "mechanism": "How one affects the other",
  "dataPoints": [
    {"x": "Low ${concept1}", "value1": 20, "value2": 80},
    {"x": "Medium-Low ${concept1}", "value1": 40, "value2": 65},
    {"x": "Medium ${concept1}", "value1": 60, "value2": 50},
    {"x": "Medium-High ${concept1}", "value1": 80, "value2": 35},
    {"x": "High ${concept1}", "value1": 100, "value2": 20}
  ],
  "realWorldExample": "A concrete example",
  "keyInsight": "The most important takeaway"
}

The dataPoints should show how concept2 changes as concept1 changes. Use realistic, logical values that represent the actual relationship.`
            }
          ]
        })
      });

      const data = await response.json();
      const content = data.content.find(c => c.type === 'text')?.text || '';
      
      // Remove any markdown formatting
      const cleanContent = content.replace(/```json|```/g, '').trim();
      const parsedResult = JSON.parse(cleanContent);
      
      setResult(parsedResult);
      
      // Save to storage
      const historyItem = {
        id: Date.now().toString(),
        timestamp: Date.now(),
        concept1: concept1.trim(),
        concept2: concept2.trim(),
        result: parsedResult
      };
      
      try {
        await window.storage.set(`analysis:${historyItem.id}`, JSON.stringify(historyItem));
        setHistory(prev => [historyItem, ...prev]);
      } catch (storageErr) {
        console.error('Failed to save to storage:', storageErr);
      }
      
    } catch (err) {
      setError('Failed to analyze relationship. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadHistoryItem = (item) => {
    setConcept1(item.concept1);
    setConcept2(item.concept2);
    setResult(item.result);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteHistoryItem = async (id) => {
    try {
      await window.storage.delete(`analysis:${id}`);
      setHistory(prev => prev.filter(item => item.id !== id));
    } catch (err) {
      console.error('Failed to delete item:', err);
    }
  };

  const clearHistory = async () => {
    if (!window.confirm('Are you sure you want to clear all analysis history?')) {
      return;
    }
    
    try {
      const keys = await window.storage.list('analysis:');
      if (keys && keys.keys) {
        await Promise.all(keys.keys.map(key => window.storage.delete(key)));
      }
      setHistory([]);
    } catch (err) {
      console.error('Failed to clear history:', err);
    }
  };

  const getRelationshipIcon = (type) => {
    switch(type) {
      case 'positive': return <TrendingUp className="w-6 h-6" />;
      case 'negative': 
      case 'inverse': return <TrendingDown className="w-6 h-6" />;
      default: return <Minus className="w-6 h-6" />;
    }
  };

  const getRelationshipColor = (type) => {
    switch(type) {
      case 'positive': return '#00ff41';
      case 'negative': 
      case 'inverse': return '#ff0055';
      default: return '#ffaa00';
    }
  };

  return (
    <div className="min-h-screen bg-black text-white font-mono relative overflow-hidden">
      <canvas 
        ref={canvasRef} 
        className="fixed inset-0 pointer-events-none opacity-30"
        style={{ mixBlendMode: 'overlay' }}
      />
      
      <div className="relative z-10">
        {/* Header */}
        <div className="border-b border-zinc-800 bg-black/90 backdrop-blur-sm sticky top-0 z-20">
          <div className="max-w-6xl mx-auto px-6 py-6">
            <div className="flex items-center gap-4">
              <div className="w-3 h-3 bg-[#00ff41] animate-pulse" />
              <h1 className="text-2xl font-bold tracking-tight">
                CONCEPT_RELATIONSHIP_ANALYZER
              </h1>
            </div>
            <p className="mt-2 text-zinc-500 text-sm">
              AI-POWERED CONCEPTUAL MAPPING SYSTEM v2.1.0
            </p>
          </div>
        </div>

        {/* Input Section */}
        <div className="max-w-6xl mx-auto px-6 py-12">
          <div className="border border-zinc-800 bg-zinc-950/50 backdrop-blur-sm p-8 mb-12">
            <div className="grid md:grid-cols-[1fr_auto_1fr] gap-6 items-end mb-6">
              <div>
                <label className="block text-xs text-zinc-500 mb-3 uppercase tracking-widest">
                  CONCEPT_A
                </label>
                <input
                  type="text"
                  value={concept1}
                  onChange={(e) => setConcept1(e.target.value)}
                  placeholder="house affordability"
                  className="w-full bg-black border border-zinc-800 px-4 py-3 text-white focus:outline-none focus:border-[#00ff41] transition-colors text-lg"
                  onKeyPress={(e) => e.key === 'Enter' && analyzeRelationship()}
                />
              </div>
              
              <div className="flex items-center justify-center pb-3">
                <ArrowRight className="w-6 h-6 text-zinc-600" />
              </div>
              
              <div>
                <label className="block text-xs text-zinc-500 mb-3 uppercase tracking-widest">
                  CONCEPT_B
                </label>
                <input
                  type="text"
                  value={concept2}
                  onChange={(e) => setConcept2(e.target.value)}
                  placeholder="money printing"
                  className="w-full bg-black border border-zinc-800 px-4 py-3 text-white focus:outline-none focus:border-[#00ff41] transition-colors text-lg"
                  onKeyPress={(e) => e.key === 'Enter' && analyzeRelationship()}
                />
              </div>
            </div>

            <button
              onClick={analyzeRelationship}
              disabled={loading}
              className="w-full bg-[#00ff41] text-black py-4 px-6 font-bold uppercase tracking-wider hover:bg-[#00cc33] disabled:bg-zinc-800 disabled:text-zinc-600 transition-all flex items-center justify-center gap-3 border-2 border-[#00ff41] hover:border-[#00cc33] disabled:border-zinc-800"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  ANALYZING...
                </>
              ) : (
                'EXECUTE_ANALYSIS'
              )}
            </button>

            {error && (
              <div className="mt-4 border border-red-900 bg-red-950/30 px-4 py-3 text-red-400 text-sm">
                ERROR: {error}
              </div>
            )}
          </div>

          {/* Results */}
          {result && (
            <div className="space-y-6 animate-[fadeIn_0.6s_ease-out]">
              {/* Relationship Overview */}
              <div className="border border-zinc-800 bg-zinc-950/50 backdrop-blur-sm p-8">
                <div className="flex items-start gap-6 mb-6">
                  <div 
                    className="p-4 border-2"
                    style={{ 
                      borderColor: getRelationshipColor(result.relationshipType),
                      color: getRelationshipColor(result.relationshipType)
                    }}
                  >
                    {getRelationshipIcon(result.relationshipType)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-2">
                      <h2 className="text-xl font-bold uppercase">
                        {result.relationshipType}_RELATIONSHIP
                      </h2>
                      <div className="flex-1 h-px bg-zinc-800" />
                      <span 
                        className="text-2xl font-bold tabular-nums"
                        style={{ color: getRelationshipColor(result.relationshipType) }}
                      >
                        {result.strength}%
                      </span>
                    </div>
                    <p className="text-zinc-400 leading-relaxed">
                      {result.description}
                    </p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4 mt-6 pt-6 border-t border-zinc-800">
                  <div>
                    <div className="text-xs text-zinc-500 mb-2 uppercase tracking-widest">
                      MECHANISM
                    </div>
                    <div className="text-sm text-zinc-300">
                      {result.mechanism}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-zinc-500 mb-2 uppercase tracking-widest">
                      REAL_WORLD_EXAMPLE
                    </div>
                    <div className="text-sm text-zinc-300">
                      {result.realWorldExample}
                    </div>
                  </div>
                </div>
              </div>

              {/* Graph */}
              <div className="border border-zinc-800 bg-zinc-950/50 backdrop-blur-sm p-8">
                <h3 className="text-sm font-bold mb-6 uppercase tracking-widest text-zinc-500">
                  RELATIONSHIP_VISUALIZATION
                </h3>
                <ResponsiveContainer width="100%" height={400}>
                  <AreaChart data={result.dataPoints}>
                    <defs>
                      <linearGradient id="gradient1" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#00ff41" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#00ff41" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="gradient2" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ff0055" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#ff0055" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                    <XAxis 
                      dataKey="x" 
                      stroke="#71717a"
                      tick={{ fill: '#71717a', fontSize: 11 }}
                      tickLine={{ stroke: '#27272a' }}
                    />
                    <YAxis 
                      stroke="#71717a"
                      tick={{ fill: '#71717a', fontSize: 11 }}
                      tickLine={{ stroke: '#27272a' }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#000',
                        border: '1px solid #27272a',
                        borderRadius: 0,
                        fontFamily: 'monospace'
                      }}
                      labelStyle={{ color: '#a1a1aa' }}
                    />
                    <Area
                      type="monotone"
                      dataKey="value1"
                      stroke="#00ff41"
                      strokeWidth={2}
                      fill="url(#gradient1)"
                      name={concept1}
                    />
                    <Area
                      type="monotone"
                      dataKey="value2"
                      stroke="#ff0055"
                      strokeWidth={2}
                      fill="url(#gradient2)"
                      name={concept2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
                
                <div className="mt-6 flex items-center gap-6 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-1 bg-[#00ff41]" />
                    <span className="text-zinc-500 uppercase">{concept1}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-1 bg-[#ff0055]" />
                    <span className="text-zinc-500 uppercase">{concept2}</span>
                  </div>
                </div>
              </div>

              {/* Key Insight */}
              <div 
                className="border-l-4 bg-zinc-950/50 backdrop-blur-sm p-8"
                style={{ borderColor: getRelationshipColor(result.relationshipType) }}
              >
                <div className="text-xs text-zinc-500 mb-3 uppercase tracking-widest">
                  KEY_INSIGHT
                </div>
                <p className="text-lg leading-relaxed" style={{ color: getRelationshipColor(result.relationshipType) }}>
                  {result.keyInsight}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Analysis History */}
        <div className="max-w-6xl mx-auto px-6 py-12 border-t border-zinc-800">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-xl font-bold uppercase tracking-tight mb-2">
                ANALYSIS_HISTORY
              </h2>
              <p className="text-sm text-zinc-500">
                {history.length} SAVED ANALYSIS{history.length !== 1 ? 'ES' : ''}
              </p>
            </div>
            {history.length > 0 && (
              <button
                onClick={clearHistory}
                className="px-4 py-2 border border-red-900 text-red-500 hover:bg-red-950/30 transition-colors text-sm uppercase tracking-wider"
              >
                CLEAR_ALL
              </button>
            )}
          </div>

          {loadingHistory ? (
            <div className="border border-zinc-800 bg-zinc-950/50 p-12 flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-zinc-600" />
            </div>
          ) : history.length === 0 ? (
            <div className="border border-zinc-800 bg-zinc-950/50 p-12 text-center text-zinc-600">
              NO_ANALYSIS_HISTORY_FOUND
              <div className="mt-2 text-sm text-zinc-700">
                Complete an analysis to see it saved here
              </div>
            </div>
          ) : (
            <div className="border border-zinc-800 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-zinc-950">
                    <tr>
                      <th className="text-left px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-800">
                        Timestamp
                      </th>
                      <th className="text-left px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-800">
                        Concept_A
                      </th>
                      <th className="text-left px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-800">
                        Concept_B
                      </th>
                      <th className="text-left px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-800">
                        Relationship
                      </th>
                      <th className="text-left px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-800">
                        Strength
                      </th>
                      <th className="text-left px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-800">
                        Key_Insight
                      </th>
                      <th className="text-right px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-widest border-b border-zinc-800">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-zinc-950/50">
                    {history.map((item, index) => (
                      <tr 
                        key={item.id}
                        className="border-b border-zinc-800 hover:bg-zinc-900/50 transition-colors"
                      >
                        <td className="px-6 py-4 text-sm text-zinc-400">
                          {new Date(item.timestamp).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <span className="text-[#00ff41]">{item.concept1}</span>
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <span className="text-[#ff0055]">{item.concept2}</span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <div 
                              className="p-1.5 border"
                              style={{ 
                                borderColor: getRelationshipColor(item.result.relationshipType),
                                color: getRelationshipColor(item.result.relationshipType)
                              }}
                            >
                              {getRelationshipIcon(item.result.relationshipType)}
                            </div>
                            <span className="text-xs uppercase">
                              {item.result.relationshipType}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span 
                            className="text-lg font-bold tabular-nums"
                            style={{ color: getRelationshipColor(item.result.relationshipType) }}
                          >
                            {item.result.strength}%
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-zinc-400 max-w-md">
                          <div className="line-clamp-2">
                            {item.result.keyInsight}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => loadHistoryItem(item)}
                              className="px-3 py-1.5 border border-zinc-700 hover:border-[#00ff41] hover:text-[#00ff41] transition-colors text-xs uppercase tracking-wider"
                              title="Load this analysis"
                            >
                              Load
                            </button>
                            <button
                              onClick={() => deleteHistoryItem(item.id)}
                              className="px-3 py-1.5 border border-zinc-700 hover:border-red-500 hover:text-red-500 transition-colors text-xs uppercase tracking-wider"
                              title="Delete this analysis"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-zinc-800 bg-black/90 backdrop-blur-sm mt-20">
          <div className="max-w-6xl mx-auto px-6 py-6">
            <div className="flex items-center justify-between text-xs text-zinc-600">
              <div>POWERED_BY_CLAUDE_SONNET_4</div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-[#00ff41] animate-pulse" />
                SYSTEM_OPERATIONAL
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        input::placeholder {
          color: #3f3f46;
        }
        
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
}
