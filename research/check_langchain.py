import sys
import importlib

def check_import(module_name, class_name):
    try:
        module = importlib.import_module(module_name)
        if hasattr(module, class_name):
            print(f"SUCCESS: {class_name} found in {module_name}")
            return True
        else:
            # Check if it's available as an attribute (e.g. from __init__)
            if class_name in dir(module):
                print(f"SUCCESS: {class_name} found in {module_name} (dir)")
                return True
    except ImportError:
        pass
    except Exception as e:
        print(f"ERROR checking {module_name}.{class_name}: {e}")
    return False

search_map = {
    "ContextualCompressionRetriever": [
        "langchain.retrievers",
        "langchain.retrievers.contextual_compression",
        "langchain_community.retrievers",
        "langchain_core.retrievers",
    ],
    "InMemoryCache": [
        "langchain_core.caches",
        "langchain.caches",
        "langchain_community.cache",
        "langchain.cache",
    ],
    "FAISS": [
        "langchain_community.vectorstores",
        "langchain.vectorstores",
    ],
    "FlashrankRerank": [
        "langchain_community.document_compressors",
        "langchain.document_compressors",
    ],
    "Groq": [
        "langchain_groq",
        "langchain_community.chat_models",
    ]
}

print(f"Python version: {sys.version}")
for cls, modules in search_map.items():
    print(f"\nSearching for {cls}...")
    found = False
    for mod in modules:
        if check_import(mod, cls):
            found = True
            break
    if not found:
        print(f"FAILED: {cls} not found in listed locations.")
