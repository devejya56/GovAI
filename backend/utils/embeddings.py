from langchain_community.embeddings import HuggingFaceEmbeddings

class E5Embeddings(HuggingFaceEmbeddings):
    """
    A custom wrapper for the intfloat/multilingual-e5-small embeddings model.
    E5 models require specific prefixes: 'query: ' for queries and 'passage: ' for documents.
    """
    def __init__(self, **kwargs):
        # Default to multilingual-e5-small if not specified
        model_name = kwargs.pop("model_name", "intfloat/multilingual-e5-small")
        super().__init__(model_name=model_name, **kwargs)

    def embed_documents(self, texts):
        # Add the 'passage: ' prefix to each document for the E5 model
        prefixed_texts = [f"passage: {t}" for t in texts]
        return super().embed_documents(prefixed_texts)

    def embed_query(self, text):
        # Add the 'query: ' prefix to the user query for retrieval
        return super().embed_query(f"query: {text}")
