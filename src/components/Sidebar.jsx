import { useState } from 'react';
import {
  Database,
  Upload,
  FolderTree,
  RefreshCw,
  FileText,
  ChevronRight,
  ChevronDown,
  Loader2
} from 'lucide-react';

export default function Sidebar({
  apiKey,
  onApiKeyChange,
  onInitialize,
  onFileUpload,
  onCompile,
  onRefreshWiki,
  wikiStructure,
  isInitialized,
  isCompiling,
  uploadedFileName
}) {
  const [expandedCategories, setExpandedCategories] = useState({});

  const toggleCategory = (cat) => {
    setExpandedCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  return (
    <aside className="sidebar">
      {/* ── Header ── */}
      <div className="sidebar-header">
        <span className="sidebar-logo">OpenKB</span>
        <span className="sidebar-badge">React Prototype</span>
      </div>

      {/* ── 1. Configuration ── */}
      <div className="sidebar-section">
        <div className="section-title">
          1. Configuration
        </div>
        <p className="section-description">
          Using Groq for fast inference.
        </p>

        <input
          id="api-key-input"
          className="input-field mb-sm"
          type="password"
          placeholder="Groq API Key"
          value={apiKey}
          onChange={(e) => onApiKeyChange(e.target.value)}
        />

        <button
          id="init-kb-btn"
          className="btn btn-primary btn-full mt-sm"
          onClick={onInitialize}
          disabled={isInitialized}
        >
          {isInitialized ? 'KB Initialized' : 'Initialize Knowledge Base'}
        </button>
      </div>

      {/* ── 2. Upload Document ── */}
      <div className="sidebar-section">
        <div className="section-title">
          2. Upload Document
        </div>

        <label htmlFor="file-upload-input" className="file-upload-zone" style={{ border: '1px solid rgba(255,255,255,0.1)', borderStyle: 'dashed' }}>
          <div className="file-upload-label" style={{ padding: '8px', color: '#e8e8ed'}}>Choose File</div>
          {uploadedFileName && (
            <div className="file-upload-name">{uploadedFileName}</div>
          )}
        </label>
        <input
          id="file-upload-input"
          type="file"
          accept=".txt,.md,.pdf,.docx"
          style={{ display: 'none' }}
          onChange={onFileUpload}
        />

        <button
          id="compile-btn"
          className="btn btn-secondary btn-full mt-sm"
          onClick={onCompile}
          disabled={!isInitialized || isCompiling}
        >
          {isCompiling ? (
            <Loader2 size={14} className="spinner" />
          ) : null}
          {isCompiling ? 'Compiling…' : 'Compile to Wiki'}
        </button>
      </div>

      {/* ── 3. Wiki Structure ── */}
      <div className="sidebar-section" style={{ borderBottom: 'none' }}>
        <div
          className="section-title"
          style={{ justifyContent: 'space-between', marginBottom: 0 }}
        >
          <div className="flex-row">
            Wiki Structure
          </div>
          <button
            id="refresh-wiki-btn"
            className="btn btn-outline btn-sm"
            onClick={onRefreshWiki}
            disabled={!isInitialized}
            style={{ fontSize: '0.65rem' }}
          >
            Refresh
          </button>
        </div>

        <div className="wiki-tree">
          {wikiStructure.length === 0 ? (
            null
          ) : (
            wikiStructure.map((group) => (
              <div key={group.category}>
                <div
                  className="wiki-item"
                  onClick={() => toggleCategory(group.category)}
                  style={{ fontWeight: 500 }}
                >
                  {expandedCategories[group.category] ? (
                    <ChevronDown size={14} className="wiki-item-icon" />
                  ) : (
                    <ChevronRight size={14} className="wiki-item-icon" />
                  )}
                  {group.category}
                </div>
                {expandedCategories[group.category] &&
                  group.pages.map((page) => (
                    <div
                      key={page.id}
                      className="wiki-item"
                      style={{ paddingLeft: 28 }}
                    >
                      <FileText size={12} className="wiki-item-icon" />
                      {page.title}
                    </div>
                  ))}
              </div>
            ))
          )}
        </div>
      </div>
    </aside>
  );
}
