import sys
import os
import json
from dotenv import load_dotenv

# Reconfigure stdout/stderr to use UTF-8 encoding on Windows
if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')
if hasattr(sys.stderr, 'reconfigure'):
    sys.stderr.reconfigure(encoding='utf-8')


# Find root directory and load .env
current_dir = os.path.dirname(os.path.abspath(__file__))
root_dir = os.path.dirname(current_dir)
load_dotenv(os.path.join(root_dir, ".env"))

# Set GOOGLE_API_KEY if not set but GEMINI_API_KEY is set
if "GEMINI_API_KEY" in os.environ and "GOOGLE_API_KEY" not in os.environ:
    os.environ["GOOGLE_API_KEY"] = os.environ["GEMINI_API_KEY"]

try:
    from langchain_google_genai import GoogleGenerativeAIEmbeddings
    from langchain_chroma import Chroma
    from flashrank import Ranker, RerankRequest
except ImportError as e:
    sys.stderr.write(f"ImportError: {str(e)}\n")
    print(json.dumps([]))
    sys.exit(0)

def main():
    if len(sys.argv) < 2:
        print(json.dumps([]))
        return
    query = sys.argv[1]
    
    persist_dir = os.path.join(current_dir, "chroma_db_advanced")
    
    try:
        embeddings = GoogleGenerativeAIEmbeddings(model="models/gemini-embedding-001")
        vectorstore = Chroma(
            persist_directory=persist_dir,
            collection_name="legal_rag_advanced",
            embedding_function=embeddings
        )
        
        # Retrieve docs
        retriever = vectorstore.as_retriever(search_kwargs={"k": 8})
        docs = retriever.invoke(query)
        
        if not docs:
            print(json.dumps([]))
            return
            
        # Rerank
        ranker = Ranker(model_name="ms-marco-MultiBERT-L-12")
        passages = [{"id": i, "text": d.page_content} for i, d in enumerate(docs)]
        reranked = ranker.rerank(RerankRequest(query=query, passages=passages))
        
        reranked_docs = []
        for item in reranked[:8]:
            idx = item["id"]
            d = docs[idx]
            reranked_docs.append({
                "page_content": d.page_content,
                "metadata": {
                    "doc_title": d.metadata.get("doc_title", "Không rõ"),
                    "hierarchy_path": d.metadata.get("hierarchy_path", "Không rõ")
                }
            })
            
        print(json.dumps(reranked_docs, ensure_ascii=False))
    except Exception as e:
        sys.stderr.write(f"Error in retrieval script: {str(e)}\n")
        print(json.dumps([]))

if __name__ == "__main__":
    main()
