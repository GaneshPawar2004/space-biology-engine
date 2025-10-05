'use client';

import type { Publication, Summaries } from '@/lib/types';
import PublicationCard from './publication-card';

type PublicationListProps = {
  publications: Publication[];
  searchQuery: string;
  summaries: Summaries;
  updateSummary: (id: string, summary: string) => void;
};

export default function PublicationList({
  publications,
  searchQuery,
  summaries,
  updateSummary,
}: PublicationListProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {publications.map(pub => (
        <PublicationCard
          key={pub.id}
          publication={pub}
          searchQuery={searchQuery}
          summary={summaries[pub.id]}
          updateSummary={updateSummary}
        />
      ))}
    </div>
  );
}

    