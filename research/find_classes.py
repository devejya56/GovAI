import pkgutil
import importlib
import langchain
import langchain_core
import langchain_community

def find_class(package, target):
    for loader, module_name, is_pkg in pkgutil.walk_packages(package.__path__, package.__name__ + '.'):
        try:
            module = importlib.import_module(module_name)
            if hasattr(module, target):
                print(f"FOUND {target} IN {module_name}")
        except Exception:
            continue

find_class(langchain, "ContextualCompressionRetriever")
find_class(langchain_core, "ContextualCompressionRetriever")
find_class(langchain_community, "ContextualCompressionRetriever")

find_class(langchain, "CrossEncoderReranker")
find_class(langchain_core, "CrossEncoderReranker")
find_class(langchain_community, "CrossEncoderReranker")
