import React from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, XCircle } from 'lucide-react';
import type { DiagramLabelTask } from '../../types';

interface BoneDiagramsProps {
  task: DiagramLabelTask;
  answers: Record<string, string>;
  activePinId: string | null;
  hoveredPinId?: string | null;
  onSelectPin: (pinId: string) => void;
  showResults: boolean;
}

export function BoneDiagramCanvas({
  task,
  answers,
  activePinId,
  hoveredPinId = null,
  onSelectPin,
  showResults,
}: BoneDiagramsProps) {
  const isLongSection =
    task.diagram === 'long_bone' || task.diagram === 'bone_layers';

  return (
    <div className="relative w-full bg-[#f8fafc] border border-slate-200 rounded-2xl overflow-hidden select-none">
      {isLongSection ? (
        <svg
          viewBox="0 0 400 500"
          className="w-full max-h-[430px] mx-auto block"
          role="img"
          aria-label={
            task.diagram === 'bone_layers'
              ? 'Feinbau und Schichten des Röhrenknochens'
              : 'Längsschnitt und Zonen eines Röhrenknochens'
          }
        >
          <defs>
            <linearGradient id="boneOuterGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#e2d9c8" />
              <stop offset="50%" stopColor="#f5efe2" />
              <stop offset="100%" stopColor="#dcd2be" />
            </linearGradient>
            <linearGradient id="yellowMarrowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#eab308" stopOpacity="0.72" />
            </linearGradient>
            <linearGradient id="redMarrowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#dc2626" stopOpacity="0.78" />
              <stop offset="100%" stopColor="#b91c1c" stopOpacity="0.58" />
            </linearGradient>
            <pattern
              id="spongiosaMesh"
              width="10"
              height="10"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 0 5 Q 2.5 0 5 5 T 10 5 M 5 0 Q 10 2.5 5 5 T 5 10"
                fill="none"
                stroke="#b49a78"
                strokeWidth="1.2"
                strokeOpacity="0.7"
              />
            </pattern>
          </defs>

          {/* Subtle medical coordinate grid */}
          <g stroke="#e2e8f0" strokeWidth="0.6" opacity="0.55">
            <line x1="80" y1="0" x2="80" y2="500" />
            <line x1="200" y1="0" x2="200" y2="500" />
            <line x1="320" y1="0" x2="320" y2="500" />
            <line x1="0" y1="125" x2="400" y2="125" />
            <line x1="0" y1="250" x2="400" y2="250" />
            <line x1="0" y1="375" x2="400" y2="375" />
          </g>

          {/* Outer Periost highlight when in bone_layers mode */}
          {task.diagram === 'bone_layers' && (
            <path
              d="M 148 162 L 148 342"
              stroke="#0d9488"
              strokeWidth="4.5"
              strokeLinecap="round"
              opacity="0.85"
            />
          )}

          {/* Outer bone silhouette */}
          <path
            d="M 150 42
               C 122 42, 108 64, 114 92
               C 120 116, 146 132, 152 162
               L 152 342
               C 146 372, 120 388, 115 412
               C 110 440, 128 462, 160 462
               C 178 462, 188 450, 200 450
               C 212 450, 222 462, 240 462
               C 272 462, 290 440, 285 412
               C 280 388, 254 372, 248 342
               L 248 162
               C 254 132, 280 116, 286 92
               C 292 64, 278 42, 250 42
               C 230 42, 218 52, 200 52
               C 182 52, 170 42, 150 42 Z"
            fill="url(#boneOuterGrad)"
            stroke="#64748b"
            strokeWidth="2.4"
          />

          {/* Hyaliner Knorpel top & bottom */}
          <path
            d="M 136 45 C 154 34, 174 34, 200 42 C 226 34, 246 34, 264 45 C 246 53, 226 57, 200 56 C 174 57, 154 53, 136 45 Z"
            fill="#bae6fd"
            stroke="#0284c7"
            strokeWidth="1.6"
          />
          <path
            d="M 142 460 C 160 467, 180 467, 200 458 C 220 467, 240 467, 258 460 C 242 453, 222 450, 200 451 C 178 450, 158 453, 142 460 Z"
            fill="#bae6fd"
            stroke="#0284c7"
            strokeWidth="1.4"
          />

          {/* Spongiosa top & bottom */}
          <path
            d="M 128 70 C 138 56, 172 56, 200 60 C 228 56, 262 56, 272 70 C 274 96, 252 120, 240 144 L 160 144 C 148 120, 126 96, 128 70 Z"
            fill="url(#redMarrowGrad)"
            opacity="0.25"
          />
          <path
            d="M 128 70 C 138 56, 172 56, 200 60 C 228 56, 262 56, 272 70 C 274 96, 252 120, 240 144 L 160 144 C 148 120, 126 96, 128 70 Z"
            fill="url(#spongiosaMesh)"
            stroke="#c2a986"
            strokeWidth="1"
          />
          <path
            d="M 160 360 L 240 360 C 252 384, 274 406, 270 432 C 260 448, 226 448, 200 443 C 174 448, 140 448, 130 432 C 126 406, 148 384, 160 360 Z"
            fill="url(#spongiosaMesh)"
            stroke="#c2a986"
            strokeWidth="1"
          />

          {/* Epiphysenfuge */}
          <path
            d="M 146 138 Q 200 146 254 138"
            fill="none"
            stroke="#0d9488"
            strokeWidth="4"
            strokeDasharray="6 3"
            strokeLinecap="round"
          />

          {/* Kompakta cortical walls */}
          <path
            d="M 154 152 L 176 156 L 176 350 L 154 354 Z"
            fill="#d6ccb8"
            stroke="#8b7e6a"
            strokeWidth="1.2"
          />
          <path
            d="M 246 152 L 224 156 L 224 350 L 246 354 Z"
            fill="#d6ccb8"
            stroke="#8b7e6a"
            strokeWidth="1.2"
          />

          {/* Markhöhle mit Gelbem Knochenmark */}
          <rect
            x="178"
            y="162"
            width="44"
            height="184"
            rx="16"
            fill="url(#yellowMarrowGrad)"
            stroke="#b45309"
            strokeOpacity="0.45"
            strokeWidth="1.2"
          />

          {/* Endost inner lining */}
          <rect
            x="176"
            y="160"
            width="48"
            height="188"
            rx="17"
            fill="none"
            stroke={task.diagram === 'bone_layers' ? '#0b2545' : '#94a3b8'}
            strokeWidth={task.diagram === 'bone_layers' ? '2' : '1'}
            strokeDasharray={task.diagram === 'bone_layers' ? '4 2' : undefined}
          />

          {/* Arterie entering shaft */}
          <path
            d="M 278 308 Q 252 308 232 292 T 206 270 M 232 292 Q 218 320 202 332"
            fill="none"
            stroke="#dc2626"
            strokeWidth="2.8"
            strokeLinecap="round"
          />

          {task.diagram === 'long_bone' ? (
            <>
              {/* Proximal Epiphyse bracket on left top */}
              <path
                d="M 102 44 L 86 44 L 86 122 L 102 122"
                fill="none"
                stroke="#0b2545"
                strokeWidth="2"
                strokeLinecap="round"
              />
              {/* Metaphyse bracket on right upper */}
              <path
                d="M 272 114 L 288 114 L 288 148 L 272 148"
                fill="none"
                stroke="#0d9488"
                strokeWidth="2"
                strokeLinecap="round"
              />
              {/* Diaphyse bracket on right shaft */}
              <path
                d="M 288 158 L 304 158 L 304 348 L 288 348"
                fill="none"
                stroke="#0b2545"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <line x1="304" y1="253" x2="314" y2="253" stroke="#0b2545" strokeWidth="2.2" />
              {/* Leader lines to Kompakta & Spongiosa */}
              <line x1="162" y1="260" x2="112" y2="260" stroke="#0b2545" strokeWidth="1.5" strokeDasharray="3 2" />
              <line x1="168" y1="95" x2="138" y2="95" stroke="#0b2545" strokeWidth="1.5" strokeDasharray="3 2" />
            </>
          ) : (
            <>
              {/* Distal Epiphyse bracket on left bottom */}
              <path
                d="M 102 380 L 86 380 L 86 460 L 102 460"
                fill="none"
                stroke="#0b2545"
                strokeWidth="2"
                strokeLinecap="round"
              />
              {/* Leader lines for Periost, Endost, Arterie */}
              <line x1="148" y1="280" x2="108" y2="280" stroke="#0d9488" strokeWidth="1.8" strokeDasharray="3 2" />
              <line x1="176" y1="220" x2="166" y2="220" stroke="#0b2545" strokeWidth="1.8" />
            </>
          )}
        </svg>
      ) : (
        <svg
          viewBox="0 0 600 260"
          className="w-full max-h-[300px] mx-auto block"
          role="img"
          aria-label="Schematische Darstellung der fünf Knochentypen"
        >
          {[120, 240, 360, 480].map((x) => (
            <line
              key={x}
              x1={x}
              y1="20"
              x2={x}
              y2="240"
              stroke="#e2e8f0"
              strokeWidth="1"
              strokeDasharray="4 4"
            />
          ))}

          {/* 1. Röhrenknochen */}
          <g transform="translate(65, 130)">
            <path
              d="M -14 -72 C -26 -72, -30 -56, -20 -46 L -10 -34 L -10 42 L -22 56 C -30 66, -22 78, -8 76 C -2 75, 2 75, 8 76 C 22 78, 30 66, 22 56 L 10 42 L 10 -34 L 20 -46 C 30 -56, 26 -72, 14 -72 C 6 -72, 2 -65, -4 -66 C -8 -68, -10 -72, -14 -72 Z"
              fill="#f1e9d8"
              stroke="#475569"
              strokeWidth="2.2"
            />
          </g>

          {/* 2. Kurze Knochen */}
          <g transform="translate(180, 130)">
            <rect x="-32" y="-34" width="28" height="24" rx="7" fill="#f1e9d8" stroke="#475569" strokeWidth="2" />
            <rect x="2" y="-36" width="28" height="26" rx="7" fill="#e8dec9" stroke="#475569" strokeWidth="2" />
            <rect x="-34" y="-4" width="30" height="26" rx="7" fill="#e8dec9" stroke="#475569" strokeWidth="2" />
            <rect x="2" y="-2" width="30" height="28" rx="7" fill="#f1e9d8" stroke="#475569" strokeWidth="2" />
          </g>

          {/* 3. Flacher Knochen (Sternum) */}
          <g transform="translate(300, 130)">
            <path
              d="M -24 -64 L 24 -64 L 30 -34 L 15 -24 L 18 46 L 0 74 L -18 46 L -15 -24 L -30 -34 Z"
              fill="#f1e9d8"
              stroke="#475569"
              strokeWidth="2.2"
            />
            <line x1="-15" y1="-24" x2="15" y2="-24" stroke="#94a3b8" strokeWidth="1.5" />
          </g>

          {/* 4. Irregulärer Knochen (Wirbel) */}
          <g transform="translate(420, 130)">
            <path
              d="M -26 -24 C -26 -42, 26 -42, 26 -24 C 26 -10, 18 0, 28 8 L 50 10 L 46 24 L 20 18 L 8 64 L -8 64 L -20 18 L -46 24 L -50 10 L -28 8 C -18 0, -26 -10, -26 -24 Z"
              fill="#f1e9d8"
              stroke="#475569"
              strokeWidth="2.2"
            />
            <ellipse cx="0" cy="4" rx="11" ry="9" fill="#ffffff" stroke="#64748b" strokeWidth="1.8" />
          </g>

          {/* 5. Sesambein (Patella in Sehne) */}
          <g transform="translate(534, 130)">
            <path
              d="M -14 -72 Q 0 -30 -18 0 Q -20 35 -12 72 L 12 72 Q 20 35 18 0 Q 0 -30 14 -72 Z"
              fill="#cbd5e1"
              fillOpacity="0.55"
              stroke="#64748b"
              strokeWidth="1.8"
              strokeDasharray="4 3"
            />
            <path
              d="M -22 -14 C -22 -30, 22 -30, 22 -14 C 22 6, 10 26, 0 28 C -10 26, -22 6, -22 -14 Z"
              fill="#f1e9d8"
              stroke="#0b2545"
              strokeWidth="2.4"
            />
          </g>
        </svg>
      )}

      {/* Interactive Pin Markers */}
      {task.pins.map((pin) => {
        const assigned = answers[pin.id];
        const isActive = activePinId === pin.id;
        const isHoveredDrop = hoveredPinId === pin.id;
        const isCorrect = assigned === pin.correctLabel;

        let markerStyle =
          'bg-[#0b2545] text-white border-white hover:scale-110';
        if (showResults) {
          markerStyle = isCorrect
            ? 'bg-emerald-600 text-white border-white'
            : 'bg-red-600 text-white border-white';
        } else if (isHoveredDrop) {
          markerStyle =
            'bg-[#0d9488] text-white border-white ring-4 ring-emerald-400/60 scale-125 shadow-lg';
        } else if (isActive) {
          markerStyle =
            'bg-[#0d9488] text-white border-white ring-4 ring-[#0d9488]/30 scale-110';
        } else if (assigned) {
          markerStyle = 'bg-emerald-700 text-white border-white';
        }

        return (
          <motion.button
            key={`${pin.id}-${assigned || 'empty'}`}
            type="button"
            data-drop-task={task.id}
            data-drop-pin={pin.id}
            onClick={() => onSelectPin(pin.id)}
            initial={assigned && !showResults ? { scale: 1.25 } : false}
            animate={{ scale: isHoveredDrop ? 1.25 : isActive ? 1.1 : 1 }}
            whileTap={{ scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 420, damping: 22 }}
            style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
            aria-label={`Punkt ${pin.number}${assigned ? `: ${assigned}` : ''}`}
            className={`absolute -translate-x-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 font-mono text-xs sm:text-sm font-bold shadow-md flex items-center justify-center cursor-pointer transition-colors ${markerStyle}`}
          >
            {showResults ? (
              isCorrect ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <XCircle className="w-4 h-4" />
              )
            ) : (
              pin.number
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
