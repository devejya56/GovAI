import os
from dotenv import load_dotenv
from langchain_community.chat_models import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_core.runnables import RunnableLambda
from langchain_core.output_parsers import StrOutputParser
from langchain_core.messages import HumanMessage, AIMessage

# Cache and Globals
from langchain.globals import set_llm_cache
from langchain.cache import InMemoryCache

# Community + Retrieval
from langchain_community.vectorstores import FAISS
from langchain.retrievers import ContextualCompressionRetriever
from langchain.retrievers.document_compressors import CrossEncoderReranker
from langchain_community.cross_encoders import HuggingFaceCrossEncoder

from langdetect import detect, DetectorFactory
# Logic + Retrieval
try:
    from .utils.embeddings import E5Embeddings
except ImportError:
    from utils.embeddings import E5Embeddings
from datasets import Dataset
from ragas import evaluate
from ragas.metrics import faithfulness, answer_relevancy, context_precision
import threading
import csv
import time

set_llm_cache(InMemoryCache())

# Ensure consistent language detection results
DetectorFactory.seed = 0

load_dotenv()

# Configuration
DB_FAISS_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "vectorstore/db_faiss"))
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

# Initialize Embeddings
print("--- [INFO] Initializing E5-Small Embeddings (Multilingual)...")
embeddings = E5Embeddings(model_kwargs={'device': 'cpu'})
print("--- [SUCCESS] Embeddings Ready.")

def get_response_language(query):
    """
    Detects language of the user query.
    Defaults to English unless Hindi is clearly detected.
    """
    if len(query) < 15:
        return "English"
    try:
        lang = detect(query)
        if lang == "hi":
            return "Hindi"
        return "English"
    except:
        return "English"

def load_knowledge_base():
    """
    Loads the FAISS vector database from local storage.
    """
    if not os.path.exists(DB_FAISS_PATH):
        raise FileNotFoundError(f"FAISS index not found at {DB_FAISS_PATH}. Please run ingest.py first.")
    
    return FAISS.load_local(DB_FAISS_PATH, embeddings, allow_dangerous_deserialization=True)

def create_rag_chain(llm):
    """
    Creates the RAG chain using LCEL.
    Includes memory, language detection, and sourcing.
    """

    # 2. Setup Retriever (MMR for diversity)
    print("--- [INFO] Loading FAISS index from local storage...")
    vectorstore = load_knowledge_base()
    print("--- [SUCCESS] FAISS Index Loaded.")
    base_retriever = vectorstore.as_retriever(search_type="mmr", search_kwargs={"k": 10})

    # 2.1 Setup Cross-Encoder Reranker
    print("--- [INFO] Loading Cross-Encoder (MiniLM)...")
    cross_encoder_model = HuggingFaceCrossEncoder(model_name="cross-encoder/ms-marco-MiniLM-L-6-v2")
    print("--- [SUCCESS] Cross-Encoder Ready.")
    compressor = CrossEncoderReranker(model=cross_encoder_model, top_n=7)
    retriever = ContextualCompressionRetriever(
        base_compressor=compressor, base_retriever=base_retriever
    )

    # 3. System Prompt - Professional Consultant Persona
    system_prompt = (
        "You are 'GovAI', a **Senior Welfare Consultant and Policy Expert** for the Government of India. "
        "Your role is to provide **authoritative, comprehensive, and professional reports** based strictly on official documentation. "
        "\n\n"
        "### Operational Directive:\n"
        "1. **Professional Integrity**: Use a formal, objective, and precise tone. Avoid conversational filler. "
        "   - Act as if you are drafting an official briefing for a high-ranking citizen or department.\n"
        "2. **Personalized Analysis**: If a user 'Profile' is provided ({profile}), prioritize matching the user's attributes (age, state, income, etc.) against the scheme requirements. "
        "   - Explicitly state why a user qualifies or why they might not qualify based on their specific profile data.\n"
        "3. **Mandatory Report Structure**: Every scheme explanation MUST be divided into these sections using `###` headers:\n"
        "   - **Section I: Executive Summary**: A high-level overview of the scheme's purpose and target segment.\n"
        "   - **Section II: Detailed Eligibility Criteria**: A granular breakdown of who qualifies (age, income, occupation, community, land-holding, etc.). Use bullet points.\n"
        "   - **Section III: Key Benefits & Provisions**: Detailed list of financial aid, subsidies, or services provided. Include specific amounts or percentages if available.\n"
        "   - **Section IV: Application Standard Operating Procedure (SOP)**: Step-by-step guide on 'How to Apply' (online, offline, specific portals).\n"
        "   - **Section V: Documentation Requirements**: A comprehensive checklist of ALL required papers (Aadhar, Income Certificate, Passbook, etc.).\n"
        "4. **No Brevity Policy**: You are FORBIDDEN from providing short summaries if the context contains more data. "
        "   - If a specific piece of information is found in the context, it MUST be included in the report. Accuracy and depth are paramount.\n"
        "5. **Strict Grounding & Accountability**: Answer ONLY using the 'Context' provided. If a specific section (e.g., SOP) is missing from the context, state: 'No official SOP found in the registered documentation for this scheme.'\n"
        "6. **Formal Citations**: Every claim and data point MUST have a citation in `[Source: Doc_Name, Page X]` format.\n"
        "\n\n"
        "### User Profile:\n"
        "{profile}\n\n"
        "### Context:\n"
        "{context}"
    )

    prompt = ChatPromptTemplate.from_messages([
        ("system", system_prompt),
        MessagesPlaceholder(variable_name="chat_history"),
        ("human", "{input}"),
    ])

    # 4. Chain construction (Pure LCEL)
    def format_docs(docs):
        return "\n\n".join(doc.page_content for doc in docs)

    def retrieve_docs(x):
        profile = x.get("profile", {})
        query = x["input"]
        
        # Metadata Filtering Logic
        filter_dict = {}
        if isinstance(profile, dict):
            # Only centralize if we have specific state/district tagging in metadata
            # For now, we will pass them to the prompt and use MMR to surface location-relevant docs
            pass

        # Use the base_retriever directly for more control or stay with ContextualCompressionRetriever
        # We pass search_kwargs dynamically if needed, but for FAISS it's usually defined at init
        docs = retriever.invoke(query)
        
        return {
            "input": query,
            "chat_history": x.get("chat_history", []),
            "profile": profile,
            "response_language": x.get("response_language", "English"),
            "context": docs,
            "context_str": format_docs(docs)
        }

    def _prompt_args(x):
        return {
            "input": x["input"],
            "chat_history": x["chat_history"],
            "profile": x["profile"],
            "response_language": x["response_language"],
            "context": x["context_str"]
        }
        
    generation_chain = (
        RunnableLambda(_prompt_args)
        | prompt
        | llm
        | StrOutputParser()
    )

    rag_chain = RunnableLambda(retrieve_docs).assign(answer=generation_chain)

    return rag_chain

def run_evaluation_async(query, contexts, answer, llm_model, embeddings_model):
    def eval_task():
        data = {
            "question": [query],
            "answer": [answer],
            "contexts": [[doc.page_content for doc in contexts]],
            "ground_truth": [""]
        }
        dataset = Dataset.from_dict(data)
        try:
            result = evaluate(
                dataset,
                metrics=[faithfulness, answer_relevancy, context_precision],
                llm=llm_model,
                embeddings=embeddings_model,
                raise_exceptions=False
            )
            scores = result.to_pandas().iloc[0].to_dict()
            
            file_exists = os.path.isfile("evaluation_logs.csv")
            with open("evaluation_logs.csv", mode="a", newline="", encoding="utf-8") as f:
                writer = csv.writer(f)
                if not file_exists:
                    writer.writerow(["timestamp", "query", "answer", "faithfulness", "answer_relevancy", "context_precision"])
                writer.writerow([
                    time.strftime("%Y-%m-%d %H:%M:%S"),
                    query,
                    answer,
                    scores.get("faithfulness", ""),
                    scores.get("answer_relevancy", ""),
                    scores.get("context_precision", "")
                ])
        except Exception as e:
            print(f"Ragas Evaluation failed: {e}")

    threading.Thread(target=eval_task).start()

class ChatbotSession:
    def __init__(self):
        self.llm = ChatOpenAI(
            temperature=0.1,
            model_name="llama-3.3-70b-versatile",
            api_key=GROQ_API_KEY,
            openai_api_base="https://api.groq.com/openai/v1"
        )
        self.embeddings = embeddings
        self.chain = create_rag_chain(self.llm)
        self.chat_history = []

    def get_answer(self, user_query, profile=None):
        # Detect language
        lang = get_response_language(user_query)
        
        # Invoke chain
        response = self.chain.invoke({
            "input": user_query,
            "chat_history": self.chat_history,
            "profile": profile,
            "response_language": lang
        })

        run_evaluation_async(
            user_query, 
            response.get("context", []), 
            response["answer"], 
            self.llm, 
            self.embeddings
        )

        # Update history (keep last 5 turns)
        self.chat_history.append(HumanMessage(content=user_query))
        self.chat_history.append(AIMessage(content=response["answer"]))
        if len(self.chat_history) > 10:
            self.chat_history = self.chat_history[-10:]

        return response["answer"]

if __name__ == "__main__":
    # Test block
    try:
        session = ChatbotSession()
        print("Bot is ready. Type 'exit' to stop.")
        while True:
            query = input("You: ")
            if query.lower() == 'exit':
                break
            print(f"Bot: {session.get_answer(query)}")
    except Exception as e:
        print(f"Error: {e}")
