import React, { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { BarChart3, PieChart, Sparkles } from 'lucide-react';
import { RollHistoryItem } from '../types';

interface DiceFrequencyChartProps {
  history: RollHistoryItem[];
  darkMode?: boolean;
}

type FrequencyMode = 'pips' | 'totals';

export const DiceFrequencyChart: React.FC<DiceFrequencyChartProps> = ({
  history,
  darkMode = false,
}) => {
  const [mode, setMode] = useState<FrequencyMode>('pips');

  // Compute frequencies of individual dice faces (1-6)
  const pipData = useMemo(() => {
    const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    let totalDice = 0;

    history.forEach((roll) => {
      roll.diceValues.forEach((val) => {
        if (counts[val] !== undefined) {
          counts[val] += 1;
          totalDice += 1;
        }
      });
    });

    return [1, 2, 3, 4, 5, 6].map((face) => {
      const count = counts[face] || 0;
      const percentage = totalDice > 0 ? ((count / totalDice) * 100).toFixed(1) : '0.0';
      return {
        label: `Face ${face}`,
        face: `${face}`,
        count,
        percentage,
      };
    });
  }, [history]);

  // Compute frequencies of final roll totals
  const totalData = useMemo(() => {
    if (history.length === 0) return [];
    const counts: Record<number, number> = {};
    history.forEach((roll) => {
      counts[roll.total] = (counts[roll.total] || 0) + 1;
    });

    const uniqueTotals = Object.keys(counts)
      .map(Number)
      .sort((a, b) => a - b);

    return uniqueTotals.map((tot) => ({
      label: `Total ${tot}`,
      face: `${tot}`,
      count: counts[tot],
      percentage: ((counts[tot] / history.length) * 100).toFixed(1),
    }));
  }, [history]);

  const activeData = mode === 'pips' ? pipData : totalData;
  const totalRollsCount = history.length;
  const totalPipsCount = history.reduce((acc, curr) => acc + curr.diceValues.length, 0);

  // Highest frequency calculation for highlighting
  const maxCount = Math.max(...activeData.map((d) => d.count), 0);

  // Colors for faces: special colors for 1 (danger/red), 6 (critical/cyan), middle (amber/digital)
  const getBarColor = (faceStr: string, count: number) => {
    if (count === 0) return darkMode ? '#22344a' : '#ded7c8';

    if (mode === 'pips') {
      if (faceStr === '1') return '#ba1a1a'; // Classic 1 pip red
      if (faceStr === '6') return '#00a8e8'; // Classic 6 pip digital cyan
      if (faceStr === '5') return '#00658d';
      return '#f33509'; // Tactical accent
    } else {
      if (count === maxCount && maxCount > 0) return '#00a8e8';
      return '#f33509';
    }
  };

  return (
    <div className="w-full bg-[#fcfaf6] border-2 border-[#cfc5b8] rounded-xl p-3 sm:p-4 tactile-shadow flex flex-col gap-3">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ede7db] pb-2">
        <div className="flex items-center gap-2">
          <div className="p-1 rounded bg-[#ded7c8] text-[#24201c]">
            <BarChart3 className="w-3.5 h-3.5" />
          </div>
          <div>
            <h3 className="text-xs font-mono-tag font-bold tracking-wider uppercase text-[#24201c]">
              DISTRIBUIÇÃO DE FREQUÊNCIA DOS DADOS
            </h3>
            <span className="text-[10px] font-mono-tag text-[#8e8477]">
              {totalRollsCount} {totalRollsCount === 1 ? 'rolagem' : 'rolagens'} • {totalPipsCount} dados analisados
            </span>
          </div>
        </div>

        {/* View mode toggle: Faces (1-6) or Totais */}
        <div className="flex items-center gap-1 bg-[#ede7db] p-0.5 rounded-md border border-[#cfc5b8]">
          <button
            onClick={() => setMode('pips')}
            className={`px-2 py-0.5 rounded text-[10px] font-mono-tag font-bold transition-all ${
              mode === 'pips'
                ? 'bg-[#004c6b] text-white shadow-xs'
                : 'text-[#5c554b] hover:text-[#24201c]'
            }`}
          >
            Faces (1-6)
          </button>
          <button
            onClick={() => setMode('totals')}
            className={`px-2 py-0.5 rounded text-[10px] font-mono-tag font-bold transition-all ${
              mode === 'totals'
                ? 'bg-[#004c6b] text-white shadow-xs'
                : 'text-[#5c554b] hover:text-[#24201c]'
            }`}
          >
            Totais Finais
          </button>
        </div>
      </div>

      {/* Chart container or empty state */}
      {totalRollsCount === 0 ? (
        <div className="py-8 text-center text-xs font-mono-tag text-[#8e8477] flex flex-col items-center gap-1.5">
          <PieChart className="w-6 h-6 text-[#a59c90] stroke-1" />
          <span>Ainda não há dados suficientes para gerar o gráfico estatístico.</span>
          <span className="text-[10px] text-[#a59c90]">Faça rolagens na arena para registrar a telemetria!</span>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {/* Main Bar Chart */}
          <div className="h-44 sm:h-48 w-full pt-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={activeData}
                margin={{ top: 12, right: 8, left: -22, bottom: 0 }}
              >
                <XAxis
                  dataKey="face"
                  tick={{
                    fontSize: 11,
                    fontFamily: 'Space Mono',
                    fill: darkMode ? '#94a3b8' : '#5c554b',
                    fontWeight: 700,
                  }}
                  tickLine={false}
                  axisLine={{ stroke: darkMode ? '#2e435e' : '#ded7c8', strokeWidth: 1.5 }}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{
                    fontSize: 10,
                    fontFamily: 'Space Mono',
                    fill: darkMode ? '#94a3b8' : '#5c554b',
                  }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: darkMode ? 'rgba(0, 229, 255, 0.08)' : 'rgba(0, 168, 232, 0.08)' }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      return (
                        <div className="bg-[#24201c] text-white p-2 rounded border border-[#5c554b] tactile-shadow text-[11px] font-mono-tag z-50">
                          <div className="font-bold text-[#f33509]">{data.label}</div>
                          <div className="text-white mt-0.5">
                            Ocorrências: <span className="font-bold text-[#00a8e8]">{data.count}x</span>
                          </div>
                          <div className="text-[#a59c90] text-[10px]">
                            Proporção: {data.percentage}%
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Bar
                  dataKey="count"
                  radius={[4, 4, 0, 0]}
                  isAnimationActive={true}
                  animationDuration={600}
                >
                  {activeData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={getBarColor(entry.face, entry.count)}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Quick Metrics Pills */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 pt-2 border-t border-[#ede7db]">
            {mode === 'pips' ? (
              pipData.map((p) => {
                const isMax = p.count === maxCount && maxCount > 0;
                return (
                  <div
                    key={p.face}
                    className={`text-center p-1.5 rounded border transition-all ${
                      isMax
                        ? 'bg-[#c6e7ff]/60 border-[#83cfff] text-[#004c6b]'
                        : 'bg-[#ede7db]/50 border-[#cfc5b8] text-[#5c554b]'
                    }`}
                  >
                    <div className="text-[10px] font-mono-tag uppercase font-bold">
                      D6 [{p.face}]
                    </div>
                    <div className="font-display font-black text-xs sm:text-sm text-[#24201c]">
                      {p.count}x
                    </div>
                    <div className="text-[9px] font-mono-tag text-[#8e8477]">
                      {p.percentage}%
                    </div>
                  </div>
                );
              })
            ) : (
              totalData.slice(0, 6).map((t) => (
                <div
                  key={t.face}
                  className="text-center p-1.5 rounded border bg-[#ede7db]/50 border-[#cfc5b8] text-[#5c554b]"
                >
                  <div className="text-[10px] font-mono-tag uppercase font-bold">
                    Tot {t.face}
                  </div>
                  <div className="font-display font-black text-xs sm:text-sm text-[#24201c]">
                    {t.count}x
                  </div>
                  <div className="text-[9px] font-mono-tag text-[#8e8477]">
                    {t.percentage}%
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
