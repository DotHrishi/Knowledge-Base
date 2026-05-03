/**
 * OpenKB – Local Knowledge Base Engine
 *
 * This module provides a lightweight, browser-side "knowledge base" backed by
 * a curated set of sample documents.  It supports:
 *   • TF-IDF–style keyword search across the document corpus
 *   • OpenRouter API calls (LLaMA-3.3-70B) for RAG-style Q&A
 *   • Document ingestion (adding new text to the corpus)
 */

// ── Sample Documents (seeded knowledge) ─────────────────────────────────────

const SEED_DOCUMENTS = [
  {
    id: 'doc-1',
    title: 'What is OpenKB?',
    category: 'Overview',
    content: `OpenKB is an open-source CLI tool developed by PageIndex that transforms unstructured documents — PDFs, Word files, Markdown notes — into a structured, interlinked wiki-style knowledge base.  It leverages large language models (LLMs) via LiteLLM and OpenRouter to summarize, classify, and cross-reference content automatically.  The resulting wiki can be searched, queried, or explored through an interactive chat interface.`
  },
  {
    id: 'doc-2',
    title: 'Getting Started with OpenKB',
    category: 'Setup',
    content: `To get started, install the OpenKB CLI via pip:\n\npip install openkb\n\nThen initialise a project:\n\nmkdir my_kb && cd my_kb\nopenkb init\n\nThis creates the directory structure: /wiki for processed output, /raw for source files, and .openkb/config.yaml for settings.  Set your OPENROUTER_API_KEY environment variable and choose a model (e.g. openrouter/meta-llama/llama-3.3-70b-instruct:free) in the config.`
  },
  {
    id: 'doc-3',
    title: 'OpenRouter Integration',
    category: 'Configuration',
    content: `OpenRouter provides a unified API gateway for accessing 200+ LLM models including Meta's LLaMA 3.3 70B, Mistral, Claude, and GPT-4.  It handles rate-limiting, automatic fallbacks, and provider rotation.  In the context of OpenKB, OpenRouter is the recommended backend because it offers free-tier access to many open models and seamlessly integrates with LiteLLM.  Configuration is a single environment variable and one line in config.yaml.`
  },
  {
    id: 'doc-4',
    title: 'Compiling Documents into a Wiki',
    category: 'Workflow',
    content: `Place your raw files (PDF, DOCX, MD, TXT) into the /raw directory.  Then run:\n\nopenkb compile\n\nThe compile step sends each document through the configured LLM, which extracts key concepts, generates summaries, creates concept pages, and builds cross-references.  The output is a set of interlinked Markdown files in /wiki.  Compilation is incremental — only new or changed files are processed.`
  },
  {
    id: 'doc-5',
    title: 'Querying Your Knowledge Base',
    category: 'Usage',
    content: `After compilation you can interact with the KB in two ways:\n\n1. One-off query:  openkb query "What are the key insights on topic X?"\n2. Interactive chat:  openkb chat\n\nIn chat mode you also have access to slash commands:\n• /add <path>  — add new files incrementally\n• /lint         — check for contradictions or gaps\n• /search <term> — full-text search across the wiki\n\nThe chat uses RAG (Retrieval-Augmented Generation): it first finds relevant wiki pages, then asks the LLM to synthesise an answer using only retrieved context.`
  },
  {
    id: 'doc-6',
    title: 'LLaMA 3.3 70B Model Overview',
    category: 'Models',
    content: `Meta's LLaMA 3.3 70B Instruct is a state-of-the-art open-weight LLM optimised for instruction following, summarisation, and code generation.  When used via OpenRouter's free tier, it provides strong performance for knowledge-base tasks at zero cost.  Key specs: 70 billion parameters, 128K context window, multilingual support, and tool-use capabilities.  It is the default model recommended for OpenKB deployments.`
  },
  {
    id: 'doc-7',
    title: 'RAG Architecture Explained',
    category: 'Concepts',
    content: `Retrieval-Augmented Generation (RAG) is a pattern that combines a retrieval system (search engine or vector store) with a generative LLM.  When a user asks a question:\n\n1. The retrieval system finds the most relevant documents from the knowledge base.\n2. Those documents are injected into the LLM prompt as context.\n3. The LLM generates an answer grounded in the retrieved facts.\n\nRAG reduces hallucination, keeps responses factual, and allows the LLM to reference up-to-date information without retraining.  OpenKB implements RAG using keyword-based retrieval over its compiled wiki.`
  },
  {
    id: 'doc-8',
    title: 'Best Practices for Knowledge Base Curation',
    category: 'Best Practices',
    content: `• Keep documents focused — one topic per file yields better summaries.\n• Use clear headings and structure in source documents.\n• Run openkb lint regularly to detect contradictions or stale content.\n• Re-compile after bulk additions to refresh cross-references.\n• Secure your API key: never commit it to version control; use environment variables or .env files.\n• Monitor OpenRouter usage to avoid unexpected rate limits.`
  }
];

// ── Knowledge Base Class ────────────────────────────────────────────────────

export class KnowledgeBase {
  constructor() {
    this.documents = [];
    this.initialized = false;
    this.wikiCompiled = false;
  }

  /** Initialise with seed documents */
  initialize() {
    this.documents = [...SEED_DOCUMENTS];
    this.initialized = true;
    this.wikiCompiled = true;
    return {
      success: true,
      documentCount: this.documents.length,
      message: `Knowledge base initialized with ${this.documents.length} documents.`
    };
  }

  /** Add a new document (from file upload / text paste) */
  addDocument(title, content, category = 'Uploaded') {
    const doc = {
      id: `doc-${Date.now()}`,
      title,
      category,
      content
    };
    this.documents.push(doc);
    return doc;
  }

  /** Simple TF-IDF–inspired keyword search */
  search(query, topK = 3) {
    if (!this.initialized) return [];

    const terms = query
      .toLowerCase()
      .split(/\W+/)
      .filter((t) => t.length > 2);

    const scored = this.documents.map((doc) => {
      const text = `${doc.title} ${doc.content} ${doc.category}`.toLowerCase();
      let score = 0;
      for (const term of terms) {
        const regex = new RegExp(term, 'gi');
        const matches = text.match(regex);
        if (matches) {
          score += matches.length;
          // Boost title matches
          if (doc.title.toLowerCase().includes(term)) score += 3;
        }
      }
      return { ...doc, score };
    });

    return scored
      .filter((d) => d.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);
  }

  /** Get all wiki page titles (for sidebar tree) */
  getWikiStructure() {
    if (!this.initialized) return [];
    const categories = {};
    for (const doc of this.documents) {
      if (!categories[doc.category]) categories[doc.category] = [];
      categories[doc.category].push({ id: doc.id, title: doc.title });
    }
    return Object.entries(categories).map(([cat, pages]) => ({
      category: cat,
      pages
    }));
  }

  /** Build a context string from relevant docs for RAG */
  buildContext(query) {
    const results = this.search(query, 4);
    if (results.length === 0) return null;
    return results
      .map(
        (doc) =>
          `### ${doc.title} (${doc.category})\n${doc.content}`
      )
      .join('\n\n---\n\n');
  }

  getStatus() {
    return {
      initialized: this.initialized,
      documentCount: this.documents.length,
      wikiCompiled: this.wikiCompiled,
      categories: [...new Set(this.documents.map((d) => d.category))]
    };
  }
}

// ── Groq API Integration ──────────────────────────────────────────────

const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_MODEL = 'llama-3.3-70b-versatile';

/**
 * Send a RAG query to Groq.
 * Falls back to a local mock response if no API key is provided.
 */
export async function queryLLM(apiKey, question, context) {
  // If no API key, use the built-in mock responder
  if (!apiKey || apiKey.trim() === '') {
    return mockLLMResponse(question, context);
  }

  const systemPrompt = context
    ? `You are an AI assistant for a knowledge base. Answer the user's question using ONLY the following context. If the context does not contain enough information, say so.\n\n--- CONTEXT ---\n${context}\n--- END CONTEXT ---`
    : `You are an AI assistant for a knowledge base. The knowledge base is currently empty or no relevant documents were found. Let the user know they should upload documents first.`;

  try {
    const response = await fetch(GROQ_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: DEFAULT_MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: question }
        ],
        max_tokens: 1024,
        temperature: 0.4
      })
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(err?.error?.message || `API error ${response.status}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || 'No response from model.';
  } catch (error) {
    console.error('Groq API error:', error);
    throw error;
  }
}

// ── Mock LLM Responder (offline mode) ───────────────────────────────────────

function mockLLMResponse(question, context) {
  return new Promise((resolve) => {
    setTimeout(() => {
      if (!context) {
        resolve(
          '⚠️ No relevant documents found in the knowledge base. Please upload documents and compile the wiki first, then try your question again.'
        );
        return;
      }

      const q = question.toLowerCase();

      if (q.includes('openkb') || q.includes('what is')) {
        resolve(
          `Based on the knowledge base:\n\n**OpenKB** is an open-source CLI tool by PageIndex that converts unstructured documents (PDFs, Word, Markdown) into a structured, interlinked wiki. It uses LLMs via OpenRouter and LiteLLM to automatically summarise, classify, and cross-reference content.\n\nKey capabilities:\n- \`openkb init\` – initialise a project\n- \`openkb compile\` – process raw documents into wiki pages\n- \`openkb query\` / \`openkb chat\` – interact with the compiled knowledge base\n\nThe default recommended model is **LLaMA 3.3 70B** via OpenRouter.`
        );
      } else if (q.includes('started') || q.includes('setup') || q.includes('install')) {
        resolve(
          `To get started with OpenKB:\n\n1. **Install** via pip:\n\`\`\`bash\npip install openkb\n\`\`\`\n\n2. **Initialise** a project:\n\`\`\`bash\nmkdir my_kb && cd my_kb\nopenkb init\n\`\`\`\n\n3. **Configure** your API key:\n\`\`\`bash\nexport OPENROUTER_API_KEY="your-key"\n\`\`\`\n\n4. **Add documents** to the \`/raw\` directory and run \`openkb compile\`.\n\n5. **Query** with \`openkb query "your question"\` or start an interactive session with \`openkb chat\`.`
        );
      } else if (q.includes('rag') || q.includes('retrieval')) {
        resolve(
          `**RAG (Retrieval-Augmented Generation)** is the core architecture behind OpenKB's Q&A:\n\n1. **Retrieve** – When you ask a question, the system searches the compiled wiki for the most relevant pages using keyword matching.\n2. **Augment** – The retrieved documents are injected into the LLM prompt as context.\n3. **Generate** – The LLM synthesises an answer grounded in the retrieved facts.\n\nThis approach **reduces hallucination** and keeps answers factual without needing to retrain the model.`
        );
      } else if (q.includes('openrouter') || q.includes('api') || q.includes('model')) {
        resolve(
          `**OpenRouter** is a unified API gateway providing access to 200+ LLM models:\n\n- Meta LLaMA 3.3 70B (default, free tier)\n- Mistral, Claude, GPT-4, and more\n- Automatic rate limiting & provider fallbacks\n\nIn OpenKB, set your key via \`OPENROUTER_API_KEY\` env variable and configure the model in \`.openkb/config.yaml\` using the format:\n\`\`\`yaml\nmodel: openrouter/meta-llama/llama-3.3-70b-instruct:free\n\`\`\``
        );
      } else if (q.includes('compile') || q.includes('wiki') || q.includes('document')) {
        resolve(
          `To compile documents into a searchable wiki:\n\n1. Place source files (PDF, DOCX, MD, TXT) in the \`/raw\` directory.\n2. Run \`openkb compile\`.\n\nThe LLM will:\n- Extract key concepts\n- Generate summaries and concept pages\n- Build cross-references between related topics\n\nCompilation is **incremental** — only new or changed files are reprocessed. The output is structured Markdown in \`/wiki\`.`
        );
      } else {
        // Generic response using context
        resolve(
          `Based on the knowledge base, here's what I found:\n\n${context.slice(0, 800)}\n\n---\n*This answer was generated from ${context.split('###').length - 1} relevant document(s) in the knowledge base.*`
        );
      }
    }, 800 + Math.random() * 1200); // simulate network latency
  });
}
