import os

def search_files(path, term):
    for root, dirs, files in os.walk(path):
        for file in files:
            if file.endswith(".py"):
                file_path = os.path.join(root, file)
                try:
                    with open(file_path, "r", encoding="utf-8") as f:
                        if term in f.read():
                            print(f"FOUND '{term}' in {file_path}")
                except Exception:
                    continue

site_packages = r"C:\Users\ASUS\AppData\Local\Programs\Python\Python311\Lib\site-packages"
search_files(os.path.join(site_packages, "langchain"), "ContextualCompressionRetriever")
search_files(os.path.join(site_packages, "langchain_core"), "ContextualCompressionRetriever")
search_files(os.path.join(site_packages, "langchain_community"), "ContextualCompressionRetriever")

search_files(os.path.join(site_packages, "langchain"), "CrossEncoderReranker")
search_files(os.path.join(site_packages, "langchain_core"), "CrossEncoderReranker")
search_files(os.path.join(site_packages, "langchain_community"), "CrossEncoderReranker")
