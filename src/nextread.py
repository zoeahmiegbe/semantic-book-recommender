"""NextRead core: loading the catalog, ranking books for a query, and explaining each match.

Shared by the notebooks and (later) the FastAPI backend, so there's one copy of the logic.
The reasoning behind each piece is in notebooks/02_embed.ipynb, 03_experiments.ipynb
and 04_explanations.ipynb.
"""

import ast
import re
from pathlib import Path

import numpy as np
import pandas as pd
from sentence_transformers import SentenceTransformer

# Paths are based on where this file lives, so imports work from anywhere
ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "data"

MODEL_NAME = "all-MiniLM-L6-v2"
EMBEDDINGS = {
    "desc": "embeddings.npy",
    "genres": "embeddings_genres.npy",
    "genres_v2": "embeddings_genres_v2.npy",   # working version: filtered genres + description
}

# Broad GoodReads tags that say little about a book (see 02_embed)
DROP = {"Fiction", "Audiobook", "Novels", "Adult"}

# Thresholds chosen in 04_explanations
SENTENCE_THRESHOLD = 0.40       # an aspect is covered by a blurb sentence at or above this
GENRE_ASPECT_THRESHOLD = 0.50   # stricter for one-word tags ("School" vs "high school romance")
GENRE_DISPLAY_THRESHOLD = 0.30  # genres shown on the card
MIN_QUOTE_CHARS = 50            # shorter sentences don't say enough to be the quote


# ---------- text helpers (no model needed) ----------

def split_aspects(query):
    """Split a query into the separate things it asks for, on connecting words."""
    pattern = r" and | where | about | that | with "   # spaces keep words like "husband" whole
    pieces = [p.strip() for p in re.split(pattern, query)]
    return [p for p in pieces if len(p) > 2]


def split_sentences(text):
    """Split a blurb into sentences, keeping the punctuation (sentences get quoted)."""
    pieces = [p.strip() for p in re.split(r"(?<=[.!?])\s+", text)]
    return [p for p in pieces if len(p) > 20]


def parse_genres(genres_str):
    """GoodReads stores genres as a string that looks like a list. Drop the broad tags."""
    return [g for g in ast.literal_eval(genres_str) if g not in DROP]


# ---------- the recommender ----------

class NextRead:
    """Loads the model and catalog once, then answers queries.

    Loading takes a few seconds, so the API should create one of these at startup.
    """

    def __init__(self, version="genres_v2"):
        self.model = SentenceTransformer(MODEL_NAME)
        self.df = pd.read_csv(DATA / "books_clean.csv")
        self.emb = np.load(DATA / EMBEDDINGS[version])

        # Embeddings only line up with the CSV by row order, so check before trusting anything
        if not np.array_equal(np.load(DATA / "book_ids.npy"), self.df["book_id"].values):
            raise RuntimeError("embeddings are out of date with books_clean.csv - rerun 02_embed")
        if len(self.emb) != len(self.df):
            raise RuntimeError("embeddings file has the wrong number of rows - rerun 02_embed")

    def recommend(self, query, k=10):
        """Top k books for a query, as a DataFrame with a score column."""
        query_vec = self.model.encode(query)
        scores = self.emb @ query_vec                 # vectors are normalized, so this is cosine similarity
        top_idx = np.argsort(scores)[::-1][:k]
        results = self.df.iloc[top_idx].copy()
        results["score"] = scores[top_idx]
        return results

    def match_aspects(self, aspects, sentences, threshold=SENTENCE_THRESHOLD):
        """For each aspect, its best sentence. Returns [(aspect, sentence, score)] above threshold."""
        if not aspects or not sentences:
            return []
        scores = self.model.encode(aspects) @ self.model.encode(sentences).T
        best = scores.max(axis=1)
        best_idx = scores.argmax(axis=1)
        return [(aspects[i], sentences[best_idx[i]], float(best[i]))
                for i in range(len(aspects)) if best[i] >= threshold]

    def match_genres(self, text, genres_str, top_n=2, threshold=GENRE_DISPLAY_THRESHOLD):
        """The book's genre tags closest to some text. Returns [(genre, score)] above threshold."""
        genres = parse_genres(genres_str)
        if not genres:
            return []
        scores = self.model.encode(genres) @ self.model.encode(text)
        top = np.argsort(scores)[::-1][:top_n]
        return [(genres[i], float(scores[i])) for i in top if scores[i] >= threshold]

    def explain(self, query, row):
        """Card data for one book: stars, genres, best quote, and which aspects matched."""
        aspects = split_aspects(query)
        sentences = split_sentences(row["book_details"])

        sentence_matches = self.match_aspects(aspects, sentences)
        by_sentence = {a for a, _, _ in sentence_matches}

        # An aspect is matched if a sentence OR a strong genre tag supports it
        aspect_list = []
        for a in aspects:
            matched = a in by_sentence or bool(
                self.match_genres(a, row["genres"], top_n=1, threshold=GENRE_ASPECT_THRESHOLD))
            aspect_list.append({"text": a, "matched": matched})

        n_matched = sum(x["matched"] for x in aspect_list)
        stars = 1 + round(4 * n_matched / len(aspects)) if aspects else 1

        good = [m for m in sentence_matches if len(m[1]) >= MIN_QUOTE_CHARS]
        quote = max(good, key=lambda m: m[2])[1] if good else None

        return {
            "stars": stars,
            "genres": [g for g, _ in self.match_genres(query, row["genres"])],
            "quote": quote,
            "aspects": aspect_list,
        }

    def search(self, query, k=10):
        """Recommend + explain together: one dict per book, ready for the API."""
        results = []
        for _, row in self.recommend(query, k).iterrows():
            results.append({
                "book_id": int(row["book_id"]),
                "title": row["book_title"],
                "author": row["author"],
                "cover": row["cover_image_uri"],
                "description": row["book_details"],
                "score": float(row["score"]),
                **self.explain(query, row),
            })
        return results


if __name__ == "__main__":
    # Quick check from the repo root:  python src/nextread.py
    nr = NextRead()
    for book in nr.search("a sweet, funny high school romance about secret love letters", k=3):
        print(f"{book['title']}  {'★' * book['stars']}{'☆' * (5 - book['stars'])}  {book['genres']}")
        print("  ", " | ".join(("✓ " if a["matched"] else "✗ ") + a["text"] for a in book["aspects"]))
