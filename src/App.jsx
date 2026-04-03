import React, { useState, useEffect, useCallback, useMemo } from 'react';

// --- 数据：大阿卡纳 22张牌 ---
const MAJOR_ARCANA = [
  { id: 0, name: "愚者", en: "The Fool", numeral: "0" },
  { id: 1, name: "魔术师", en: "The Magician", numeral: "I" },
  { id: 2, name: "女祭司", en: "The High Priestess", numeral: "II" },
  { id: 3, name: "女皇", en: "The Empress", numeral: "III" },
  { id: 4, name: "皇帝", en: "The Emperor", numeral: "IV" },
  { id: 5, name: "教皇", en: "The Hierophant", numeral: "V" },
  { id: 6, name: "恋人", en: "The Lovers", numeral: "VI" },
  { id: 7, name: "战车", en: "The Chariot", numeral: "VII" },
  { id: 8, name: "力量", en: "Strength", numeral: "VIII" },
  { id: 9, name: "隐士", en: "The Hermit", numeral: "IX" },
  { id: 10, name: "命运之轮", en: "Wheel of Fortune", numeral: "X" },
  { id: 11, name: "正义", en: "Justice", numeral: "XI" },
  { id: 12, name: "倒吊人", en: "The Hanged Man", numeral: "XII" },
  { id: 13, name: "死神", en: "Death", numeral: "XIII" },
  { id: 14, name: "节制", en: "Temperance", numeral: "XIV" },
  { id: 15, name: "恶魔", en: "The Devil", numeral: "XV" },
  { id: 16, name: "高塔", en: "The Tower", numeral: "XVI" },
  { id: 17, name: "星星", en: "The Star", numeral: "XVII" },
  { id: 18, name: "月亮", en: "The Moon", numeral: "XVIII" },
  { id: 19, name: "太阳", en: "The Sun", numeral: "XIX" },
  { id: 20, name: "审判", en: "Judgement", numeral: "XX" },
  { id: 21, name: "世界", en: "The World", numeral: "XXI" }
];

const LAYOUTS = ['stack', 'spread', 'circle', 'grid', 'chaos'];

export default function TarotApp() {
  const [deck, setDeck] = useState(MAJOR_ARCANA);
  const [drawnCards, setDrawnCards] = useState([]);
  const [layoutMode, setLayoutMode] = useState('spread');
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const [cardStates, setCardStates] = useState(
    MAJOR_ARCANA.map(card => ({
      id: card.id,
      isFlipped: false,
      isDrawn: false,
      offsetX: 0,
      offsetY: 0,
      rotateZ: 0,
    }))
  );

  // --- 布局引擎 ---
  const calculateTransform = useCallback((index, total, state, mode) => {
    if (state.isDrawn) {
      const drawnIndex = drawnCards.findIndex(c => c.id === state.id);
      const totalDrawn = drawnCards.length;
      const startX = -((totalDrawn - 1) * 160) / 2;
      return {
        x: startX + drawnIndex * 160,
        y: 200,
        rotate: 0,
        zIndex: 100 + drawnIndex,
        scale: 1.2
      };
    }

    const centerX = 0;
    const centerY = -100;

    switch (mode) {
      case 'stack':
        return {
          x: centerX + index * 2,
          y: centerY + index * 2,
          rotate: 0,
          zIndex: index,
          scale: 1
        };
      case 'spread': {
        const spreadAngle = 120;
        const startAngle = -spreadAngle / 2;
        const anglePerCard = total > 1 ? spreadAngle / (total - 1) : 0;
        const currentAngle = startAngle + index * anglePerCard;
        const radius = 600;
        const x = centerX + Math.sin(currentAngle * (Math.PI / 180)) * radius;
        const y = centerY + radius - Math.cos(currentAngle * (Math.PI / 180)) * radius;
        return { x, y: y - 300, rotate: currentAngle, zIndex: index, scale: 1 };
      }
      case 'circle': {
        const angle = (index / total) * Math.PI * 2;
        const radius = 250;
        return {
          x: centerX + Math.cos(angle) * radius,
          y: centerY + Math.sin(angle) * radius,
          rotate: (angle * 180) / Math.PI + 90,
          zIndex: index,
          scale: 0.8
        };
      }
      case 'grid': {
        const cols = 7;
        const row = Math.floor(index / cols);
        const col = index % cols;
        const xSpacing = 110;
        const ySpacing = 160;
        const startX = -((cols - 1) * xSpacing) / 2;
        const startY = -((Math.ceil(total / cols) - 1) * ySpacing) / 2;
        return {
          x: centerX + startX + col * xSpacing,
          y: centerY + startY + row * ySpacing,
          rotate: 0,
          zIndex: index,
          scale: 0.7
        };
      }
      case 'chaos':
        return {
          x: centerX + state.offsetX,
          y: centerY + state.offsetY,
          rotate: state.rotateZ,
          zIndex: Math.floor(Math.random() * 100),
          scale: 0.6 + Math.random() * 0.6
        };
      default:
        return { x: 0, y: 0, rotate: 0, zIndex: index, scale: 1 };
    }
  }, [drawnCards]);

  // --- 动作控制器 ---
  const shuffleAndChaos = useCallback(() => {
    setCardStates(prev => prev.map(card => ({
      ...card,
      offsetX: (Math.random() - 0.5) * 800,
      offsetY: (Math.random() - 0.5) * 600,
      rotateZ: (Math.random() - 0.5) * 360,
    })));
  }, []);

  const drawCard = useCallback(() => {
    setCardStates(prev => {
      const undrawnCards = prev.filter(c => !c.isDrawn);
      if (undrawnCards.length === 0) return prev;

      const randomIndex = Math.floor(Math.random() * undrawnCards.length);
      const cardToDraw = undrawnCards[randomIndex];

      setDrawnCards(current => [...current, MAJOR_ARCANA.find(c => c.id === cardToDraw.id)]);

      return prev.map(c =>
        c.id === cardToDraw.id
          ? { ...c, isDrawn: true, isFlipped: true }
          : c
      );
    });
  }, []);

  const resetDeck = () => {
    setDrawnCards([]);
    setCardStates(MAJOR_ARCANA.map(card => ({
      id: card.id,
      isFlipped: false,
      isDrawn: false,
      offsetX: 0,
      offsetY: 0,
      rotateZ: 0,
    })));
    setLayoutMode('spread');
    setIsAutoPlaying(false);
  };

  // --- 自动化循环 ---
  useEffect(() => {
    let interval;
    if (isAutoPlaying) {
      interval = setInterval(() => {
        const action = Math.random();
        if (action < 0.4) {
          const newLayout = LAYOUTS[Math.floor(Math.random() * LAYOUTS.length)];
          if (newLayout === 'chaos') shuffleAndChaos();
          setLayoutMode(newLayout);
        } else if (action < 0.7) {
          if (drawnCards.length < 5) drawCard();
          else if (drawnCards.length >= 5 && Math.random() > 0.5) resetDeck();
        } else {
          setCardStates(prev => prev.map(c =>
            !c.isDrawn ? { ...c, isFlipped: Math.random() > 0.8 } : c
          ));
        }
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [isAutoPlaying, drawnCards.length, drawCard, shuffleAndChaos]);

  useEffect(() => {
    shuffleAndChaos();
  }, [shuffleAndChaos]);

  return (
    <div className="relative w-full h-screen bg-slate-950 text-slate-200 overflow-hidden font-sans flex flex-col items-center justify-center">
      <div className="absolute top-0 z-50 w-full p-4 flex flex-wrap justify-center gap-4 bg-slate-900/50 backdrop-blur-md border-b border-slate-800/50">
        <div className="flex gap-2 items-center mr-8">
          <span className="text-sm text-slate-400 font-bold uppercase tracking-widest">布局变换</span>
          {LAYOUTS.map(mode => (
            <button
              key={mode}
              onClick={() => {
                if (mode === 'chaos') shuffleAndChaos();
                setLayoutMode(mode);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                layoutMode === mode
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              {mode.toUpperCase()}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          <button
            onClick={drawCard}
            disabled={drawnCards.length >= MAJOR_ARCANA.length}
            className="px-4 py-1.5 text-sm font-bold bg-emerald-600 hover:bg-emerald-500 rounded-md disabled:opacity-50 transition-colors shadow-lg shadow-emerald-600/20"
          >
            抽取卡牌
          </button>
          <button
            onClick={() => setIsAutoPlaying(!isAutoPlaying)}
            className={`px-4 py-1.5 text-sm font-bold rounded-md transition-all shadow-lg ${
              isAutoPlaying
                ? 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/30 animate-pulse'
                : 'bg-violet-600 hover:bg-violet-500 shadow-violet-600/30'
            }`}
          >
            {isAutoPlaying ? '停止自动演绎' : '开启自动演绎'}
          </button>
          <button
            onClick={resetDeck}
            className="px-4 py-1.5 text-sm font-bold bg-slate-700 hover:bg-slate-600 rounded-md transition-colors"
          >
            重置
          </button>
        </div>
      </div>

      <div className="relative w-full h-full flex items-center justify-center perspective-[1200px]">
        {MAJOR_ARCANA.map((card, index) => {
          const state = cardStates.find(c => c.id === card.id);
          const transformData = calculateTransform(index, MAJOR_ARCANA.length, state, layoutMode);

          return (
            <div
              key={card.id}
              className="absolute w-24 h-40 sm:w-32 sm:h-48 md:w-40 md:h-60 rounded-xl cursor-pointer select-none transition-all duration-1000 ease-[cubic-bezier(0.25,0.1,0.25,1)]"
              style={{
                transform: `
                  translate(-50%, -50%)
                  translate3d(${transformData.x}px, ${transformData.y}px, 0)
                  rotate(${transformData.rotate}deg)
                  scale(${transformData.scale})
                `,
                zIndex: transformData.zIndex,
                transformStyle: 'preserve-3d'
              }}
              onClick={() => {
                if (!state.isDrawn) {
                  setCardStates(prev => prev.map(c =>
                    c.id === card.id ? { ...c, isFlipped: !c.isFlipped } : c
                  ));
                }
              }}
            >
              <div
                className="relative w-full h-full rounded-xl shadow-2xl transition-transform duration-700 ease-in-out"
                style={{
                  transformStyle: 'preserve-3d',
                  transform: state.isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)'
                }}
              >
                <div
                  className="absolute inset-0 w-full h-full rounded-xl bg-slate-800 border-2 border-indigo-900/50 flex flex-col items-center justify-center overflow-hidden"
                  style={{ backfaceVisibility: 'hidden' }}
                >
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-indigo-900/40 via-slate-900 to-black"></div>
                  <div className="w-16 h-24 border border-indigo-500/30 rounded-full flex items-center justify-center relative z-10">
                    <div className="w-12 h-12 border border-indigo-400/20 rotate-45"></div>
                  </div>
                </div>

                <div
                  className="absolute inset-0 w-full h-full rounded-xl bg-slate-100 border-4 border-amber-100 flex flex-col items-center overflow-hidden"
                  style={{
                    backfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                    boxShadow: 'inset 0 0 20px rgba(0,0,0,0.1)'
                  }}
                >
                  <div className="w-full h-8 bg-amber-50/80 border-b border-amber-200 flex items-center justify-center text-slate-800 font-serif font-bold text-sm md:text-base">
                    {card.numeral}
                  </div>
                  <div className="flex-1 w-full bg-slate-200/50 flex flex-col items-center justify-center p-2 text-center relative overflow-hidden">
                    <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-amber-600 via-transparent to-transparent"></div>
                    <span className="text-xl md:text-3xl mb-2 filter drop-shadow-md relative z-10 text-slate-700">✧</span>
                    <span className="font-serif font-bold text-slate-800 text-sm md:text-lg relative z-10">{card.name}</span>
                    <span className="font-serif text-slate-500 text-xs mt-1 relative z-10">{card.en}</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="absolute bottom-4 left-4 z-50 text-xs text-slate-500 font-mono bg-slate-900/60 p-2 rounded backdrop-blur-sm pointer-events-none">
        <p>已抽取: {drawnCards.length} / {MAJOR_ARCANA.length}</p>
        <p>当前布局: {layoutMode.toUpperCase()}</p>
        <p>自动演绎状态: {isAutoPlaying ? '运行中 (Interval 2.5s)' : '已停止'}</p>
      </div>
    </div>
  );
}
