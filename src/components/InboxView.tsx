import React, { useMemo, useState } from 'react';
import { SUBJECTS, SUBJECT_MAP } from '../constants/subjects';
import type { DonationItem, SubjectId } from '../types';
import { filterDonationsBySubject } from '../utils/validation';
import { MascotAvatar } from './MascotAvatar';

interface InboxViewProps {
  donations: DonationItem[];
  loading: boolean;
  onDeleteDonation: (id: string) => Promise<void>;
  onOpenLightbox: (src: string) => void;
}

export function InboxView({
  donations,
  loading,
  onDeleteDonation,
  onOpenLightbox,
}: InboxViewProps) {
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | 'all'>('all');

  const filtered = useMemo(
    () => filterDonationsBySubject(donations, selectedSubject),
    [donations, selectedSubject]
  );

  return (
    <section aria-label="Eingegangene Spenden">
      <div className="bg-gradient-to-br from-[#0b2545] via-[#0d9488] to-[#16a34a] text-white p-6 sm:p-7 rounded-3xl mb-6 shadow-md">
        <h2 className="text-2xl font-bold mb-1.5">Eingegangene Spenden</h2>
        <p className="text-sm text-white/90 max-w-2xl">
          Hier siehst du alle Fotos von Mitschriften, die deine Klasse
          hochgeladen hat. Tippe auf ein Foto, um es zu vergrößern.
        </p>
      </div>

      <div className="flex flex-wrap gap-2 mb-6" role="group" aria-label="Spenden filtern">
        <button
          type="button"
          onClick={() => setSelectedSubject('all')}
          className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
            selectedSubject === 'all'
              ? 'bg-[#0b2545] text-white border-transparent'
              : 'bg-white text-slate-600 border-[#d8e6df] hover:text-[#0b2545]'
          }`}
        >
          Alle Fächer
        </button>
        {SUBJECTS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSelectedSubject(s.id)}
            className={`px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
              selectedSubject === s.id
                ? 'bg-[#0b2545] text-white border-transparent'
                : 'bg-white text-slate-600 border-[#d8e6df] hover:text-[#0b2545]'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="bg-white border border-[#d8e6df] rounded-2xl p-10 text-center text-slate-500 text-sm">
          Spenden werden geladen...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white border-2 border-dashed border-[#d8e6df] rounded-2xl p-10 text-center">
          <div className="w-20 h-24 mx-auto mb-3 flex items-center justify-center drop-shadow-[0_8px_14px_rgba(11,37,69,0.16)] animate-mascot-float">
            <MascotAvatar mood="neutral" className="w-full h-full" />
          </div>
          <h3 className="text-lg font-bold text-[#0b2545] mb-1">
            Keine eingegangenen Spenden
          </h3>
          <p className="text-sm text-slate-500">
            Sobald Mitschüler Fotos hochladen, erscheinen sie genau hier.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((item) => {
            const meta = SUBJECT_MAP[item.subject];
            return (
              <article
                key={item.id}
                className="bg-white rounded-2xl p-5 border border-[#d8e6df] shadow-xs flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="text-xs font-semibold text-slate-500 mb-1.5">
                    <span className="text-[#0d9488] uppercase tracking-wide">
                      {meta?.label || item.subject}
                    </span>
                    <span className="mx-1.5">·</span>
                    <span>{item.images.length} Foto(s)</span>
                  </div>
                  <h3 className="font-bold text-[#0b2545] text-base mb-1">
                    {item.note}
                  </h3>
                  <p className="text-xs text-slate-500">Von: {item.senderName}</p>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {item.images.map((src, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => onOpenLightbox(src)}
                      aria-label={`Foto ${idx + 1} von ${item.senderName} vergrößern`}
                      className="aspect-square rounded-xl overflow-hidden border border-[#d8e6df] cursor-zoom-in"
                    >
                      <img
                        src={src}
                        alt="Mitschriften"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteDonation(item.id)}
                  className="self-end px-3.5 py-2 rounded-xl border border-red-200 bg-red-50 text-red-700 text-xs font-semibold cursor-pointer hover:bg-red-100"
                >
                  Erledigt / Löschen
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
