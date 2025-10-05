'use client';
import * as React from 'react';
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from '@/components/ui/sidebar';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import type { ActiveFilters, Topic } from '@/lib/types';
import { Tag } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';

type DashboardSidebarProps = {
  topics: Topic[];
  activeFilters: ActiveFilters;
  onFilterChange: (filters: ActiveFilters) => void;
};

export default function DashboardSidebar({
  topics,
  activeFilters,
  onFilterChange,
}: DashboardSidebarProps) {
  const handleTopicChange = (topic: Topic, checked: boolean) => {
    const newTopics = checked
      ? [...activeFilters.topics, topic]
      : activeFilters.topics.filter(t => t !== topic);
    onFilterChange({ ...activeFilters, topics: newTopics });
  };

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Filter by Topic</SidebarGroupLabel>
      <SidebarGroupContent>
        <ScrollArea className="h-96">
          <div className="space-y-3 pr-4">
            {topics.map(topic => (
              <div key={topic} className="flex items-center space-x-2">
                <Checkbox
                  id={`filter-${topic}`}
                  checked={activeFilters.topics.includes(topic)}
                  onCheckedChange={checked => handleTopicChange(topic, !!checked)}
                />
                <Label
                  htmlFor={`filter-${topic}`}
                  className="flex items-center gap-2 font-normal text-sm"
                >
                  <Tag className="h-4 w-4 text-muted-foreground" />
                  {topic}
                </Label>
              </div>
            ))}
          </div>
        </ScrollArea>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}

    