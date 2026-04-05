import os
import langchain
import langchain_core
import langchain_community

def search_class(pkg, class_name):
    pkg_path = os.path.dirname(pkg.__file__)
    for root, dirs, files in os.walk(pkg_path):
        for f in files:
            if f.endswith('.py'):
                file_path = os.path.join(root, f)
                try:
                    with open(file_path, 'r', encoding='utf-8') as file:
                        if f'class {class_name}' in file.read():
                            print(f"FOUND {class_name} in: {file_path}")
                except Exception:
                    pass

print("Searching for ContextualCompressionRetriever...")
search_class(langchain, "ContextualCompressionRetriever")
search_class(langchain_core, "ContextualCompressionRetriever")
search_class(langchain_community, "ContextualCompressionRetriever")

print("Searching for CrossEncoderReranker...")
search_class(langchain, "CrossEncoderReranker")
search_class(langchain_core, "CrossEncoderReranker")
search_class(langchain_community, "CrossEncoderReranker")

print("Searching for HuggingFaceCrossEncoder...")
search_class(langchain, "HuggingFaceCrossEncoder")
search_class(langchain_core, "HuggingFaceCrossEncoder")
search_class(langchain_community, "HuggingFaceCrossEncoder")
