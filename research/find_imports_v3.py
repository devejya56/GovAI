import langchain
import langchain_core
import langchain_community
import pkgutil
import importlib

def find_class(package, class_name):
    # Check at package level
    if hasattr(package, class_name):
        print(f"FOUND {class_name} in {package.__name__}")
        return

    # Check subpackages
    for loader, name, is_pkg in pkgutil.walk_packages(package.__path__, package.__name__ + '.'):
        try:
            mod = importlib.import_module(name)
            if hasattr(mod, class_name):
                print(f"FOUND {class_name} in {name}")
        except Exception:
            continue

targets = ["ContextualCompressionRetriever", "InMemoryCache", "CrossEncoderReranker", "HuggingFaceCrossEncoder"]
pkgs = [langchain, langchain_core, langchain_community]

for target in targets:
    for pkg in pkgs:
        find_class(pkg, target)
