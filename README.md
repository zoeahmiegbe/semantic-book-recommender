# NextRead

**Describe the book you're in the mood for (the vibe, the protagonist, the specifics) and NextRead finds books that match the meaning of your description, not just keywords.**

## Why I built it

I've been a huge reader for most of my life — hundreds of books, and in my peak years I could finish a book a day (yes!). Lately I've been in a reading drought. I use Goodreads and other people's picks, but what I actually want is to describe the *kind* of book I'm looking for — something very specific — and get suggestions that fit the description, not just "books similar to other books."

I also wanted to understand how a system like this actually works from the inside. I'm taking a neural networks class and have been exploring retrieval-based systems, so this was a way to learn what embeddings really mean by applying them to something that matters to me: books.

## What it does

- Type a free-text description of what you want to read — a mood, details about the protagonist or setting, whatever you have
- NextRead searches a catalog of 10,000 books by the *meaning* of their descriptions and surfaces the closest matches
- Each suggestion comes with a short explanation of why it was picked for your description

## How it works

*Coming soon — being built.*

## Tech stack

- Python (pandas, NumPy)
- sentence-transformers (all-MiniLM) for text embeddings
- Vector search (cosine similarity)
- FastAPI (backend API)
- React + TypeScript (front end)
- Dataset: Best Books (10k) Multi-Genre Data (Kaggle / Goodreads)

## API
- FastAPI version - 0.165.0
- Uvicorn -0.55.0

## How to run it

*Coming soon.*

## What I learned

*To be written as I build.*