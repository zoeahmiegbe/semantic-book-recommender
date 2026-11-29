# NextRead

**Describe the book you're in the mood for (the vibe, the protagonist, the specifics) and NextRead finds books that match the meaning of your description, not just keywords.**

**Live demo:** https://semantic-book-recommender-tau.vercel.app/
(The first search can take about 30 seconds while the server wakes up.)

<!-- Demo GIF goes here: ![NextRead demo](docs/demo.gif) -->

## Why I built it

I've been a huge reader for most of my life. That's hundreds of books, and in my peak years I could finish a book a day (yes!). Lately I've been in a reading drought. I use Goodreads and other people's picks, but what I actually want is to describe the *kind* of book I'm looking for, something very specific, and get suggestions that fit the description, not just "books similar to other books."

I was also tired of seeing the same popular books and the same few genres over and over. Google searches and Goodreads kept suggesting books I'd already heard of, or ones I'd heard of and no longer wanted to read. I wanted my own engine for finding books I hadn't come across yet.

I also wanted to understand how a system like this actually works from the inside. I'm taking a neural networks class and have been exploring retrieval-based systems, so this was a way to learn what embeddings really mean by applying them to something that matters to me: books.

**Example:** I searched *"female spy"* and NextRead gave me *The Alice Network* by Kate Quinn, a World War II historical novel I hadn't heard of. Its card gave it 5 stars and tagged it Historical Fiction and World War II. It's now the next book on my list.

## What it does

- Type a free-text description of what you want to read: a mood, details about the protagonist or setting, whatever you have
- NextRead searches 14,461 GoodReads books by the *meaning* of their descriptions, and the best matches drop onto a shelf
- Filter by fiction or nonfiction, and by YA or adult
- Click a book to open its card: cover, description, stars, and a "why this book" breakdown showing which parts of your description it matches
- Save books to a Want to read list that stays in your browser

## How it works

1. **Offline:** every book description is turned into a 768-number vector (an embedding) with the `all-mpnet-base-v2` sentence-transformer. Books with similar meanings end up close together. These are computed once and saved.
2. **At search time:** your description is embedded with the same model, and every book is scored by cosine similarity to it. Filters remove books before ranking, and the top matches are returned.
3. **"Why this book":** your query is split into parts ("a heist" / "with a crew of misfits" / "set in a dark fantasy city"). Each part is checked against the sentences of the book's description and its genre tags. Matched parts show as green chips, unmatched as red, and the stars show how many parts the book covers.

```
React front end (Vercel)  ──►  FastAPI + MPNet (Modal, serverless)  ──►  precomputed embeddings + book data
```

## How I made decisions

**I tested ideas before building on them.** Every approach went into a notebook and got scored against a test set of 14 queries with books I'd expect to see, before any of it reached the API.

**My aspects idea.** I thought ranking would improve if I split a query into its parts and scored books on each part. I built it and tested it, and it didn't beat ranking on the whole query, so I left it out of ranking. The idea turned out to be useful somewhere else: the aspects now power the "why this book" cards.

**No LLM for the explanations.** Every reason on a card comes from the book's own description and genre tags, so it can't invent anything. It also means no API key and no cost per search.

**Benchmarking models.** I compared three embedding models on the same test set and switched to the one that scored best:

| Model | hit@10 | recall@10 |
|---|---|---|
| all-mpnet-base-v2 (used) | 0.64 | 0.51 |
| bge-small-en-v1.5 | 0.57 | 0.44 |
| all-MiniLM-L6-v2 | 0.50 | 0.40 |

**Cleaning the data.** The GoodReads dataset started at 16,225 books. I dropped missing and very short descriptions, seller listings posing as descriptions, and non-English books, then removed duplicate editions by keeping the one with the longest description. That left 14,461 books.

## Tech stack

- **Data and ML:** Python, pandas, NumPy, sentence-transformers (`all-mpnet-base-v2`), langdetect, Jupyter
- **Backend:** FastAPI, deployed on Modal (serverless, scales to zero)
- **Front end:** React, TypeScript, Vite, Framer Motion, deployed on Vercel
- **Dataset:** [Books_Dataset_GoodReads (May 2024)](https://www.kaggle.com/datasets/dk123891/books-dataset-goodreadsmay-2024) by dk123891 on Kaggle (MIT license)

## Project layout

```
notebooks/
  01_explore.ipynb            cleaning: 16,225 → 14,461 books
  02_embed.ipynb              first embeddings + alignment check
  03_experiments.ipynb        test set, hit@10, multi-aspect ranking experiment
  04_explanations.ipynb       "why this book" cards
  05_model_comparison.ipynb   MiniLM vs BGE vs MPNet
src/
  nextread.py                 search, filters, explanations
  api.py                      FastAPI app (/search, /health)
  test_set.py                 the 14 evaluation queries
frontend/                     React app
modal_app.py                  deploys the API to Modal
```

## How to run it

The `data/` folder isn't in the repo (it's large). Download the dataset from Kaggle into `data/`, then run notebook `01` (cleaning) and `05` (MPNet embeddings) to create `books_clean.csv`, `book_ids.npy`, and `embeddings_mpnet_v2.npy`.

**Backend** (from the repo root):
```
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn api:app --reload --app-dir src
```

**Front end** (in a second terminal):
```
cd frontend
npm install
npm run dev
```
Then open http://localhost:5173.

## What I learned

Data cleaning has so much to do with how a model predicts, especially for semantic search. The model can only match the meaning that's in the text, so duplicate editions and seller listings ("used book in good condition...") kept getting in the way of real matches until I cleaned them out.

## What's next

- **"Show me the next 10"** for when none of the top results are right
- **Recommendations based on my reading history**, so NextRead learns from what I've already read and saved
- **A bigger catalog**, with more books than the 14,461 in this dataset
- **Spines made from each book's cover**, so every book in the pile looks like itself and not a color from my palette
