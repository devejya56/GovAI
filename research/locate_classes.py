import os
import langchain
import langchain_core
import langchain_community

def search_class_def(pkg_path, class_name):
    term = f"class {class_name}"
    for root, dirs, files in os.walk(pkg_path):
        for f in files:
            if f.endswith('.py'):
                file_path = os.path.join(root, f)
                try:
                    with open(file_path, 'r', encoding='utf-8') as file:
                        if term in file.read():
                            # Convert file path to module name
                            rel_path = os.path.relpath(file_path, pkg_path)
                            mod_path = rel_path.replace('.py', '').replace(os.sep, '.')
                            if mod_path.endswith('.__init__'):
                                mod_path = mod_path[:-9]
                            print(f"FOUND {class_name} in {os.path.basename(pkg_path)}.{mod_path}")
                except:
                    pass

print("Scanning for ContextualCompressionRetriever...")
search_class_def(os.path.dirname(langchain.__file__), "ContextualCompressionRetriever")
search_class_def(os.path.dirname(langchain_core.__file__), "ContextualCompressionRetriever")
search_class_def(os.path.dirname(langchain_community.__file__), "ContextualCompressionRetriever")

print("Scanning for InMemoryCache...")
search_class_def(os.path.dirname(langchain.__file__), "InMemoryCache")
search_class_def(os.path.dirname(langchain_core.__file__), "InMemoryCache")
search_class_def(os.path.dirname(langchain_community.__file__), "InMemoryCache")

print("Scanning for CrossEncoderReranker...")
search_class_def(os.path.dirname(langchain_community.__file__), "CrossEncoderReranker")
