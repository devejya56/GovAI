import streamlit as st
import os
import time
from chain import ChatbotSession, get_response_language
from dotenv import load_dotenv

# Load ENV
load_dotenv()

# Page configuration
st.set_page_config(
    page_title="GovAI: Indian Schemes Chatbot",
    page_icon="🇮🇳",
    layout="wide",
    initial_sidebar_state="expanded"
)

# --- PREMIUM STYLING (Tricolour Theme) ---
saffron = "#FF9933"
white = "#FFFFFF"
green = "#138808"
navy = "#000080"

st.markdown(f"""
<style>
    /* Main Background */
    .main {{
        background-color: #fdfdfd;
    }}
    
    /* Header Bar */
    .header-bar {{
        background: linear-gradient(90deg, {saffron} 0%, {white} 50%, {green} 100%);
        padding: 10px;
        border-radius: 10px;
        text-align: center;
        margin-bottom: 25px;
        box-shadow: 0 4px 10px rgba(0,0,0,0.1);
    }}
    
    /* Chat Bubbles */
    .stChatMessage {{
        border-radius: 18px;
        padding: 15px;
        margin-bottom: 12px;
        transition: transform 0.2s ease;
    }}
    .stChatMessage:hover {{
        transform: scale(1.005);
    }}
    
    /* Custom Sidebar styling */
    section[data-testid="stSidebar"] {{
        background-color: #f1f3f6;
        border-right: 2px solid {navy}22;
    }}

    /* Suggestion Cards */
    .suggestion-card {{
        background-color: white;
        border: 1px solid #e0e0e0;
        border-bottom: 3px solid {saffron};
        border-radius: 8px;
        padding: 10px;
        cursor: pointer;
        font-size: 14px;
        margin-bottom: 10px;
    }}
    .suggestion-card:hover {{
        background-color: #fff9f3;
    }}
</style>

<div class="header-bar">
    <h1 style="color: {navy}; margin: 0; font-family: 'Outfit', sans-serif;">Indian Government Schemes AI</h1>
    <p style="color: {navy}; margin: 0; font-size: 0.9em; opacity: 0.8;">Accurate • Grounded in Official PDFs • Multilingual</p>
</div>
""", unsafe_allow_html=True)

# --- SESSION STATE ---
if "chat_session" not in st.session_state:
    try:
        with st.spinner("Initializing AI Engine..."):
            st.session_state.chat_session = ChatbotSession()
    except Exception as e:
        st.error(f"Initialization Failed: {e}")
        st.info("Check your vectorstore/db_faiss directory and GROQ_API_KEY.")
        st.stop()

if "messages" not in st.session_state:
    st.session_state.messages = []

# --- SIDEBAR ---
with st.sidebar:
    st.image("https://upload.wikimedia.org/wikipedia/commons/5/55/Emblem_of_India.svg", width=100)
    st.title("🇮🇳 GovAI Console")
    
    st.divider()
    
    # Accessibility Mode
    accessibility = st.toggle("Accessibility Mode (Large Text)", value=False)
    if accessibility:
        st.markdown("<style>p, li, label, .stMarkdown { font-size: 1.2rem !important; }</style>", unsafe_allow_html=True)

    st.divider()
    
    # Information Header
    st.subheader("📍 Verified Context")
    st.info("This bot uses RAG (Retrieval Augmented Generation) to prevent hallucinations. All answers cite official PDF guidelines.")
    
    # Sources View
    if "last_docs" in st.session_state and st.session_state.last_docs:
        with st.expander("📚 Sources for last answer", expanded=True):
            for i, doc in enumerate(st.session_state.last_docs):
                source_name = doc.metadata.get('source', 'Unknown PDF')
                page_num = doc.metadata.get('page', '?')
                st.write(f"**{i+1}.** {os.path.basename(source_name)} (Page {page_num})")
    
    st.divider()
    if st.button("🧹 Clear Chat History", use_container_width=True):
        st.session_state.messages = []
        st.session_state.chat_session.chat_history = []
        st.session_state.last_docs = []
        st.rerun()

# --- CHAT INTERFACE ---
for message in st.session_state.messages:
    with st.chat_message(message["role"]):
        st.markdown(message["content"])

# --- QUICK SUGGESTIONS ---
if not st.session_state.messages:
    cols = st.columns(3)
    suggestions = [
        "What are PM-KISAN benefits?",
        "Ayushman Bharat eligibility",
        "PM Awas Yojana paperwork"
    ]
    for i, suggestion in enumerate(suggestions):
        if cols[i].button(suggestion, use_container_width=True):
            user_input = suggestion # Store it to process below
            st.session_state.temp_query = suggestion
            st.rerun()

# --- CHAT INPUT ---
# Handle button-triggered query or real input
query = st.chat_input("How can I help you today?")
if "temp_query" in st.session_state:
    query = st.session_state.temp_query
    del st.session_state.temp_query

if query:
    # Append User Message
    st.session_state.messages.append({"role": "user", "content": query})
    with st.chat_message("user"):
        st.markdown(query)

    # Process AI Response
    with st.chat_message("assistant"):
        with st.spinner("Analyzing official guidelines..."):
            try:
                # 1. Get raw response including docs
                lang = get_response_language(query)
                response_bundle = st.session_state.chat_session.chain.invoke({
                    "input": query,
                    "chat_history": st.session_state.chat_session.chat_history,
                    "response_language": lang
                })
                
                answer = response_bundle["answer"]
                docs = response_bundle.get("context", [])
                
                # 2. Update Chat History (internal session)
                st.session_state.chat_session.chat_history.append({"role": "user", "content": query})
                st.session_state.chat_session.chat_history.append({"role": "assistant", "content": answer})
                
                # 3. Store Docs for Sidebar
                st.session_state.last_docs = docs
                
                # 4. Display Assistant Output
                st.markdown(f"**Language Detected:** {lang}")
                st.markdown(answer)
                
                # Store for UI display
                st.session_state.messages.append({"role": "assistant", "content": answer})
                
            except Exception as e:
                st.error(f"Error processing query: {e}")
                st.exception(e)
    
    # Rerun to update sidebar results
    st.rerun()
