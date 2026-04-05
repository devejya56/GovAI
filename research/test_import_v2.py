import traceback

attempts = [
    "from langchain.retrievers import ContextualCompressionRetriever",
    "from langchain_core.retrievers import ContextualCompressionRetriever",
    "from langchain_community.retrievers import ContextualCompressionRetriever",
    "from langchain.retrievers.document_compressors.cross_encoder import CrossEncoderReranker",
    "from langchain_community.document_compressors.cross_encoder import CrossEncoderReranker",
    "from langchain_core.caches import InMemoryCache",
    "from langchain_community.cache import InMemoryCache",
]

for attempt in attempts:
    try:
        exec(attempt)
        print(f"SUCCESS: {attempt}")
    except Exception:
        print(f"FAILED: {attempt}")
