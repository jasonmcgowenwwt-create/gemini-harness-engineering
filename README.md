# Gemini Evaluation Harness

A framework for evaluating prompts and outputs of Google Gemini models using the official `google-genai` SDK.

## Project Structure
- `datasets/`: JSONL datasets containing inputs and expected outputs.
- `src/clients/`: API client wrappers (handling async generation, retries, and concurrency limits).
- `src/evaluators/`: Evaluation logic (e.g., exact match, semantic similarity, LLM-as-a-judge).
- `src/runners/`: Main evaluation pipeline orchestrating data loading, generation, and scoring.
- `results/`: Output files from runs.

## Setup
1. Install dependencies: `npm install`
2. Set up environment variables: `cp .env.example .env` and add your `GEMINI_API_KEY`.

## Usage
Run the sample evaluation suite:
```bash
node index.js --dataset datasets/sample.jsonl --model gemini-2.5-flash --output results/sample_eval.json
```
