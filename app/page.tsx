
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  type Connection,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

const initialNodes: Node[] = [
  {
    id: "1",
    position: { x: 100, y: 180 },
    data: { label: "Is this a support request?" },
    type: "default",
  },
  {
    id: "2",
    position: { x: 450, y: 80 },
    data: { label: "Support Team" },
    type: "default",
  },
  {
    id: "3",
    position: { x: 450, y: 300 },
    data: { label: "Sales Team" },
    type: "default",
  },
];

const initialEdges: Edge[] = [
  {
    id: "e1-2",
    source: "1",
    target: "2",
    label: "YES",
    animated: true,
  },
  {
    id: "e1-3",
    source: "1",
    target: "3",
    label: "NO",
    animated: true,
  },
];

export default function Home() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [result, setResult] = useState("");

  const onConnect = useCallback(
    (connection: Connection) => {
      setEdges((eds) =>
        addEdge(
          {
            ...connection,
            label: "YES",
            animated: true,
          },
          eds
        )
      );
    },
    [setEdges]
  );

  useEffect(() => {
    const saved = localStorage.getItem("ai-decision-flow");

    if (saved) {
      try {
        const data = JSON.parse(saved);
        if (data.nodes) setNodes(data.nodes);
        if (data.edges) setEdges(data.edges);
      } catch {
        console.log("No saved workflow found");
      }
    }
  }, [setNodes, setEdges]);

  const saveWorkflow = () => {
    localStorage.setItem(
      "ai-decision-flow",
      JSON.stringify({ nodes, edges })
    );
    setResult("Workflow saved successfully!");
  };

  const addNode = () => {
    const id = `${Date.now()}`;

    const newNode: Node = {
      id,
      position: {
        x: 250,
        y: 450,
      },
      data: {
        label: "New AI Decision",
      },
    };

    setNodes((nds) => [...nds, newNode]);
    setSelectedNode(id);
  };

  const updatePrompt = (value: string) => {
    if (!selectedNode) return;

    setNodes((nds) =>
      nds.map((node) =>
        node.id === selectedNode
          ? {
              ...node,
              data: {
                ...node.data,
                label: value,
              },
            }
          : node
      )
    );
  };

  const runWorkflow = () => {
    setResult(
      "Workflow started → AI decision → YES/NO branch → next node"
    );
  };

  return (
    <main className="h-screen w-screen bg-slate-950 text-white">
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between border-b border-slate-800 bg-slate-900 px-6 py-4">
          <div>
            <h1 className="text-2xl font-bold">
              AI Decision Flow
            </h1>
            <p className="text-sm text-slate-400">
              React Flow + Inngest AI Workflow
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={addNode}
              className="rounded-lg bg-blue-600 px-4 py-2 font-medium hover:bg-blue-700"
            >
              + Add Node
            </button>

            <button
              onClick={saveWorkflow}
              className="rounded-lg bg-slate-700 px-4 py-2 font-medium hover:bg-slate-600"
            >
              Save
            </button>

            <button
              onClick={runWorkflow}
              className="rounded-lg bg-green-600 px-4 py-2 font-medium hover:bg-green-700"
            >
              ▶ Run Workflow
            </button>
          </div>
        </header>

        <div className="flex flex-1">
          <section className="flex-1 bg-slate-900">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onNodeClick={(_, node) => setSelectedNode(node.id)}
              fitView
            >
              <Background />
              <Controls />
              <MiniMap />
            </ReactFlow>
          </section>

          <aside className="w-80 border-l border-slate-800 bg-slate-950 p-5">
            <h2 className="mb-4 text-lg font-semibold">
              Node Editor
            </h2>

            {selectedNode ? (
              <>
                <label className="mb-2 block text-sm text-slate-400">
                  AI Prompt
                </label>

                <textarea
                  className="h-32 w-full rounded-lg border border-slate-700 bg-slate-900 p-3 text-sm outline-none focus:border-blue-500"
                  value={
                    String(
                      nodes.find((n) => n.id === selectedNode)?.data
                        ?.label || ""
                    )
                  }
                  onChange={(e) => updatePrompt(e.target.value)}
                />

                <div className="mt-5 rounded-lg bg-slate-900 p-4">
                  <p className="text-sm font-semibold">
                    Decision Output
                  </p>
                  <p className="mt-2 text-sm text-slate-400">
                    AI must return only:
                  </p>

                  <div className="mt-3 flex gap-2">
                    <span className="rounded bg-green-900 px-3 py-1 text-green-300">
                      YES
                    </span>

                    <span className="rounded bg-red-900 px-3 py-1 text-red-300">
                      NO
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-sm text-slate-400">
                Click a node to edit its AI prompt.
              </p>
            )}

            {result && (
              <div className="mt-6 rounded-lg border border-blue-800 bg-blue-950 p-3 text-sm text-blue-200">
                {result}
              </div>
            )}
          </aside>
        </div>
      </div>
    </main>
  );
}