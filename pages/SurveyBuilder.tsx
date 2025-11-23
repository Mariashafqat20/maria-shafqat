import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../services/authContext';
import * as storage from '../services/storage';
import { Survey, Question, QuestionType, SurveyTheme } from '../types';
import { Button } from '../components/Button';
import { Plus, Trash2, GripVertical, Check, Palette, List, Monitor } from 'lucide-react';

export const SurveyBuilder: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'questions' | 'design'>('questions');
  
  // Survey State
  const [title, setTitle] = useState('Untitled Survey');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'draft' | 'published' | 'closed'>('draft');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [theme, setTheme] = useState<SurveyTheme>({
    primaryColor: '#0ea5e9',
    backgroundColor: '#ffffff',
    fontFamily: 'sans'
  });

  useEffect(() => {
    if (id) {
      storage.getSurveyById(id).then(survey => {
        if (survey) {
          setTitle(survey.title);
          setDescription(survey.description);
          setStatus(survey.status);
          setQuestions(survey.questions);
          if (survey.theme) setTheme(survey.theme);
        }
        setLoading(false);
      });
    }
  }, [id]);

  // Question Management
  const addQuestion = () => {
    const newQuestion: Question = {
      id: crypto.randomUUID(),
      type: QuestionType.TEXT,
      title: 'New Question',
      required: false,
      options: [],
    };
    setQuestions([...questions, newQuestion]);
  };

  const updateQuestion = (qId: string, updates: Partial<Question>) => {
    setQuestions(questions.map(q => q.id === qId ? { ...q, ...updates } : q));
  };

  const removeQuestion = (qId: string) => {
    setQuestions(questions.filter(q => q.id !== qId));
  };

  const addOption = (qId: string) => {
    const q = questions.find(q => q.id === qId);
    if (!q) return;
    const newOption = { id: crypto.randomUUID(), label: `Option ${ (q.options?.length || 0) + 1 }` };
    updateQuestion(qId, { options: [...(q.options || []), newOption] });
  };

  const updateOption = (qId: string, optId: string, label: string) => {
    const q = questions.find(q => q.id === qId);
    if (!q || !q.options) return;
    const newOptions = q.options.map(o => o.id === optId ? { ...o, label } : o);
    updateQuestion(qId, { options: newOptions });
  };

  const removeOption = (qId: string, optId: string) => {
    const q = questions.find(q => q.id === qId);
    if (!q || !q.options) return;
    updateQuestion(qId, { options: q.options.filter(o => o.id !== optId) });
  };

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    const survey: Survey = {
      id: id || crypto.randomUUID(),
      title,
      description,
      creatorId: user.id,
      createdAt: id ? (await storage.getSurveyById(id))?.createdAt || Date.now() : Date.now(),
      status,
      questions,
      theme,
    };
    await storage.saveSurvey(survey);
    setSaving(false);
    navigate('/dashboard');
  };

  if (loading) return <div className="text-center p-10">Loading builder...</div>;

  return (
    <div className="max-w-5xl mx-auto pb-20 animate-fade-in-up">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 sticky top-16 bg-[#f0f4f8] py-4 z-40 gap-4 border-b border-slate-200">
        <h1 className="text-2xl font-bold text-slate-800">{id ? 'Edit Survey' : 'Create Survey'}</h1>
        
        {/* Tabs */}
        <div className="flex bg-white rounded-lg p-1 border border-slate-200 shadow-sm">
            <button 
                onClick={() => setActiveTab('questions')}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    activeTab === 'questions' ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:text-slate-900'
                }`}
            >
                <List className="w-4 h-4" /> Questions
            </button>
            <button 
                onClick={() => setActiveTab('design')}
                className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    activeTab === 'design' ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:text-slate-900'
                }`}
            >
                <Palette className="w-4 h-4" /> Appearance
            </button>
        </div>

        <div className="flex gap-3">
            <select 
                value={status} 
                onChange={e => setStatus(e.target.value as any)}
                className="bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 shadow-sm outline-none"
            >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="closed">Closed</option>
            </select>
            <Button onClick={handleSave} isLoading={saving} className="min-w-[120px] shadow-lg shadow-primary-500/20">
                {saving ? 'Saving...' : 'Save Survey'}
            </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Content Area */}
        <div className="lg:col-span-12">
            
            {/* Title Section */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 mb-6 border-t-[6px]" style={{ borderTopColor: theme.primaryColor }}>
                <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full text-3xl font-bold border-none placeholder-slate-300 focus:ring-0 px-0 mb-2 bg-transparent text-slate-900"
                placeholder="Survey Title"
                style={{ fontFamily: theme.fontFamily === 'serif' ? 'Playfair Display' : theme.fontFamily === 'mono' ? 'Roboto Mono' : 'Inter' }}
                />
                <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full text-slate-600 border-none placeholder-slate-300 focus:ring-0 px-0 resize-none bg-transparent"
                placeholder="Describe your survey here..."
                rows={2}
                />
            </div>

            {/* QUESTIONS TAB */}
            {activeTab === 'questions' && (
                <div className="space-y-6">
                    {questions.map((q, index) => (
                    <div key={q.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 relative group transition-all hover:shadow-md">
                        <div className="absolute left-0 top-0 bottom-0 w-1.5 rounded-l-xl opacity-0 group-hover:opacity-100 transition-opacity" style={{ backgroundColor: theme.primaryColor }}></div>
                        
                        <div className="flex items-start gap-4 mb-4">
                        <div className="mt-2 text-slate-400 cursor-move">
                            <GripVertical className="w-5 h-5" />
                        </div>
                        <div className="flex-grow space-y-4">
                            <div className="flex flex-col md:flex-row gap-4">
                                <input
                                    type="text"
                                    value={q.title}
                                    onChange={(e) => updateQuestion(q.id, { title: e.target.value })}
                                    className="flex-grow bg-white border border-slate-200 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-primary-500 font-medium text-slate-800 shadow-sm"
                                    placeholder="Question Text"
                                />
                                <select
                                    value={q.type}
                                    onChange={(e) => updateQuestion(q.id, { type: e.target.value as QuestionType })}
                                    className="border border-slate-200 rounded-lg px-3 py-2 bg-slate-50 focus:ring-2 focus:ring-primary-500 w-full md:w-auto text-sm text-slate-700 font-medium"
                                >
                                    <option value={QuestionType.TEXT}>Text Answer</option>
                                    <option value={QuestionType.MULTIPLE_CHOICE}>Multiple Choice</option>
                                    <option value={QuestionType.CHECKBOX}>Checkbox</option>
                                    <option value={QuestionType.RATING}>Rating (1-5)</option>
                                </select>
                            </div>

                            {/* Options Area */}
                            {(q.type === QuestionType.MULTIPLE_CHOICE || q.type === QuestionType.CHECKBOX) && (
                                <div className="pl-4 space-y-2 border-l-2 border-slate-100">
                                    {q.options?.map(opt => (
                                        <div key={opt.id} className="flex items-center gap-2">
                                            <div className={`w-4 h-4 border-2 ${q.type === QuestionType.MULTIPLE_CHOICE ? 'rounded-full' : 'rounded'} border-slate-300`}></div>
                                            <input
                                                type="text"
                                                value={opt.label}
                                                onChange={(e) => updateOption(q.id, opt.id, e.target.value)}
                                                className="flex-grow border-b border-transparent hover:border-slate-300 focus:border-primary-500 focus:outline-none py-1 text-sm text-slate-700 bg-transparent transition-colors"
                                            />
                                            <button onClick={() => removeOption(q.id, opt.id)} className="text-slate-300 hover:text-red-500">
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                    <button onClick={() => addOption(q.id)} className="text-sm font-medium hover:underline flex items-center gap-1 mt-2 transition-colors" style={{ color: theme.primaryColor }}>
                                        <Plus className="w-4 h-4" /> Add Option
                                    </button>
                                </div>
                            )}
                        </div>
                        
                        <button onClick={() => removeQuestion(q.id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                            <Trash2 className="w-5 h-5" />
                        </button>
                        </div>

                        <div className="flex justify-end pt-4 border-t border-slate-100">
                            <label className="flex items-center gap-2 text-sm text-slate-600 cursor-pointer select-none">
                                <input
                                    type="checkbox"
                                    checked={q.required}
                                    onChange={(e) => updateQuestion(q.id, { required: e.target.checked })}
                                    className="rounded border-slate-300 text-primary-600 focus:ring-primary-500"
                                />
                                Required
                            </label>
                        </div>
                    </div>
                    ))}

                    <div className="mt-8 text-center">
                        <Button onClick={addQuestion} variant="secondary" size="lg" className="w-full border-dashed border-2 hover:border-primary-500 hover:text-primary-600 bg-transparent">
                            <Plus className="w-5 h-5 mr-2" /> Add Question
                        </Button>
                    </div>
                </div>
            )}

            {/* DESIGN TAB */}
            {activeTab === 'design' && (
                <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
                    <h2 className="text-lg font-bold text-slate-900 mb-6 flex items-center gap-2">
                        <Monitor className="w-5 h-5 text-slate-500" />
                        Theme Customization
                    </h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Primary Color</label>
                            <div className="flex items-center gap-3">
                                <input 
                                    type="color" 
                                    value={theme.primaryColor}
                                    onChange={(e) => setTheme({...theme, primaryColor: e.target.value})}
                                    className="h-10 w-20 rounded border border-slate-300 cursor-pointer p-1"
                                />
                                <span className="text-sm text-slate-500 uppercase font-mono">{theme.primaryColor}</span>
                            </div>
                            <p className="text-xs text-slate-400 mt-1">Used for buttons, borders, and highlights.</p>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">Background Color</label>
                            <div className="flex items-center gap-3">
                                <input 
                                    type="color" 
                                    value={theme.backgroundColor}
                                    onChange={(e) => setTheme({...theme, backgroundColor: e.target.value})}
                                    className="h-10 w-20 rounded border border-slate-300 cursor-pointer p-1"
                                />
                                <span className="text-sm text-slate-500 uppercase font-mono">{theme.backgroundColor}</span>
                            </div>
                            <p className="text-xs text-slate-400 mt-1">Page background color for public view.</p>
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-sm font-medium text-slate-700 mb-2">Typography</label>
                            <div className="grid grid-cols-3 gap-4">
                                <button 
                                    onClick={() => setTheme({...theme, fontFamily: 'sans'})}
                                    className={`p-4 border rounded-xl text-center hover:border-primary-500 transition-all ${theme.fontFamily === 'sans' ? 'border-primary-500 bg-primary-50 ring-1 ring-primary-500' : 'border-slate-200'}`}
                                >
                                    <span className="block text-3xl font-sans mb-2 font-bold text-slate-800">Ag</span>
                                    <span className="text-xs text-slate-500 font-medium">Modern (Inter)</span>
                                </button>
                                <button 
                                    onClick={() => setTheme({...theme, fontFamily: 'serif'})}
                                    className={`p-4 border rounded-xl text-center hover:border-primary-500 transition-all ${theme.fontFamily === 'serif' ? 'border-primary-500 bg-primary-50 ring-1 ring-primary-500' : 'border-slate-200'}`}
                                >
                                    <span className="block text-3xl font-serif mb-2 font-bold text-slate-800">Ag</span>
                                    <span className="text-xs text-slate-500 font-medium">Elegant (Playfair)</span>
                                </button>
                                <button 
                                    onClick={() => setTheme({...theme, fontFamily: 'mono'})}
                                    className={`p-4 border rounded-xl text-center hover:border-primary-500 transition-all ${theme.fontFamily === 'mono' ? 'border-primary-500 bg-primary-50 ring-1 ring-primary-500' : 'border-slate-200'}`}
                                >
                                    <span className="block text-3xl font-mono mb-2 font-bold text-slate-800">Ag</span>
                                    <span className="text-xs text-slate-500 font-medium">Technical (Roboto)</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 p-6 bg-slate-50 rounded-xl border border-slate-200">
                        <h4 className="text-sm font-semibold text-slate-700 mb-4 uppercase tracking-wider">Preview</h4>
                        
                        <div 
                            className="p-8 rounded-xl shadow-sm border border-slate-200 max-w-md mx-auto"
                            style={{ backgroundColor: theme.backgroundColor }}
                        >
                            <div className="mb-6">
                                <h3 
                                    className="text-2xl font-bold mb-2"
                                    style={{ 
                                        color: '#1e293b',
                                        fontFamily: theme.fontFamily === 'serif' ? 'Playfair Display' : theme.fontFamily === 'mono' ? 'Roboto Mono' : 'Inter'
                                    }}
                                >
                                    {title || 'Survey Title'}
                                </h3>
                                <div className="h-1.5 w-24 rounded-full" style={{ backgroundColor: theme.primaryColor }}></div>
                            </div>
                            
                            <div className="space-y-4 mb-8">
                                <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                                <div className="h-4 bg-slate-200 rounded w-1/2"></div>
                            </div>

                            <button 
                                className="px-6 py-2.5 rounded-lg text-white text-sm font-medium shadow-md"
                                style={{ backgroundColor: theme.primaryColor }}
                            >
                                Submit Button
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};