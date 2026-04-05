from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import os
try:
    from .chain import ChatbotSession, get_response_language
except ImportError:
    from chain import ChatbotSession, get_response_language
from dotenv import load_dotenv

# Load ENV
load_dotenv()

app = FastAPI(title="GovAI Backend", version="1.0.0")

# Enable CORS for Next.js (port 3000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Persistent Chatbot Session
chatbot_session = ChatbotSession()

class ChatRequest(BaseModel):
    message: str
    history: List[dict] = []
    profile: Optional[dict] = None

class SourceMetadata(BaseModel):
    source: str
    page: Optional[int] = None

class ChatResponse(BaseModel):
    answer: str
    language: str
    sources: List[SourceMetadata]

@app.post("/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest):
    try:
        # 1. Detect Language
        lang = get_response_language(request.message)
        
        # 2. Invoke RAG Chain
        # Note: We pass the history and user profile to maintain context and personalization
        response_bundle = chatbot_session.chain.invoke({
            "input": request.message,
            "chat_history": request.history,
            "profile": request.profile,
            "response_language": lang
        })
        
        answer = response_bundle["answer"]
        context_docs = response_bundle.get("context", [])
        
        # 3. Extract Sources
        sources = []
        for doc in context_docs:
            sources.append(SourceMetadata(
                source=os.path.basename(doc.metadata.get("source", "Unknown")),
                page=doc.metadata.get("page")
            ))
            
        return ChatResponse(
            answer=answer,
            language=lang,
            sources=sources
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
async def health_check():
    return {"status": "online", "engine": "LangChain 0.2.x", "llm": "Llama-3.1", "embeddings": "E5-Base"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
