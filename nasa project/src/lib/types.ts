export interface Publication {
  id: string;
  title: string;
  authors: string[];
  year: number;
  source_link: string;
  source_title: string;
  abstract: string;
  introduction: string;
  methods: string;
  results: string;
  discussion: string;
  conclusions: string;
  keywords: string[];
  full_text: string;
}

export type Topic = string;

export type ActiveFilters = {
  topics: Topic[];
};

export type Summaries = {
  [key: string]: string;
};

// Types for Knowledge Graph
export interface KnowledgeNode {
  id: string;
  nodeType: string;
  data: {
    label: string;
    detailedInfo: string;
  };
  position?: { x: number; y: number };
}

export interface KnowledgeEdge {
  id: string;
  source: string;
  target: string;
  label: string;
}

export interface KnowledgeGraphData {
  title: string;
  nodes: KnowledgeNode[];
  edges: KnowledgeEdge[];
}
