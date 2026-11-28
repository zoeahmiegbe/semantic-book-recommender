"""NextRead core: loading the catalog, ranking books for a query, and explaining each match.

Shared by the notebooks and (later) the FastAPI backend, so there's one copy of the logic.
The reasoning behind each piece is in notebooks/02_embed.ipynb, 03_experiments.ipynb,
04_explanations.ipynb and 05_model_comparison.ipynb.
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

# Ranking: which model finds the books, and the catalog embeddings it made (row i = book i)
RANKERS = {
    "mpnet_v2": ("all-mpnet-base-v2", "embeddings_mpnet_v2.npy"),   # default: best recall in 05
    "genres_v2": ("all-MiniLM-L6-v2", "embeddings_genres_v2.npy"),  # previous working version
    "genres": ("all-MiniLM-L6-v2", "embeddings_genres.npy"),
    "desc": ("all-MiniLM-L6-v2", "embeddings.npy"),
}

# The cards are built with the same model that ranks. With MiniLM explaining MPNet's picks,
# the cards undersold good books because the explainer couldn't see what the ranker saw (05).

# Broad GoodReads tags that say little about a book (see 02_embed)
DROP = {"Fiction", "Audiobook", "Novels", "Adult"}

# Thresholds, recalibrated for MPNet in 05_model_comparison (first chosen for MiniLM in 04)
SENTENCE_THRESHOLD = 0.40       # an aspect is covered by a blurb sentence at or above this
GENRE_ASPECT_THRESHOLD = 0.60   # real genre matches score 0.74+ with MPNet, loose ones 0.41-0.54
GENRE_DISPLAY_THRESHOLD = 0.0   # card shows the book's 2 tags closest to the query (they're real tags, so no cutoff)
MIN_QUOTE_CHARS = 50            # shorter sentences don't say enough to be the quote
MAX_STARS_TAGS_ONLY = 3         # cap when only genre tags (no blurb sentence) support the match
SHORT_ASPECT_WORDS = 2          # aspects this short (like "Maine") can also match by appearing word-for-word


# ---------- text helpers (no model needed) ----------

def split_aspects(query):
    """Split a query into the separate things it asks for, on connecting words."""
    pattern = r" and | where | about | that | with | set in "   # spaces keep words like "husband" whole
    pieces = [p.strip() for p in re.split(pattern, query)]
    return [p for p in pieces if len(p) > 2]


def split_sentences(text):
    """Split a blurb into sentences, keeping the punctuation (sentences get quoted)."""
    pieces = [p.strip() for p in re.split(r"(?<=[.!?])\s+", text)]
    return [p for p in pieces if len(p) > 20]


# GoodReads edition notes that sometimes sit at the start of a blurb (they aren't about the book)
EDITION_NOTES = [
    r"ASIN\s+\w+\s+moved to the more recent edition\.?\s*",
    r"Librarian'?s? note:.*?\.(?=\s|[A-Z]|$)\s*",
    r"This is a collector'?s edition.*?\.\s*",
]


def clean_blurb(text):
    """Strip GoodReads edition notes so they don't get quoted or matched."""
    for pattern in EDITION_NOTES:
        text = re.sub(pattern, "", text, flags=re.IGNORECASE)
    return text.strip()


def parse_genres(genres_str):
    """GoodReads stores genres as a string that looks like a list. Drop the broad tags."""
    return [g for g in ast.literal_eval(genres_str) if g not in DROP]


# ---------- the recommender ----------

class NextRead:
    """Loads the models and catalog once, then answers queries.

    Loading takes a few seconds, so the API should create one of these at startup.
    One model both ranks the books and builds the explanation cards.
    The thresholds above were tuned for MPNet, so other versions will need their own.
    """

    def __init__(self, version="mpnet_v2"):
        rank_name, emb_file = RANKERS[version]
        self.model = SentenceTransformer(rank_name)
        self.df = pd.read_csv(DATA / "books_clean.csv")
        self.emb = np.load(DATA / emb_file)

        # Embeddings only line up with the CSV by row order, so check before trusting anything
        if not np.array_equal(np.load(DATA / "book_ids.npy"), self.df["book_id"].values):
            raise RuntimeError("embeddings are out of date with books_clean.csv - rerun 02_embed")
        if len(self.emb) != len(self.df):
            raise RuntimeError("embeddings file has the wrong number of rows - rerun 02_embed")

        # Filter flags, worked out once from the raw genre tags
        all_genres = self.df["genres"].apply(ast.literal_eval)
        self.is_nonfiction = all_genres.apply(lambda g: "Nonfiction" in g).values
        self.is_ya = all_genres.apply(lambda g: "Young Adult" in g).values

    def filter_mask(self, fiction="fiction", audience="any"):
        """True for books that pass the filters.

        fiction:  "fiction" (default), "nonfiction" or "any"   - uses the Nonfiction tag
        audience: "any" (default), "ya" or "adult"             - uses the Young Adult tag
        """
        mask = np.ones(len(self.df), dtype=bool)
        if fiction == "fiction":
            mask &= ~self.is_nonfiction
        elif fiction == "nonfiction":
            mask &= self.is_nonfiction
        if audience == "ya":
            mask &= self.is_ya
        elif audience == "adult":
            mask &= ~self.is_ya
        return mask

    def recommend(self, query, k=10, fiction="fiction", audience="any"):
        """Top k books for a query that pass the filters, as a DataFrame with a score column."""
        query_vec = self.model.encode(query, normalize_embeddings=True)
        scores = self.emb @ query_vec                 # vectors are normalized, so this is cosine similarity
        # Filtered-out books can never make the top k, so filters apply to the whole catalog
        scores = np.where(self.filter_mask(fiction, audience), scores, -np.inf)
        k = min(k, int(np.isfinite(scores).sum()))    # a strict filter could leave fewer than k books
        top_idx = np.argsort(scores)[::-1][:k]
        results = self.df.iloc[top_idx].copy()
        results["score"] = scores[top_idx]
        return results

    def match_aspects(self, aspects, sentences, threshold=SENTENCE_THRESHOLD):
        """For each aspect, its best sentence. Returns [(aspect, sentence, score)] above threshold."""
        if not aspects or not sentences:
            return []
        scores = (self.model.encode(aspects, normalize_embeddings=True)
                  @ self.model.encode(sentences, normalize_embeddings=True).T)
        best = scores.max(axis=1)
        best_idx = scores.argmax(axis=1)
        return [(aspects[i], sentences[best_idx[i]], float(best[i]))
                for i in range(len(aspects)) if best[i] >= threshold]

    def match_genres(self, text, genres_str, top_n=2, threshold=GENRE_DISPLAY_THRESHOLD):
        """The book's genre tags closest to some text. Returns [(genre, score)] above threshold."""
        genres = parse_genres(genres_str)
        if not genres:
            return []
        scores = (self.model.encode(genres, normalize_embeddings=True)
                  @ self.model.encode(text, normalize_embeddings=True))
        top = np.argsort(scores)[::-1][:top_n]
        return [(genres[i], float(scores[i])) for i in top if scores[i] >= threshold]

    def explain(self, query, row):
        """Card data for one book: stars, genres, best quote, and which aspects matched."""
        aspects = split_aspects(query)
        blurb = clean_blurb(row["book_details"])
        sentences = split_sentences(blurb)

        sentence_matches = self.match_aspects(aspects, sentences)
        by_sentence = {a for a, _, _ in sentence_matches}

        # An aspect is matched if a sentence OR a strong genre tag supports it
        description = blurb.lower()
        aspect_list = []
        any_literal = False
        for a in aspects:
            # Short aspects like a place name get diluted when compared to a whole sentence,
            # so for those, the word itself appearing in the blurb also counts ("a heist" -> "heist")
            core = re.sub(r"^(a|an|the) ", "", a.lower())
            literal = len(a.split()) <= SHORT_ASPECT_WORDS and bool(re.search(rf"\b{re.escape(core)}\b", description))
            any_literal |= literal
            matched = a in by_sentence or literal or bool(
                self.match_genres(a, row["genres"], top_n=1, threshold=GENRE_ASPECT_THRESHOLD))
            aspect_list.append({"text": a, "matched": matched})

        n_matched = sum(x["matched"] for x in aspect_list)
        stars = 1 + round(4 * n_matched / len(aspects)) if aspects else 1
        # Tags alone are weaker evidence than the blurb itself, so no blurb evidence caps the stars
        if not sentence_matches and not any_literal:
            stars = min(stars, MAX_STARS_TAGS_ONLY)

        good = [m for m in sentence_matches if len(m[1]) >= MIN_QUOTE_CHARS]
        quote = max(good, key=lambda m: m[2])[1] if good else None

        return {
            "stars": stars,
            "genres": [g for g, _ in self.match_genres(query, row["genres"])],
            "quote": quote,
            "aspects": aspect_list,
        }

    def search(self, query, k=10, fiction="fiction", audience="any"):
        """Recommend + explain together: one dict per book, ready for the API."""
        results = []
        for _, row in self.recommend(query, k, fiction, audience).iterrows():
            results.append({
                "book_id": int(row["book_id"]),
                "title": row["book_title"],
                "author": row["author"],
                "cover": row["cover_image_uri"],
                "description": clean_blurb(row["book_details"]),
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
