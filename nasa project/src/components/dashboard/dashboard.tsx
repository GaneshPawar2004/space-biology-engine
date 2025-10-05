'use client';

import * as React from 'react';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
} from '@/components/ui/sidebar';
import type { ActiveFilters, Publication, Summaries } from '@/lib/types';
import { Toaster } from '@/components/ui/toaster';
import DashboardSidebar from './sidebar';
import PublicationList from './publication-list';
import InsightGenerator from './insight-generator';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Search } from 'lucide-react';
import { Logo } from '../icons';

export function Dashboard({ publications }: { publications: Publication[] }) {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [activeFilters, setActiveFilters] = React.useState<ActiveFilters>({
    topics: [],
  });
  const [summaries, setSummaries] = React.useState<Summaries>({});

  const allTopics = React.useMemo(() => {
    const topics = new Set<string>();
    publications.forEach(p => p.keywords.forEach(k => topics.add(k)));
    return Array.from(topics);
  }, [publications]);

  const updateSummary = (id: string, summary: string) => {
    setSummaries(prev => ({ ...prev, [id]: summary }));
  };

  const filteredPublications = React.useMemo(() => {
    return publications.filter(pub => {
      const searchLower = searchQuery.toLowerCase();
      const matchesSearch =
        pub.title.toLowerCase().includes(searchLower) ||
        pub.authors.some(author => author.toLowerCase().includes(searchLower));

      const matchesFilters =
        activeFilters.topics.length === 0 ||
        activeFilters.topics.some(topic =>
          pub.keywords.map(k => k.toLowerCase()).includes(topic.toLowerCase())
        );

      return matchesSearch && matchesFilters;
    });
  }, [publications, searchQuery, activeFilters]);

  const availableSummaries = React.useMemo(() => {
    return filteredPublications
      .map(pub => summaries[pub.id])
      .filter(Boolean) as string[];
  }, [filteredPublications, summaries]);

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2">
            <Logo className="text-primary h-8 w-8" />
            <h1 className="text-xl font-headline font-semibold">
              SpaceBio Insights
            </h1>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <DashboardSidebar
            topics={allTopics}
            activeFilters={activeFilters}
            onFilterChange={setActiveFilters}
          />
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <div className="flex min-h-screen flex-col bg-background">
          <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by title, author..."
                className="w-full rounded-full bg-secondary pl-10"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>
          </header>
          <main className="flex-1 space-y-6 p-4 md:p-6">
            <InsightGenerator
              summaries={availableSummaries}
              searchQuery={searchQuery}
            />
            <PublicationList
              publications={filteredPublications}
              searchQuery={searchQuery}
              summaries={summaries}
              updateSummary={updateSummary}
            />
             {filteredPublications.length === 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>No Results Found</CardTitle>
                </CardHeader>
                <CardContent>
                  <p>
                    Try adjusting your search query or filters to find what
                    you're looking for.
                  </p>
                </CardContent>
              </Card>
            )}
          </main>
        </div>
      </SidebarInset>
      <Toaster />
    </SidebarProvider>
  );
}

    