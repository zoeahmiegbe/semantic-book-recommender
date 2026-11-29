"""Deploys the NextRead API to Modal (serverless: it sleeps when nobody is using it).

Deploy with:  modal deploy modal_app.py
"""
import modal

app = modal.App("nextread")


def download_model():
    # Runs once while the image is built, so the model is baked in instead of downloaded on every cold start
    from sentence_transformers import SentenceTransformer
    SentenceTransformer("sentence-transformers/all-mpnet-base-v2")


image = (
    modal.Image.debian_slim(python_version="3.12")
    .pip_install("torch", index_url="https://download.pytorch.org/whl/cpu")  # CPU-only torch: much smaller
    .pip_install_from_requirements("requirements.txt")
    .run_function(download_model)
    # Only the three data files the API needs, not the whole data folder
    .add_local_file("data/books_clean.csv", "/root/data/books_clean.csv")
    .add_local_file("data/book_ids.npy", "/root/data/book_ids.npy")
    .add_local_file("data/embeddings_mpnet_v2.npy", "/root/data/embeddings_mpnet_v2.npy")
    .add_local_dir("src", "/root/src")
)


@app.function(image=image, memory=2048, scaledown_window=300)  # stays warm 5 minutes after the last request
@modal.asgi_app()
def web():
    import sys
    sys.path.insert(0, "/root/src")
    from api import app as fastapi_app
    return fastapi_app
