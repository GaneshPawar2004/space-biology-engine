'use client';

import * as React from 'react';
import ReactFlow, {
  addEdge,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  Handle,
  Position,
  type Node,
  type Edge,
} from 'reactflow';
import 'reactflow/dist/style.css';
import dagre from 'dagre';
import type { KnowledgeGraphData, KnowledgeNode } from '@/lib/types';
import { Skeleton } from '../ui/skeleton';

// Helper function to automatically layout nodes using Dagre
const autoLayoutNodes = (nodes: Node[], edges: Edge[]) => {
  if (!nodes || nodes.length === 0) {
    return [];
  }
  const dagreGraph = new dagre.graphlib.Graph();
  dagreGraph.setDefaultEdgeLabel(() => ({}));
  dagreGraph.setGraph({ rankdir: 'TB', nodesep: 100, ranksep: 100 });

  const nodeWidth = 200;
  const nodeHeight = 50;

  nodes.forEach(node => {
    dagreGraph.setNode(node.id, { width: nodeWidth, height: nodeHeight });
  });

  edges.forEach(edge => {
    dagreGraph.setEdge(edge.source, edge.target);
  });

  dagre.layout(dagreGraph);

  return nodes.map(node => {
    const nodeWithPosition = dagreGraph.node(node.id);
    return {
      ...node,
      position: {
        x: nodeWithPosition.x - nodeWidth / 2,
        y: nodeWithPosition.y - nodeHeight / 2,
      },
      type: 'custom',
    };
  });
};

// Custom Node Component
const CustomNode = ({ data }: { data: { label: string } }) => {
  const [isHovered, setIsHovered] = React.useState(false);

  return (
    <div
      style={{
        background: 'linear-gradient(135deg, hsl(var(--primary)) 0%, hsl(var(--accent)) 100%)',
        border: 'none',
        borderRadius: '12px',
        padding: '16px 24px',
        boxShadow: isHovered
          ? '0 12px 24px hsla(var(--primary-foreground), 0.2), 0 0 20px hsla(var(--accent-foreground), 0.15)'
          : '0 6px 12px rgba(0, 0, 0, 0.15)',
        textAlign: 'center',
        minWidth: '180px',
        maxWidth: '280px',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        transform: isHovered
          ? 'translateY(-4px) scale(1.02)'
          : 'translateY(0) scale(1)',
        cursor: 'pointer',
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <Handle
        type="target"
        position={Position.Top}
        style={{
          background: 'hsl(var(--background))',
          width: '12px',
          height: '12px',
          border: '2px solid hsl(var(--primary))',
        }}
      />
      <div
        style={{
          color: 'hsl(var(--primary-foreground))',
          fontWeight: '600',
          fontSize: '14px',
          lineHeight: '1.4',
        }}
      >
        {data.label}
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        style={{
          background: 'hsl(var(--background))',
          width: '12px',
          height: '12px',
          border: '2px solid hsl(var(--accent))',
        }}
      />
    </div>
  );
};

// Modal Component to display detailed information
const InfoModal = ({
  nodeInfo,
  onClose,
}: {
  nodeInfo: KnowledgeNode['data'] | null;
  onClose: () => void;
}) => {
  if (!nodeInfo) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1050,
        animation: 'fadeIn 0.3s ease-out',
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: 'hsl(var(--card))',
          padding: '40px',
          borderRadius: '20px',
          maxWidth: '650px',
          width: '90%',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.5)',
          position: 'relative',
          animation: 'slideUp 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          color: 'hsl(var(--card-foreground))',
        }}
      >
        <h3
          style={{
            marginTop: 0,
            marginBottom: '20px',
            fontSize: '24px',
            fontWeight: '700',
          }}
        >
          {nodeInfo.label}
        </h3>
        <p
          style={{
            lineHeight: '1.7',
            fontSize: '16px',
            margin: 0,
          }}
        >
          {nodeInfo.detailedInfo}
        </p>
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            background: 'hsla(var(--muted))',
            border: 'none',
            borderRadius: '50%',
            width: '40px',
            height: '40px',
            fontSize: '24px',
            color: 'hsl(var(--muted-foreground))',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.3s ease',
          }}
        >
          &times;
        </button>
      </div>
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { 
            opacity: 0;
            transform: translateY(30px) scale(0.95);
          }
          to { 
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
      `}</style>
    </div>
  );
};

const nodeTypes = {
  custom: CustomNode,
};

// Main KnowledgeGraph Component
export default function KnowledgeGraph({
  graphData,
  isLoading,
}: {
  graphData?: KnowledgeGraphData;
  isLoading?: boolean;
}) {
  const {
    title = 'Knowledge Graph',
    nodes: initialNodes = [],
    edges: initialEdges = [],
  } = graphData || {};

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  
  React.useEffect(() => {
    if (initialNodes && initialEdges) {
      setNodes(autoLayoutNodes(initialNodes, initialEdges));
      setEdges(initialEdges.map(edge => ({
        ...edge,
        type: 'smoothstep',
        animated: true,
        markerEnd: {
          type: 'arrowclosed',
          color: 'hsl(var(--primary))',
          width: 20,
          height: 20,
        },
        style: {
          stroke: 'hsl(var(--primary))',
          strokeWidth: 2,
        },
      })));
    }
  }, [initialNodes, initialEdges, setNodes, setEdges])


  const [selectedNode, setSelectedNode] =
    React.useState<KnowledgeNode['data'] | null>(null);

  const onConnect = React.useCallback(
    (params: any) => setEdges(eds => addEdge(params, eds)),
    [setEdges]
  );

  const onNodeClick = React.useCallback(
    (event: React.MouseEvent, node: Node<KnowledgeNode['data']>) => {
      setSelectedNode(node.data);
    },
    []
  );

  const closeModal = React.useCallback(() => {
    setSelectedNode(null);
  }, []);

  if (isLoading) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center space-y-4">
        <Skeleton className="h-8 w-1/2" />
        <div className="w-full h-full p-4 relative">
          <Skeleton className="h-full w-full" />
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-foreground">Generating Graph...</div>
        </div>
      </div>
    );
  }

  if (!graphData) {
    return (
      <div className="h-full w-full flex items-center justify-center">
        <p className="text-muted-foreground">Click the button to generate a knowledge graph.</p>
      </div>
    );
  }

  return (
    <div
      style={{
        height: '100%',
        width: '100%',
        background: 'hsl(var(--card))',
      }}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        fitView
      >
        <Controls
          style={{
            button: {
              background: 'hsla(var(--card), 0.9)',
              borderColor: 'hsl(var(--primary))',
            },
          }}
        />
        <MiniMap
          nodeColor={() => 'hsl(var(--primary))'}
          maskColor="hsla(var(--primary), 0.1)"
          style={{
            background: 'hsla(var(--card), 0.9)',
            borderRadius: '8px',
            overflow: 'hidden',
          }}
        />
        <Background
          variant="dots"
          gap={16}
          size={1.5}
          color="hsla(var(--primary), 0.3)"
        />
      </ReactFlow>
      <InfoModal nodeInfo={selectedNode} onClose={closeModal} />
    </div>
  );
}
