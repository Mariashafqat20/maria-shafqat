import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import * as storage from '../services/storage';
import { Survey, Response, QuestionType } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export const SurveyAnalytics: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [survey, setSurvey] = useState<Survey | null>(null);
  const [responses, setResponses] = useState<Response[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      Promise.all([
        storage.getSurveyById(id),
        storage.getResponsesBySurveyId(id)
      ]).then(([s, r]) => {
        setSurvey(s || null);
        setResponses(r);
        setLoading(false);
      });
    }
  }, [id]);

  if (loading) return <div className="p-10 text-center">Loading analytics...</div>;
  if (!survey) return <div className="p-10 text-center">Survey not found</div>;

  const getChartData = (questionId: string) => {
    const counts: Record<string, number> = {};
    responses.forEach(r => {
      const answer = r.answers.find(a => a.questionId === questionId);
      if (answer) {
        const vals = Array.isArray(answer.value) ? answer.value : [answer.value];
        vals.forEach(v => {
          counts[v] = (counts[v] || 0) + 1;
        });
      }
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  };

  const getTextAnswers = (questionId: string) => {
      return responses
        .map(r => r.answers.find(a => a.questionId === questionId)?.value)
        .filter(v => v && typeof v === 'string');
  };

  const COLORS = ['#0ea5e9', '#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316'];

  return (
    <div className="max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">{survey.title} Results</h1>
        <p className="text-slate-500">
            Total Responses: <span className="font-bold text-slate-900">{responses.length}</span>
        </p>
      </div>

      <div className="space-y-8">
        {survey.questions.map((q) => (
          <div key={q.id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <h3 className="text-lg font-bold text-slate-800 mb-6 border-l-4 border-primary-500 pl-3">{q.title}</h3>

            {(q.type === QuestionType.MULTIPLE_CHOICE || q.type === QuestionType.CHECKBOX || q.type === QuestionType.RATING) && (
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={getChartData(q.id)} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e2e8f0" />
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" width={100} tick={{fill: '#475569', fontSize: 12}} />
                    <Tooltip 
                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                        cursor={{fill: '#f1f5f9'}}
                    />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={32}>
                        {getChartData(q.id).map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {q.type === QuestionType.TEXT && (
                <div className="bg-slate-50 rounded-lg p-4 max-h-60 overflow-y-auto space-y-2 border border-slate-100">
                    {getTextAnswers(q.id).map((ans, idx) => (
                        <div key={idx} className="bg-white p-3 rounded shadow-sm text-sm text-slate-700 border border-slate-100">
                            {ans}
                        </div>
                    ))}
                    {getTextAnswers(q.id).length === 0 && <p className="text-slate-400 text-sm italic">No text responses yet.</p>}
                </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};