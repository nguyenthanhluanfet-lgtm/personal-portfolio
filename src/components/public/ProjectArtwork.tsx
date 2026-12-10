import React from 'react';
import { Project } from '../../types/portfolio';
import { sanitizeUrl } from '../../utils/sanitizeUrl';

interface ProjectArtworkProps {
  project: Project;
  index: number;
}

export const ProjectArtwork: React.FC<ProjectArtworkProps> = ({ project, index }) => {
  const projectNumberStr = `PROJECT — ${String(index + 1).padStart(3, '0')}`;
  const safeCoverUrl = sanitizeUrl(project.coverImageUrl);

  // If project has a valid, safe cover image URL
  if (safeCoverUrl) {
    return (
      <div className="project-art image-fill">
        <span className="art-number mono">{projectNumberStr}</span>
        <img
          src={safeCoverUrl}
          alt={project.title}
          loading="lazy"
          onError={(e) => {
            // Fallback gracefully if image fails to load
            (e.target as HTMLElement).style.display = 'none';
          }}
        />
      </div>
    );
  }

  // Artwork 01: Control Panel (temperature monitor)
  if (project.artType === 'control-panel' || index === 0) {
    return (
      <div className="project-art">
        <span className="art-number mono">{projectNumberStr}</span>
        <div className="control-panel">
          <div className="panel-top">
            <span>ROOM MONITOR</span>
            <span>01 / LIVE</span>
          </div>
          <div className="panel-reading">
            29.5 <small>°C</small>
          </div>
          <div className="panel-line"></div>
          <div className="panel-bottom">
            <span>Temperature</span>
            <span>Auto control</span>
          </div>
        </div>
      </div>
    );
  }

  // Artwork 02: ESP32 Wi-Fi circuit relay
  if (project.artType === 'circuit' || index === 1) {
    return (
      <div className="project-art dark">
        <span className="art-number mono">{projectNumberStr}</span>
        <div className="circuit-label">ESP32 / SMART HOME SYSTEM</div>
        <div className="circuit-line line-a"></div>
        <div className="circuit-line line-b"></div>
        <div className="circuit-line line-c"></div>
        <div className="relay-node node-one">ESP32</div>
        <div className="relay-node node-two">LIGHT 01</div>
        <div className="relay-node node-three">LIGHT 02</div>
        <div className="node-core">Wi-Fi</div>
      </div>
    );
  }

  // Artwork 03: STEM Learning board
  return (
    <div className="project-art clay">
      <span className="art-number mono">{projectNumberStr}</span>
      <div className="learning-board">
        <div className="learning-step">
          <span className="step-no">01</span>
          <div className="step-shape"></div>
          <span className="step-title">Explore</span>
        </div>
        <div className="learning-step">
          <span className="step-no">02</span>
          <div className="step-shape"></div>
          <span className="step-title">Build</span>
        </div>
        <div className="learning-step">
          <span className="step-no">03</span>
          <div className="step-shape"></div>
          <span className="step-title">Reflect</span>
        </div>
      </div>
    </div>
  );
};
