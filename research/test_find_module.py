import pkgutil
import langchain
import langchain_community
import langchain_core
import importlib

def find_class_in_package(package, class_name):
    # First check if it's directly in the package
    if hasattr(package, class_name):
        print(f"FOUND {class_name} in {package.__name__}")
        return
    
    # Then walk through submodules
    for loader, name, is_pkg in pkgutil.walk_packages(package.__path__, package.__name__ + '.'):
        try:
            # Skip heavy modules if needed, but let's try all for now
            module = importlib.import_module(name)
            if hasattr(module, class_name):
                print(f"FOUND {class_name} in {name}")
                # Don't return, find all occurrences
        except Exception:
            continue

targets = ['ContextualCompressionRetriever', 'CrossEncoderReranker', 'HuggingFaceCrossEncoder', 'InMemoryCache']
packages = [langchain, langchain_community, langchain_core]

for target in targets:
    print(f"--- Searching for {target} ---")
    for pkg in packages:
        find_class_in_package(pkg, target)
