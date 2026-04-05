import pkgutil
import importlib
import sys

def find_class_in_package(package_name, class_name):
    try:
        package = importlib.import_module(package_name)
    except ImportModuleError:
        return None

    if not hasattr(package, "__path__"):
        return None

    for loader, name, is_pkg in pkgutil.walk_packages(package.__path__, package.__name__ + '.'):
        try:
            module = importlib.import_module(name)
            if hasattr(module, class_name):
                return name
        except Exception:
            continue
    return None

classes_to_find = [
    ("langchain", "ContextualCompressionRetriever"),
    ("langchain_core", "InMemoryCache"),
    ("langchain_community", "FAISS"),
    ("langchain_community", "ContextualCompressionRetriever"),
    ("langchain", "InMemoryCache"),
]

for pkg, cls in classes_to_find:
    location = find_class_in_package(pkg, cls)
    if location:
        print(f"Found {cls} in {location}")
    else:
        print(f"Could not find {cls} in {pkg}")
