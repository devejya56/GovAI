import os
import langchain
import langchain_core
import langchain_community

def search_term(pkg, term):
    pkg_path = os.path.dirname(pkg.__file__)
    for root, dirs, files in os.walk(pkg_path):
        for f in files:
            if f.endswith('.py'):
                file_path = os.path.join(root, f)
                try:
                    with open(file_path, 'r', encoding='utf-8') as file:
                        if term in file.read():
                            print(f"FOUND candidate for {term} in: {file_path}")
                except Exception:
                    pass

print("Searching for ContextualCompressionRetriever...")
search_term(langchain, "ContextualCompressionRetriever")
search_term(langchain_community, "ContextualCompressionRetriever")

print("Searching for CrossEncoderReranker...")
search_term(langchain, "CrossEncoderReranker")
search_term(langchain_community, "CrossEncoderReranker")
