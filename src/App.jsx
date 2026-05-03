import { useState, useCallback, useMemo } from 'react';
import Sidebar from './components/Sidebar';
import ChatArea from './components/ChatArea';
import ChatInput from './components/ChatInput';
import StatusPanel from './components/StatusPanel';
import Toast from './components/Toast';
import { KnowledgeBase, queryLLM } from './knowledgeBase';
import { parseFileContent } from './fileParser';

export default function App() {
  // ── State ──
  const kb = useMemo(() => new KnowledgeBase(), []);
  const [apiKey, setApiKey] = useState(import.meta.env.VITE_GROQ_API_KEY || '');
  const [isInitialized, setIsInitialized] = useState(false);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isCompiling, setIsCompiling] = useState(false);
  const [wikiStructure, setWikiStructure] = useState([]);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [uploadedContent, setUploadedContent] = useState('');
  const [showStatus, setShowStatus] = useState(false);
  const [toast, setToast] = useState(null);

  // ── Toast helper ──
  const showToast = useCallback((message, type = 'info') => {
    setToast({ message, type });
  }, []);

  // ── Initialize KB ──
  const handleInitialize = useCallback(() => {
    const result = kb.initialize();
    setIsInitialized(true);
    setWikiStructure(kb.getWikiStructure());
    setMessages([
      {
        role: 'system',
        content:
          "Welcome! Initialize the KB, upload a document, and ask a question."
      }
    ]);
    showToast(result.message, 'success');
  }, [kb, showToast]);

  const handleFileUpload = useCallback(
    (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setUploadedFileName(file.name);

      parseFileContent(file)
        .then((text) => {
          setUploadedContent(text);
          showToast(`File "${file.name}" loaded.`, 'success');
        })
        .catch((err) => {
          showToast(`Error reading file: ${err.message}`, 'error');
        });
    },
    [showToast]
  );

  // ── Compile ──
  const handleCompile = useCallback(() => {
    if (!isInitialized) {
      showToast('Initialize the knowledge base first.', 'error');
      return;
    }

    setIsCompiling(true);

    setTimeout(() => {
      if (uploadedContent) {
        kb.addDocument(
          uploadedFileName.replace(/\.[^.]+$/, ''),
          uploadedContent,
          'Uploaded'
        );
      }
      setWikiStructure(kb.getWikiStructure());
      setIsCompiling(false);
      showToast('Wiki compiled successfully.', 'success');
      setUploadedContent('');
    }, 1500);
  }, [isInitialized, uploadedContent, uploadedFileName, kb, showToast]);

  // ── Refresh Wiki Tree ──
  const handleRefreshWiki = useCallback(() => {
    setWikiStructure(kb.getWikiStructure());
    showToast('Wiki structure refreshed.', 'info');
  }, [kb, showToast]);

  // ── Send Message ──
  const handleSend = useCallback(
    async (text, saveExploration) => {
      if (!isInitialized) {
        showToast('Please initialize the knowledge base first.', 'error');
        return;
      }

      // Add user message
      setMessages((prev) => [...prev, { role: 'user', content: text }]);
      setIsLoading(true);

      try {
        const context = kb.buildContext(text);
        const answer = await queryLLM(apiKey, text, context);

        setMessages((prev) => [...prev, { role: 'system', content: answer }]);

        if (saveExploration) {
          showToast('Saved to explorations.', 'info');
        }
      } catch (error) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'system',
            content: `⚠️ **Error:** ${error.message}\n\nIf you haven't provided an API key, the system will use mock responses. Enter a valid OpenRouter API key for live LLM answers.`
          }
        ]);
      } finally {
        setIsLoading(false);
      }
    },
    [isInitialized, apiKey, kb, showToast]
  );

  return (
    <div className="app-layout">
      <Sidebar
        apiKey={apiKey}
        onApiKeyChange={setApiKey}
        onInitialize={handleInitialize}
        onFileUpload={handleFileUpload}
        onCompile={handleCompile}
        onRefreshWiki={handleRefreshWiki}
        wikiStructure={wikiStructure}
        isInitialized={isInitialized}
        isCompiling={isCompiling}
        uploadedFileName={uploadedFileName}
      />

      <main className="main-content">
        {/* ── Header ── */}
        <div className="main-header">
          <div>
            <h1 className="main-title">AI Searchable Knowledge Base</h1>
            <p className="main-subtitle">
              LLaMA-3.3-70B via Groq &nbsp;|&nbsp; React Frontend
            </p>
          </div>
          <button
            id="check-status-btn"
            className="btn btn-outline"
            style={{ borderColor: 'rgba(255,255,255,0.2)' }}
            onClick={() => setShowStatus(true)}
          >
            Check KB Status
          </button>
        </div>

        {/* ── Chat Container ── */}
        <div className="chat-container">
          {/* ── Chat Area ── */}
          <ChatArea messages={messages} isLoading={isLoading} />

          {/* ── Input Area ── */}
          <ChatInput onSend={handleSend} disabled={isLoading} />
        </div>
      </main>

      {/* ── Overlays ── */}
      {showStatus && (
        <StatusPanel
          status={kb.getStatus()}
          onClose={() => setShowStatus(false)}
        />
      )}

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onDismiss={() => setToast(null)}
        />
      )}
    </div>
  );
}
