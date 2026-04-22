"use client";

import React, { useEffect, useState } from "react";

interface RouteVisualizerProps {
  routes: number[][];
  cities: number;
  title?: string;
  mode: "classical" | "quantum";
}

export default function RouteVisualizer({ routes, cities, title, mode }: RouteVisualizerProps) {
  const [nodes, setNodes] = useState<{ id: number; x: number; y: number }[]>([]);
  const [animating, setAnimating] = useState(false);

  useEffect(() => {
    // Generate circular layout for cities to ensure consistent positions
    const newNodes = [];
    const centerX = 200;
    const centerY = 200;
    const radius = 140;

    for (let i = 0; i < cities; i++) {
      // Depot (0) positioned at the top (-90 degrees)
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / cities;
      newNodes.push({
        id: i,
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle),
      });
    }
    setNodes(newNodes);
    
    // Trigger animation by unmounting and remounting paths
    setAnimating(false);
    const timer = setTimeout(() => setAnimating(true), 50);
    return () => clearTimeout(timer);
  }, [cities, routes]);

  // Premium color palettes for paths
  const classicalColors = ["#06b6d4", "#3b82f6", "#0ea5e9", "#6366f1", "#14b8a6"];
  const quantumColors = ["#a855f7", "#d946ef", "#ec4899", "#8b5cf6", "#f43f5e"];
  const colors = mode === "classical" ? classicalColors : quantumColors;

  return (
    <div className="flex flex-col items-center w-full">
      {title && (
        <h3 className={`text-lg font-medium mb-2 ${mode === "classical" ? "text-cyan-400" : "text-purple-400"}`}>
          {title}
        </h3>
      )}
      
      <div className="relative w-full aspect-square max-w-md mx-auto">
        <svg viewBox="0 0 400 400" className="w-full h-full drop-shadow-2xl">
          
          {/* Draw Edges / Routes */}
          {animating && nodes.length > 0 && routes.map((route, rIndex) => {
            if (route.length < 2) return null;
            
            let d = `M ${nodes[route[0]].x} ${nodes[route[0]].y}`;
            for (let i = 1; i < route.length; i++) {
              d += ` L ${nodes[route[i]].x} ${nodes[route[i]].y}`;
            }

            const color = colors[rIndex % colors.length];

            return (
              <g key={`route-${rIndex}`}>
                <path
                  d={d}
                  fill="none"
                  stroke={color}
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  pathLength="1"
                  className="opacity-80"
                  style={{
                    strokeDasharray: "1",
                    strokeDashoffset: "1",
                    animation: `drawRoute 2s ease-in-out ${rIndex * 0.4}s forwards`
                  }}
                />
              </g>
            );
          })}

          {/* Draw Nodes (Cities) */}
          {nodes.map((node) => (
            <g key={`node-${node.id}`} className="transition-transform hover:scale-110 origin-center cursor-pointer">
              {/* Background circle for glow effect */}
              <circle
                cx={node.x}
                cy={node.y}
                r={node.id === 0 ? "20" : "16"}
                fill={node.id === 0 ? "#fbbf24" : (mode === "classical" ? "#22d3ee" : "#c084fc")}
                className="opacity-20 blur-md"
              />
              
              {/* Main Node */}
              <circle
                cx={node.x}
                cy={node.y}
                r={node.id === 0 ? "16" : "12"}
                fill="#0f172a"
                stroke={node.id === 0 ? "#fbbf24" : (mode === "classical" ? "#22d3ee" : "#c084fc")}
                strokeWidth={node.id === 0 ? "3" : "2"}
              />
              <text
                x={node.x}
                y={node.y}
                textAnchor="middle"
                alignmentBaseline="central"
                fill="white"
                fontSize={node.id === 0 ? "14" : "12"}
                fontWeight="bold"
                dy=".1em"
              >
                {node.id}
              </text>
              {node.id === 0 && (
                <text x={node.x} y={node.y - 25} textAnchor="middle" fill="#fbbf24" fontSize="10" fontWeight="bold" className="tracking-widest">
                  DEPOT
                </text>
              )}
            </g>
          ))}
        </svg>
        
        {/* Custom Keyframe for drawing paths using stroke-dashoffset trick */}
        <style dangerouslySetInnerHTML={{__html: `
          @keyframes drawRoute {
            to {
              stroke-dashoffset: 0;
            }
          }
        `}} />
      </div>
    </div>
  );
}
