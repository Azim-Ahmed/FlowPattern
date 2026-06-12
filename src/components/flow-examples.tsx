import { useCallback, memo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Handle,
  Position,
  addEdge,
  useNodesState,
  useEdgesState,
  MarkerType,
  type Node,
  type Edge,
  type NodeProps,
  type Connection,
  BackgroundVariant,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  Cpu,
  Database,
  GitBranch,
  Mail,
  Sparkles,
  Zap,
  CheckCircle2,
  AlertTriangle,
  Clock,
  User,
} from "lucide-react";

/* ---------- Shared helpers ---------- */

const baseEdgeStyle = { stroke: "hsl(var(--flow-edge))", strokeWidth: 2 };
const animatedEdge = { ...baseEdgeStyle, strokeDasharray: "6 4" };

function FlowWrap({ children }: { children: React.ReactNode }) {
  return (
    <div className="h-full w-full rounded-xl border border-border bg-flow-canvas overflow-hidden">
      {children}
    </div>
  );
}

/* ============================================================
 * 1. Basic Flow
 * ============================================================ */
export function BasicFlow() {
  const [nodes, , onNodesChange] = useNodesState<Node>([
    { id: "1", position: { x: 40, y: 80 }, data: { label: "Start" }, type: "input" },
    { id: "2", position: { x: 260, y: 40 }, data: { label: "Process" } },
    { id: "3", position: { x: 260, y: 140 }, data: { label: "Validate" } },
    { id: "4", position: { x: 500, y: 90 }, data: { label: "Done" }, type: "output" },
  ]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([
    { id: "e1-2", source: "1", target: "2", style: baseEdgeStyle },
    { id: "e1-3", source: "1", target: "3", style: baseEdgeStyle },
    { id: "e2-4", source: "2", target: "4", style: baseEdgeStyle },
    { id: "e3-4", source: "3", target: "4", style: baseEdgeStyle },
  ]);
  return (
    <FlowWrap>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={(c) => setEdges((e) => addEdge({ ...c, style: baseEdgeStyle }, e))}
        fitView
      >
        <Background variant={BackgroundVariant.Dots} gap={18} size={1.2} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </FlowWrap>
  );
}

/* ============================================================
 * 2. Custom Branded Nodes
 * ============================================================ */
const IconNode = memo(({ data }: NodeProps<Node<{ icon: React.ReactNode; label: string; desc: string }>>) => (
  <div className="group relative flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 shadow-sm min-w-[180px] transition hover:shadow-md hover:-translate-y-0.5">
    <Handle type="target" position={Position.Left} className="!h-2 !w-2 !bg-primary !border-none" />
    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
      {data.icon}
    </div>
    <div>
      <div className="text-sm font-semibold text-foreground">{data.label}</div>
      <div className="text-xs text-muted-foreground">{data.desc}</div>
    </div>
    <Handle type="source" position={Position.Right} className="!h-2 !w-2 !bg-primary !border-none" />
  </div>
));

export function CustomNodesFlow() {
  const nodeTypes = { icon: IconNode };
  const [nodes, , onNodesChange] = useNodesState<Node>([
    { id: "1", type: "icon", position: { x: 30, y: 60 }, data: { icon: <Database size={18} />, label: "Database", desc: "PostgreSQL" } },
    { id: "2", type: "icon", position: { x: 300, y: 10 }, data: { icon: <Cpu size={18} />, label: "API", desc: "Edge function" } },
    { id: "3", type: "icon", position: { x: 300, y: 140 }, data: { icon: <Sparkles size={18} />, label: "AI", desc: "LLM enrich" } },
    { id: "4", type: "icon", position: { x: 580, y: 80 }, data: { icon: <Mail size={18} />, label: "Notify", desc: "Send email" } },
  ]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([
    { id: "a", source: "1", target: "2", style: baseEdgeStyle, animated: true },
    { id: "b", source: "1", target: "3", style: baseEdgeStyle, animated: true },
    { id: "c", source: "2", target: "4", style: baseEdgeStyle },
    { id: "d", source: "3", target: "4", style: baseEdgeStyle },
  ]);
  return (
    <FlowWrap>
      <ReactFlow
        nodes={nodes} edges={edges} nodeTypes={nodeTypes}
        onNodesChange={onNodesChange} onEdgesChange={onEdgesChange}
        onConnect={(c) => setEdges((e) => addEdge({ ...c, style: baseEdgeStyle }, e))}
        fitView
      >
        <Background variant={BackgroundVariant.Dots} gap={20} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </FlowWrap>
  );
}

/* ============================================================
 * 3. Animated Pipeline
 * ============================================================ */
export function AnimatedPipeline() {
  const mk = (id: string, x: number, label: string, type?: "input" | "output"): Node => ({
    id, position: { x, y: 100 }, data: { label }, type,
    sourcePosition: Position.Right, targetPosition: Position.Left,
  });
  const [nodes, , onNodesChange] = useNodesState<Node>([
    mk("s", 30, "Source", "input"),
    mk("t1", 220, "Transform"),
    mk("t2", 410, "Aggregate"),
    mk("t3", 600, "Sink", "output"),
  ]);
  const pipeStyle = { stroke: "var(--primary)", strokeWidth: 2.5 };
  const [edges, , onEdgesChange] = useEdgesState<Edge>([
    { id: "1", source: "s", target: "t1", animated: true, style: pipeStyle, markerEnd: { type: MarkerType.ArrowClosed } },
    { id: "2", source: "t1", target: "t2", animated: true, style: pipeStyle, markerEnd: { type: MarkerType.ArrowClosed } },
    { id: "3", source: "t2", target: "t3", animated: true, style: pipeStyle, markerEnd: { type: MarkerType.ArrowClosed } },
  ]);
  return (
    <FlowWrap>
      <ReactFlow nodes={nodes} edges={edges} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} fitView>
        <Background variant={BackgroundVariant.Lines} gap={32} lineWidth={0.5} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </FlowWrap>
  );
}

/* ============================================================
 * 4. Status Nodes
 * ============================================================ */
const StatusNode = memo(({ data }: NodeProps<Node<{ label: string; status: "ok" | "warn" | "wait" }>>) => {
  const map = {
    ok: { c: "text-emerald-600 bg-emerald-500/10 border-emerald-500/30", i: <CheckCircle2 size={16} /> },
    warn: { c: "text-amber-600 bg-amber-500/10 border-amber-500/30", i: <AlertTriangle size={16} /> },
    wait: { c: "text-sky-600 bg-sky-500/10 border-sky-500/30", i: <Clock size={16} /> },
  }[data.status];
  return (
    <div className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium ${map.c}`}>
      <Handle type="target" position={Position.Left} className="!bg-current !border-none !h-1.5 !w-1.5" />
      {map.i}
      {data.label}
      <Handle type="source" position={Position.Right} className="!bg-current !border-none !h-1.5 !w-1.5" />
    </div>
  );
});

export function StatusFlow() {
  const nodeTypes = { status: StatusNode };
  const [nodes, , onNodesChange] = useNodesState<Node>([
    { id: "1", type: "status", position: { x: 30, y: 30 }, data: { label: "Build", status: "ok" } },
    { id: "2", type: "status", position: { x: 230, y: 30 }, data: { label: "Test", status: "ok" } },
    { id: "3", type: "status", position: { x: 430, y: 30 }, data: { label: "Lint", status: "warn" } },
    { id: "4", type: "status", position: { x: 230, y: 130 }, data: { label: "Deploy", status: "wait" } },
    { id: "5", type: "status", position: { x: 430, y: 130 }, data: { label: "Smoke test", status: "wait" } },
  ]);
  const [edges, , onEdgesChange] = useEdgesState<Edge>([
    { id: "a", source: "1", target: "2", style: baseEdgeStyle },
    { id: "b", source: "2", target: "3", style: baseEdgeStyle },
    { id: "c", source: "2", target: "4", style: baseEdgeStyle },
    { id: "d", source: "4", target: "5", style: baseEdgeStyle },
  ]);
  return (
    <FlowWrap>
      <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} fitView>
        <Background variant={BackgroundVariant.Dots} gap={18} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </FlowWrap>
  );
}

/* ============================================================
 * 5. Mind Map (radial)
 * ============================================================ */
const MindNode = memo(({ data }: NodeProps<Node<{ label: string; root?: boolean }>>) => (
  <div
    className={`rounded-full px-4 py-2 text-sm font-medium border shadow-sm ${
      data.root
        ? "bg-primary text-primary-foreground border-primary"
        : "bg-card text-foreground border-border"
    }`}
  >
    <Handle type="target" position={Position.Top} className="!opacity-0" />
    {data.label}
    <Handle type="source" position={Position.Bottom} className="!opacity-0" />
  </div>
));

export function MindMapFlow() {
  const nodeTypes = { mind: MindNode };
  const center = { x: 320, y: 160 };
  const branches = ["Design", "Code", "Test", "Ship", "Learn", "Iterate"];
  const radius = 160;
  const nodes: Node[] = [
    { id: "root", type: "mind", position: center, data: { label: "Build", root: true } },
    ...branches.map((b, i) => {
      const a = (i / branches.length) * Math.PI * 2 - Math.PI / 2;
      return {
        id: `b${i}`,
        type: "mind" as const,
        position: { x: center.x + Math.cos(a) * radius, y: center.y + Math.sin(a) * radius },
        data: { label: b },
      };
    }),
  ];
  const edges: Edge[] = branches.map((_, i) => ({
    id: `e${i}`,
    source: "root",
    target: `b${i}`,
    type: "straight",
    style: baseEdgeStyle,
  }));
  const [n, , onN] = useNodesState(nodes);
  const [e, , onE] = useEdgesState(edges);
  return (
    <FlowWrap>
      <ReactFlow nodes={n} edges={e} nodeTypes={nodeTypes} onNodesChange={onN} onEdgesChange={onE} fitView>
        <Background variant={BackgroundVariant.Dots} gap={20} />
      </ReactFlow>
    </FlowWrap>
  );
}

/* ============================================================
 * 6. Decision Tree (smoothstep)
 * ============================================================ */
export function DecisionTree() {
  const [nodes, , onN] = useNodesState<Node>([
    { id: "q", position: { x: 260, y: 20 }, data: { label: "Is user logged in?" }, type: "input" },
    { id: "yes", position: { x: 80, y: 140 }, data: { label: "Show dashboard" } },
    { id: "no", position: { x: 440, y: 140 }, data: { label: "Redirect to login" } },
    { id: "a1", position: { x: 0, y: 260 }, data: { label: "Profile" }, type: "output" },
    { id: "a2", position: { x: 160, y: 260 }, data: { label: "Reports" }, type: "output" },
    { id: "b1", position: { x: 440, y: 260 }, data: { label: "Auth form" }, type: "output" },
  ]);
  const [edges, , onE] = useEdgesState<Edge>([
    { id: "1", source: "q", target: "yes", label: "yes", type: "smoothstep", style: baseEdgeStyle, markerEnd: { type: MarkerType.ArrowClosed } },
    { id: "2", source: "q", target: "no", label: "no", type: "smoothstep", style: baseEdgeStyle, markerEnd: { type: MarkerType.ArrowClosed } },
    { id: "3", source: "yes", target: "a1", type: "smoothstep", style: baseEdgeStyle },
    { id: "4", source: "yes", target: "a2", type: "smoothstep", style: baseEdgeStyle },
    { id: "5", source: "no", target: "b1", type: "smoothstep", style: baseEdgeStyle },
  ]);
  return (
    <FlowWrap>
      <ReactFlow nodes={nodes} edges={edges} onNodesChange={onN} onEdgesChange={onE} fitView>
        <Background variant={BackgroundVariant.Dots} gap={18} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </FlowWrap>
  );
}

/* ============================================================
 * 7. Org Chart
 * ============================================================ */
const PersonNode = memo(({ data }: NodeProps<Node<{ name: string; role: string }>>) => (
  <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-3 py-2 shadow-sm min-w-[170px]">
    <Handle type="target" position={Position.Top} className="!h-2 !w-2 !bg-primary !border-none" />
    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary">
      <User size={16} />
    </div>
    <div>
      <div className="text-sm font-semibold text-foreground leading-tight">{data.name}</div>
      <div className="text-xs text-muted-foreground">{data.role}</div>
    </div>
    <Handle type="source" position={Position.Bottom} className="!h-2 !w-2 !bg-primary !border-none" />
  </div>
));

export function OrgChart() {
  const nodeTypes = { person: PersonNode };
  const [n, , onN] = useNodesState<Node>([
    { id: "ceo", type: "person", position: { x: 300, y: 0 }, data: { name: "Ava Chen", role: "CEO" } },
    { id: "cto", type: "person", position: { x: 80, y: 130 }, data: { name: "Liam Park", role: "CTO" } },
    { id: "cmo", type: "person", position: { x: 320, y: 130 }, data: { name: "Noah Kim", role: "CMO" } },
    { id: "cfo", type: "person", position: { x: 560, y: 130 }, data: { name: "Mia Tan", role: "CFO" } },
    { id: "e1", type: "person", position: { x: 0, y: 260 }, data: { name: "Sam Hall", role: "Eng Lead" } },
    { id: "e2", type: "person", position: { x: 200, y: 260 }, data: { name: "Eli Cruz", role: "Designer" } },
  ]);
  const [e, , onE] = useEdgesState<Edge>([
    { id: "1", source: "ceo", target: "cto", type: "smoothstep", style: baseEdgeStyle },
    { id: "2", source: "ceo", target: "cmo", type: "smoothstep", style: baseEdgeStyle },
    { id: "3", source: "ceo", target: "cfo", type: "smoothstep", style: baseEdgeStyle },
    { id: "4", source: "cto", target: "e1", type: "smoothstep", style: baseEdgeStyle },
    { id: "5", source: "cto", target: "e2", type: "smoothstep", style: baseEdgeStyle },
  ]);
  return (
    <FlowWrap>
      <ReactFlow nodes={n} edges={e} nodeTypes={nodeTypes} onNodesChange={onN} onEdgesChange={onE} fitView>
        <Background variant={BackgroundVariant.Dots} gap={18} />
      </ReactFlow>
    </FlowWrap>
  );
}

/* ============================================================
 * 8. Subflows / Groups
 * ============================================================ */
export function SubflowGroups() {
  const [n, , onN] = useNodesState<Node>([
    {
      id: "g1",
      position: { x: 20, y: 20 },
      data: { label: "Frontend" },
      style: { width: 260, height: 200, background: "hsl(var(--primary) / 0.05)", border: "1px dashed hsl(var(--primary) / 0.4)", borderRadius: 12 },
    },
    { id: "f1", parentId: "g1", extent: "parent", position: { x: 20, y: 50 }, data: { label: "React" } },
    { id: "f2", parentId: "g1", extent: "parent", position: { x: 130, y: 120 }, data: { label: "Vite" } },
    {
      id: "g2",
      position: { x: 340, y: 20 },
      data: { label: "Backend" },
      style: { width: 260, height: 200, background: "hsl(160 80% 40% / 0.07)", border: "1px dashed hsl(160 80% 40% / 0.5)", borderRadius: 12 },
    },
    { id: "b1", parentId: "g2", extent: "parent", position: { x: 20, y: 50 }, data: { label: "API" } },
    { id: "b2", parentId: "g2", extent: "parent", position: { x: 130, y: 120 }, data: { label: "DB" } },
  ]);
  const [e, , onE] = useEdgesState<Edge>([
    { id: "1", source: "f1", target: "b1", style: baseEdgeStyle, animated: true },
    { id: "2", source: "b1", target: "b2", style: baseEdgeStyle },
  ]);
  return (
    <FlowWrap>
      <ReactFlow nodes={n} edges={e} onNodesChange={onN} onEdgesChange={onE} fitView>
        <Background variant={BackgroundVariant.Dots} gap={18} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </FlowWrap>
  );
}

/* ============================================================
 * 9. Horizontal Workflow
 * ============================================================ */
export function HorizontalWorkflow() {
  const items = ["Trigger", "Filter", "Enrich", "Branch", "Send"];
  const [n, , onN] = useNodesState<Node>(
    items.map((label, i) => ({
      id: `${i}`,
      position: { x: i * 170, y: 80 },
      data: { label },
      sourcePosition: Position.Right,
      targetPosition: Position.Left,
      type: i === 0 ? "input" : i === items.length - 1 ? "output" : undefined,
    }))
  );
  const [e, , onE] = useEdgesState<Edge>(
    items.slice(1).map((_, i) => ({
      id: `${i}-${i + 1}`,
      source: `${i}`,
      target: `${i + 1}`,
      type: "smoothstep",
      animated: true,
      style: baseEdgeStyle,
      markerEnd: { type: MarkerType.ArrowClosed },
    }))
  );
  return (
    <FlowWrap>
      <ReactFlow nodes={n} edges={e} onNodesChange={onN} onEdgesChange={onE} fitView>
        <Background variant={BackgroundVariant.Lines} gap={32} lineWidth={0.5} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </FlowWrap>
  );
}

/* ============================================================
 * 10. Mini Map Overview
 * ============================================================ */
export function MiniMapFlow() {
  const nodes: Node[] = Array.from({ length: 12 }).map((_, i) => ({
    id: `n${i}`,
    position: { x: (i % 4) * 180, y: Math.floor(i / 4) * 120 },
    data: { label: `Node ${i + 1}` },
  }));
  const edges: Edge[] = Array.from({ length: 11 }).map((_, i) => ({
    id: `e${i}`,
    source: `n${i}`,
    target: `n${i + 1}`,
    style: baseEdgeStyle,
  }));
  const [n, , onN] = useNodesState(nodes);
  const [e, setE, onE] = useEdgesState(edges);
  return (
    <FlowWrap>
      <ReactFlow
        nodes={n} edges={e} onNodesChange={onN} onEdgesChange={onE}
        onConnect={(c: Connection) => setE((x) => addEdge({ ...c, style: baseEdgeStyle }, x))}
        fitView
      >
        <Background variant={BackgroundVariant.Dots} gap={20} />
        <MiniMap pannable zoomable className="!bg-card !border !border-border !rounded-lg" />
        <Controls showInteractive={false} />
      </ReactFlow>
    </FlowWrap>
  );
}

/* ============================================================
 * 11. Multi-Handle Logic Gate
 * ============================================================ */
const GateNode = memo(({ data }: NodeProps<Node<{ label: string }>>) => (
  <div className="relative rounded-xl border border-border bg-card px-5 py-4 shadow-sm min-w-[120px] text-center">
    <Handle id="a" type="target" position={Position.Left} style={{ top: "30%" }} className="!h-2 !w-2 !bg-primary !border-none" />
    <Handle id="b" type="target" position={Position.Left} style={{ top: "70%" }} className="!h-2 !w-2 !bg-primary !border-none" />
    <div className="flex items-center gap-2 justify-center text-sm font-semibold text-foreground">
      <Zap size={14} className="text-primary" /> {data.label}
    </div>
    <Handle type="source" position={Position.Right} className="!h-2 !w-2 !bg-primary !border-none" />
  </div>
));

export function LogicGateFlow() {
  const nodeTypes = { gate: GateNode };
  const [n, , onN] = useNodesState<Node>([
    { id: "a", position: { x: 20, y: 40 }, data: { label: "Input A" } },
    { id: "b", position: { x: 20, y: 160 }, data: { label: "Input B" } },
    { id: "and", type: "gate", position: { x: 240, y: 90 }, data: { label: "AND" } },
    { id: "out", type: "output", position: { x: 460, y: 100 }, data: { label: "Output" } },
  ]);
  const [e, , onE] = useEdgesState<Edge>([
    { id: "1", source: "a", target: "and", targetHandle: "a", style: baseEdgeStyle },
    { id: "2", source: "b", target: "and", targetHandle: "b", style: baseEdgeStyle },
    { id: "3", source: "and", target: "out", style: baseEdgeStyle, animated: true },
  ]);
  return (
    <FlowWrap>
      <ReactFlow nodes={n} edges={e} nodeTypes={nodeTypes} onNodesChange={onN} onEdgesChange={onE} fitView>
        <Background variant={BackgroundVariant.Dots} gap={18} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </FlowWrap>
  );
}

/* ============================================================
 * 12. Git Branch Flow
 * ============================================================ */
const CommitNode = memo(({ data }: NodeProps<Node<{ label: string; branch: string }>>) => {
  const tone =
    data.branch === "main"
      ? "border-primary text-primary"
      : data.branch === "feature"
      ? "border-emerald-500 text-emerald-600"
      : "border-amber-500 text-amber-600";
  return (
    <div className={`flex items-center gap-2 rounded-full border-2 bg-card px-3 py-1.5 text-xs font-mono shadow-sm ${tone}`}>
      <Handle type="target" position={Position.Left} className="!opacity-0" />
      <GitBranch size={12} />
      {data.label}
      <Handle type="source" position={Position.Right} className="!opacity-0" />
    </div>
  );
});

export function GitFlow() {
  const nodeTypes = { commit: CommitNode };
  const [n, , onN] = useNodesState<Node>([
    { id: "m1", type: "commit", position: { x: 20, y: 100 }, data: { label: "init", branch: "main" } },
    { id: "m2", type: "commit", position: { x: 180, y: 100 }, data: { label: "v0.1", branch: "main" } },
    { id: "f1", type: "commit", position: { x: 340, y: 30 }, data: { label: "feat:ui", branch: "feature" } },
    { id: "f2", type: "commit", position: { x: 500, y: 30 }, data: { label: "feat:api", branch: "feature" } },
    { id: "h1", type: "commit", position: { x: 340, y: 170 }, data: { label: "fix:auth", branch: "hotfix" } },
    { id: "m3", type: "commit", position: { x: 660, y: 100 }, data: { label: "v0.2", branch: "main" } },
  ]);
  const [e, , onE] = useEdgesState<Edge>([
    { id: "1", source: "m1", target: "m2", style: baseEdgeStyle },
    { id: "2", source: "m2", target: "f1", type: "smoothstep", style: { ...baseEdgeStyle, stroke: "rgb(16 185 129)" } },
    { id: "3", source: "f1", target: "f2", type: "smoothstep", style: { ...baseEdgeStyle, stroke: "rgb(16 185 129)" } },
    { id: "4", source: "m2", target: "h1", type: "smoothstep", style: { ...baseEdgeStyle, stroke: "rgb(245 158 11)" } },
    { id: "5", source: "f2", target: "m3", type: "smoothstep", style: baseEdgeStyle },
    { id: "6", source: "h1", target: "m3", type: "smoothstep", style: baseEdgeStyle },
  ]);
  return (
    <FlowWrap>
      <ReactFlow nodes={n} edges={e} nodeTypes={nodeTypes} onNodesChange={onN} onEdgesChange={onE} fitView>
        <Background variant={BackgroundVariant.Dots} gap={18} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </FlowWrap>
  );
}

/* ---------- Registry ---------- */

export type Example = {
  id: string;
  title: string;
  description: string;
  component: React.FC;
};

export const EXAMPLES: Example[] = [
  { id: "basic", title: "Basic Flow", description: "Input, intermediate and output nodes with editable connections.", component: BasicFlow },
  { id: "custom", title: "Custom Branded Nodes", description: "Iconed nodes built from scratch with handles.", component: CustomNodesFlow },
  { id: "pipeline", title: "Animated Pipeline", description: "Stream-style edges that animate left to right.", component: AnimatedPipeline },
  { id: "status", title: "Status Nodes", description: "Color-coded nodes for CI/CD or job state.", component: StatusFlow },
  { id: "mindmap", title: "Radial Mind Map", description: "A root concept with branches arranged on a circle.", component: MindMapFlow },
  { id: "decision", title: "Decision Tree", description: "Smoothstep edges with yes/no labels.", component: DecisionTree },
  { id: "org", title: "Org Chart", description: "Top-down hierarchy with avatar-style nodes.", component: OrgChart },
  { id: "subflow", title: "Grouped Subflows", description: "Parent groups that contain and clip child nodes.", component: SubflowGroups },
  { id: "horizontal", title: "Horizontal Workflow", description: "Left-to-right pipeline with animated arrows.", component: HorizontalWorkflow },
  { id: "minimap", title: "Mini Map Overview", description: "A larger graph navigable via mini map and controls.", component: MiniMapFlow },
  { id: "gate", title: "Multi-Handle Gate", description: "Nodes with multiple target handles on one side.", component: LogicGateFlow },
  { id: "git", title: "Git Branch Flow", description: "Branch and merge visualization with colored edges.", component: GitFlow },
];
