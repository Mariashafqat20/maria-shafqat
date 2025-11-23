import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import * as storage from '../services/storage';
import { Survey, QuestionType, Response } from '../types';
import { Button } from '../components/Button';
import { CheckCircle2 } from 'lucide-react';

export const SurveyViewer: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (id) {
      storage.getSurveyById(id).then(setSurvey);
    }
  }, [id]);

  const handleInputChange = (qId: string, value: any) => {
    setAnswers(prev => ({ ...prev, [qId]: value }));
  };

  const handleCheckboxChange = (qId: string, value: string, checked: boolean) => {
    const current = (answers[qId] as string[]) || [];
    if (checked) {
      handleInputChange(qId, [...current, value]);
    } else {
      handleInputChange(qId, current.filter(v => v !== value));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!survey || !id) return;
    
    // Validation
    for (const q of survey.questions) {
        if (q.required && (!answers[q.id] || answers[q.id].length === 0)) {
            setError(`Please answer the required question: "${q.title}"`);
            window.scrollTo(0,0);
            return;
        }
    }

    const response: Response = {
        id: crypto.randomUUID(),
        surveyId: id,
        submittedAt: Date.now(),
        answers: Object.entries(answers).map(([qid, val]) => ({ questionId: qid, value: val as string | string[] }))
    };

    await storage.submitResponse(response);
    setSubmitted(true);
  };

  if (!survey) return <div className="p-10 text-center">Loading survey...</div>;
  if (survey.status !== 'published') return <div className="p-10 text-center text-red-600 mt-10">This survey is not currently accepting responses.</div>;

  const { theme } = survey;
  const primaryColor = theme?.primaryColor || '#0ea5e9';
  const bgColor = theme?.backgroundColor || '#f8fafc';
  const fontFamily = theme?.fontFamily === 'serif' ? 'Playfair Display, serif' : theme?.fontFamily === 'mono' ? 'Roboto Mono, monospace' : 'Inter, sans-serif';

  // Create a wrapper style for the whole page view
  const pageStyle = {
      backgroundColor: bgColor,
      minHeight: '100vh',
      fontFamily: fontFamily,
      paddingTop: '3rem',
      paddingBottom: '3rem'
  };

  if (submitted) {
      return (
          <div style={pageStyle} className="px-4">
            <div className="max-w-lg mx-auto text-center">
                <div className="bg-white p-10 rounded-2xl shadow-xl border border-green-100">
                    <CheckCircle2 className="w-20 h-20 text-green-500 mx-auto mb-6" />
                    <h2 className="text-3xl font-bold text-slate-900 mb-4">Thank You!</h2>
                    <p className="text-slate-600 mb-8">Your response has been recorded successfully.</p>
                    <button 
                        onClick={() => window.location.reload()} 
                        className="px-6 py-2 rounded-lg text-white font-medium transition-opacity hover:opacity-90"
                        style={{ backgroundColor: primaryColor }}
                    >
                        Submit Another Response
                    </button>
                </div>
            </div>
          </div>
      );
  }

  return (
    <div style={pageStyle} className="px-4">
        <div className="max-w-3xl mx-auto">
            {/* Header */}
            <div 
                className="bg-white rounded-t-2xl shadow-sm border-x border-t border-slate-200 p-8 mb-6"
                style={{ borderTop: `6px solid ${primaryColor}` }}
            >
                <h1 className="text-3xl font-bold text-slate-900 mb-2">{survey.title}</h1>
                <p className="text-slate-600 whitespace-pre-line">{survey.description}</p>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                {survey.questions.map((q) => (
                <div key={q.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <label className="block text-lg font-medium text-slate-900 mb-4">
                    {q.title} {q.required && <span className="text-red-500">*</span>}
                    </label>

                    {q.type === QuestionType.TEXT && (
                    <input
                        type="text"
                        className="w-full border-b border-slate-300 py-2 focus:outline-none transition-colors bg-transparent"
                        style={{ borderColor: answers[q.id] ? primaryColor : undefined }}
                        placeholder="Your answer"
                        value={answers[q.id] || ''}
                        onChange={(e) => handleInputChange(q.id, e.target.value)}
                    />
                    )}

                    {q.type === QuestionType.MULTIPLE_CHOICE && (
                    <div className="space-y-2">
                        {q.options?.map(opt => (
                        <label key={opt.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 cursor-pointer border border-transparent hover:border-slate-200 transition-all">
                            <input
                            type="radio"
                            name={q.id}
                            value={opt.label}
                            checked={answers[q.id] === opt.label}
                            onChange={(e) => handleInputChange(q.id, e.target.value)}
                            className="w-4 h-4 text-primary-600 border-slate-300 focus:ring-primary-500"
                            style={{ accentColor: primaryColor }}
                            />
                            <span className="text-slate-700">{opt.label}</span>
                        </label>
                        ))}
                    </div>
                    )}

                    {q.type === QuestionType.CHECKBOX && (
                    <div className="space-y-2">
                        {q.options?.map(opt => (
                        <label key={opt.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 cursor-pointer border border-transparent hover:border-slate-200 transition-all">
                            <input
                            type="checkbox"
                            value={opt.label}
                            checked={(answers[q.id] || []).includes(opt.label)}
                            onChange={(e) => handleCheckboxChange(q.id, opt.label, e.target.checked)}
                            className="w-4 h-4 border-slate-300 rounded focus:ring-primary-500"
                            style={{ accentColor: primaryColor }}
                            />
                            <span className="text-slate-700">{opt.label}</span>
                        </label>
                        ))}
                    </div>
                    )}

                    {q.type === QuestionType.RATING && (
                        <div className="flex gap-4 flex-wrap">
                            {[1, 2, 3, 4, 5].map(num => (
                                <label key={num} 
                                    className={`w-12 h-12 rounded-full border flex items-center justify-center cursor-pointer transition-all font-bold text-lg`}
                                    style={
                                        answers[q.id] === String(num) 
                                        ? { backgroundColor: primaryColor, color: 'white', borderColor: primaryColor, transform: 'scale(1.1)' }
                                        : { backgroundColor: 'white', color: '#64748b', borderColor: '#e2e8f0' }
                                    }
                                >
                                    <input 
                                        type="radio" 
                                        name={q.id} 
                                        value={String(num)} 
                                        onChange={(e) => handleInputChange(q.id, e.target.value)}
                                        className="hidden"
                                    />
                                    {num}
                                </label>
                            ))}
                        </div>
                    )}
                </div>
                ))}

                <div className="flex justify-end mt-8">
                    <button 
                        type="submit" 
                        className="px-8 py-3 rounded-lg text-white font-bold text-lg shadow-lg hover:opacity-90 transition-all transform hover:-translate-y-0.5"
                        style={{ backgroundColor: primaryColor }}
                    >
                        Submit Response
                    </button>
                </div>
            </form>
            
            <div className="mt-8 text-center text-slate-400 text-sm">
                Powered by SurveyMaster
            </div>
        </div>
    </div>
  );
};