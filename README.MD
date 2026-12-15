# Sandeep Sagar

Final-year B.E. Computer Science and Engineering student at HKBK College of Engineering, Bengaluru, graduating in 2027. I build machine learning systems in Python, and the web applications that make them usable.

**Portfolio:** [portfolio-3d-pyzb.onrender.com](https://portfolio-3d-pyzb.onrender.com/) · **LinkedIn:** [in/sandeep-sagar-04346230a](https://www.linkedin.com/in/sandeep-sagar-04346230a)

## What I work on

Retrieval, tokenisation, calibration and forecasting in Python, plus the parts that make a model an actual product: an API, a database, a job that runs on its own, tests that gate a deploy, and a page someone can open on a phone. Most of what is below has a live demo.

## Skills

What I have actually used, and where it shows up in the repositories:

**Languages** — Python (most of the repositories, most recently wordfix, rankwise and ascent), JavaScript (portfolio-3d, paisa, inkwell, the relaybox UI), SQL (SQLite in ascent, relaybox and shortly; PostgreSQL in placement-tracker), HTML and CSS (the browser projects).

**Machine learning and NLP** — retrieval and ranking written from scratch (rankwise: TF-IDF, BM25, LSA, reciprocal rank fusion), tokenisation (subword: byte-level BPE), language modelling (wordfix: unigram and bigram probabilities with smoothing), calibration and evaluation (calibra: reliability diagrams, ECE, temperature, Platt and isotonic), forecasting with a rolling-origin backtest (demandcast), drift and anomaly detection (driftwatch, anomalylens), near-duplicate detection (dedupelens), active learning (labelbudget), scikit-learn (ticketsort, fake-job-detector), pandas (fake-job-detector), NumPy throughout.

**Backend and data** — FastAPI (rankwise, ascent, relaybox and the analysis apps), SQLite with hand-written schemas and migrations (ascent, relaybox), pydantic request models (ascent, relaybox), HMAC signatures, hashed API keys, per-key rate limiting and ETag caching (relaybox), retry queues and background workers (relaybox), scheduled pipelines on GitHub Actions (internship-radar, degree-days), Docker and docker compose (relaybox, ascent), Turso/libSQL (ascent), Express (folio, devtoolbox, placement-tracker).

**Front end** — React with Vite (inkwell, briefly, game-2048), plain JavaScript against browser APIs (paisa with IndexedDB, wordfix with ES modules), three.js (portfolio-3d).

**Tooling and testing** — pytest (ascent: 170 tests; wordfix; anomalylens), vitest (inkwell, briefly, game-2048), Node's test runner (paisa), git, GitHub Actions and GitHub Pages, Render and Vercel deployments.

## Selected projects

| Project | What it does | Stack |
| --- | --- | --- |
| **[Wordfix](https://github.com/sandeep-136/wordfix)** · [live](https://sandeep-136.github.io/wordfix/) | Spelling corrector and next-word predictor trained on eight public-domain books. Ranked edit-distance candidates with context probabilities, all running in the browser. 85.9% top-1 on 10,314 held-out corruptions. | Python, JavaScript |
| **[Rankwise](https://github.com/sandeep-136/rankwise)** · [live](https://portfolio-3d-pyzb.onrender.com/rankwise/) | Four retrieval methods written from scratch (TF-IDF, BM25, LSA, reciprocal rank fusion), scored with nDCG@10, MRR@10 and recall@10 on a 200-passage corpus. | Python, FastAPI |
| **[Ascent](https://github.com/sandeep-136/ascent)** · [demo](https://ascent-0fud.onrender.com/) | A career agent that plans the day from deadlines, rounds and follow-ups, with the reason behind every item. Prep sheets per application, an append-only activity log, 170 tests. | Python, FastAPI, SQLite |
| **[Relaybox](https://github.com/sandeep-136/relaybox)** | Webhook inbox with a persisted retry queue: HMAC-signed ingest, hashed API keys, per-key rate limits, ETag caching, schema migrations, docker compose. | Python, FastAPI, SQLite |
| **[Internship Radar](https://github.com/sandeep-136/internship-radar)** · [live](https://sandeep-136.github.io/internship-radar/) | A GitHub Actions pipeline that fetches AI/ML internship postings daily, scores them against a profile, commits the results and publishes a static page. | Python, GitHub Actions |
| **[Degree Days](https://github.com/sandeep-136/degree-days)** · [live](https://sandeep-136.github.io/degree-days/) | Thirty days of temperature and rainfall in twenty Indian cities, each compared with its own 2015-2024 normal, refreshed by a scheduled job. | Python, GitHub Actions |
| **[Subword](https://github.com/sandeep-136/subword)** | Byte-level BPE tokenizer written from scratch: train, tokenize, and inspect merges and vocabulary. | Python |
| **[Calibra](https://github.com/sandeep-136/calibra)** | Reliability diagrams, expected calibration error and three calibration methods compared on the same data. | Python |
| **[Paisa](https://github.com/sandeep-136/paisa)** · [live](https://sandeep-136.github.io/paisa/) | Local-first money tracker: import a bank CSV, categorise, and see a month of spending, budgets and biggest spends. Nothing leaves the device. | JavaScript, IndexedDB |
| **[Portfolio](https://github.com/sandeep-136/portfolio-3d)** · [live](https://portfolio-3d-pyzb.onrender.com/) | The site that lists all of this, with a three.js scene and a search over its own content. | JavaScript, three.js |

## How I work

- Numbers in a README come from a run I can repeat, and the command to repeat it is in the repo.
- Every project has tests; the deploy is only good when they pass.
- Each README has a limits section saying what the project does not do. A benchmark is not a product.
- Public data only, with the source and the date it was fetched.

## Elsewhere

- Portfolio: [portfolio-3d-pyzb.onrender.com](https://portfolio-3d-pyzb.onrender.com/)
- LinkedIn: [linkedin.com/in/sandeep-sagar-04346230a](https://www.linkedin.com/in/sandeep-sagar-04346230a)
