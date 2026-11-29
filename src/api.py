from contextlib import asynccontextmanager
from typing import Literal
from fastapi import FastAPI, Query
from nextread import NextRead
from fastapi.middleware.cors import CORSMiddleware

@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.nr = NextRead()   # runs once at startup: loads model, CSV, embeddings + alignment check
    yield                       # the server handles requests while paused here
    # (anything after yield runs at shutdown; nothing to clean up for us)

app = FastAPI(title="NextRead", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],   # the React dev server (Vite's default port)
    allow_origin_regex=r"https://.*\.vercel\.app",  # the deployed front end on Vercel
    allow_methods=["GET"],
)

@app.get("/health")
def health():
    return {"status": "ok", "books": len(app.state.nr.df)}

@app.get("/search")
def search(q: str = Query(min_length=3), k: int = Query(10, ge=1, le=50),fiction: Literal["fiction", "nonfiction", "any"] = "fiction",
    audience: Literal["any", "ya", "adult"] = "any"):
    
    return {"query": q, "fiction": fiction, "audience": audience,
        "results": app.state.nr.search(q, k, fiction, audience)}

