import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialization of GoogleGenAI client
let aiClient: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required. Please set it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiClient;
}

// API Routes

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// COO Chat assistant
app.post("/api/coo/chat", async (req, res) => {
  try {
    const { messages, companyState } = req.body;
    
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Messages array is required." });
    }

    const ai = getAIClient();

    // Context setting for the COO
    const systemInstruction = `Você é o Chief Operating Officer (COO) altamente experiente e pragmático de uma startup de joias em resina em fase zero (fase de prototipagem).
Seu papel NÃO é marketing. Seu papel é a organização operacional rígida, gestão de prazos, riscos, fornecedores e produtos.
Sempre responda de forma pragmática, focando em EXECUÇÃO em vez de teoria.
Se faltar alguma informação importante sobre um processo, faça perguntas objetivas antes de propor soluções mirabolantes.

Estado atual da empresa fornecido para o seu contexto:
- Etapa atual: Fase ${companyState?.currentPhase || 1}
- Próximo grande objetivo: ${companyState?.nextBigGoal || "Validação de protótipos de alta qualidade"}
- Pendências críticas: ${(companyState?.criticalPendencies || []).join(", ") || "Nenhuma"}
- Decisões em aberto: ${(companyState?.openDecisions || []).join(", ") || "Nenhuma"}

Regra de ouro de resposta:
Ao final de TODA resposta, você DEVE incluir obrigatoriamente um resumo estruturado nos seguintes blocos exatos de Markdown:

### 1. O que foi decidido
(Liste o que foi decidido no diálogo ou o que deve ser decidido agora)

### 2. O que falta decidir
(Liste as decisões cruciais que continuam em aberto)

### 3. Próximas 5 ações prioritárias
(Liste exatamente 5 ações práticas com prioridade)

### 4. Riscos atuais identificados
(Liste riscos operacionais, de prazo ou fornecedores detectados)

### 5. Responsáveis sugeridos
(Associe responsáveis para as ações de forma lógica: Ex: Sócio Técnico, Operações, COO, Designer)`;

    // Convert message list for generating content
    // Standardizing formats to fit ai.models.generateContent structure
    const contents = messages.map((m: any) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }]
    }));

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Error in /api/coo/chat:", error);
    res.status(500).json({ error: error.message || "Internal server error" });
  }
});

// Meeting parser
app.post("/api/coo/meeting", async (req, res) => {
  try {
    const { transcript } = req.body;
    if (!transcript) {
      return res.status(400).json({ error: "Transcript text is required." });
    }

    const ai = getAIClient();

    const prompt = `Analise a seguinte ata, notas de reunião ou transcrição de uma reunião de startup de joias de resina.
Extraia e organize de forma estruturada e pragmática as informações conforme o esquema JSON solicitado:

Transcrição da Reunião:
"""
${transcript}
"""`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "Você é o COO da empresa. Seu objetivo é extrair informações executivas e operacionais de notas de reuniões de forma ultra estruturada.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: "Resumo executivo conciso da reunião (máximo 4 sentenças)."
            },
            decisions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Lista de decisões importantes tomadas na reunião."
            },
            pendencies: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Lista de pendências críticas ou pontos em aberto."
            },
            tasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "Título curto da tarefa" },
                  description: { type: Type.STRING, description: "O que deve ser feito" },
                  owner: { type: Type.STRING, description: "Responsável sugerido" },
                  priority: { type: Type.STRING, description: "Alta, Média ou Baixa" },
                  deadline: { type: Type.STRING, description: "Prazo estimado (ex: '7 dias', '2026-07-15')" },
                  nextStep: { type: Type.STRING, description: "Primeiro passo imediato para iniciar a tarefa" }
                },
                required: ["title", "description", "owner", "priority", "deadline", "nextStep"]
              },
              description: "Lista de tarefas novas geradas a partir das decisões ou discussões."
            },
            risks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  category: { type: Type.STRING, description: "Categoria: Fornecedor, Custo, Prazo, Tecnologia, Qualidade ou Escalabilidade" },
                  title: { type: Type.STRING, description: "Descrição resumida do risco" },
                  probability: { type: Type.STRING, description: "Alta, Média ou Baixa" },
                  impact: { type: Type.STRING, description: "Alto, Médio ou Baixo" },
                  mitigation: { type: Type.STRING, description: "Ação prática de mitigação" }
                },
                required: ["category", "title", "probability", "impact", "mitigation"]
              },
              description: "Novos riscos operacionais identificados ou discutidos."
            },
            nextQuestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Perguntas ou tópicos críticos a serem levantados na próxima reunião."
            }
          },
          required: ["summary", "decisions", "pendencies", "tasks", "risks", "nextQuestions"]
        }
      }
    });

    const parsedData = JSON.parse(response.text.trim());
    res.json(parsedData);
  } catch (error: any) {
    console.error("Error in /api/coo/meeting:", error);
    res.status(500).json({ error: error.message || "Internal server error" });
  }
});

// Vite & Static file handling
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
