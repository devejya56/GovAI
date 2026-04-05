import os
from langchain_community.document_loaders import PyMuPDFLoader, UnstructuredPDFLoader, DirectoryLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import FAISS
import torch
import sys

# Add backend to path to import utils
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from backend.utils.embeddings import E5Embeddings

# Configuration
DATA_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "../documents"))
DB_FAISS_PATH = os.path.abspath(os.path.join(os.path.dirname(__file__), "../backend/vectorstore/db_faiss"))
CHUNK_SIZE = 1000
CHUNK_OVERLAP = 200

# OCR-heavy or complex layout files (as per user guide)
OCR_RISK_FILES = [
    "swamitva_yojana_guidelines.pdf",
    "svanidhi_guidelines.pdf",
    "divyang_kaushal_guidelines.pdf",
    "pm_janman_guidelines.pdf",
    "she_mart_guidelines.pdf"
]

def load_documents():
    """
    Load PDFs from the data directory.
    Uses PyMuPDF for text-based PDFs and Unstructured for OCR-heavy ones.
    """
    documents = []
    
    for root, dirs, files in os.walk(DATA_PATH):
        for file in files:
            if file.endswith(".pdf"):
                file_path = os.path.join(root, file)
                print(f"📄 Loading: {file}...")
                
                try:
                    if file in OCR_RISK_FILES:
                        print(f"  🔍 [OCR] Using Unstructured hi_res for {file}")
                        loader = UnstructuredPDFLoader(file_path, strategy="hi_res")
                    else:
                        loader = PyMuPDFLoader(file_path)
                    
                    documents.extend(loader.load())
                except Exception as e:
                    print(f"  ❌ Error loading {file}: {e}")
                    
    return documents

def create_vector_db():
    # 1. Load documents
    docs = load_documents()
    if not docs:
        print("❌ No documents found. Ingestion aborted.")
        return

    print(f"✅ Total pages loaded: {len(docs)}")

    # 2. Split documents into chunks
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=CHUNK_SIZE,
        chunk_overlap=CHUNK_OVERLAP,
        separators=["\n\n", "\n", " ", ""]
    )
    chunks = text_splitter.split_documents(docs)
    print(f"✂️ Split into {len(chunks)} chunks.")

    # 3. Initialize E5 Embeddings
    # Use GPU if available
    device = "cuda" if torch.cuda.is_available() else "cpu"
    print(f"🧠 Using device: {device}")
    
    embeddings = E5Embeddings(model_kwargs={'device': device})

    # 4. Create and save FAISS index
    print("🚀 Creating FAISS index... This may take a while depending on data size.")
    db = FAISS.from_documents(chunks, embeddings)
    db.save_local(DB_FAISS_PATH)
    print(f"💾 Vector database saved to {DB_FAISS_PATH}")

if __name__ == "__main__":
    create_vector_db()
