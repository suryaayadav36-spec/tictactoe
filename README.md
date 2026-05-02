# Tic Tac Toe AI

A simple Tic Tac Toe project with two playable versions:

- A terminal Python game in `tictactoe.py`
- A static web game in `web/`

Both versions let a human play against a computer opponent powered by the Minimax algorithm.

## Features

- Human vs computer gameplay
- Minimax-based AI decision making
- Option to choose whether you play first
- Input validation in the terminal version
- Static web interface with symbol selection, difficulty options, and score tracking

## Run the Terminal Version

```bash
python3 tictactoe.py
```

Follow the prompts in the terminal. Enter a number from `1` to `9` to choose a square, or enter `q` to quit.

## Run the Web Version

Open this file directly in a browser:

```text
web/index.html
```

Or serve it locally:

```bash
cd web
python3 -m http.server 8000
```

Then open:

```text
http://localhost:8000
```

## Project Structure

```text
.
├── README.md
├── tictactoe.py
└── web
    ├── README.md
    ├── app.js
    ├── index.html
    └── style.css
```

## Tech Used

- Python 3
- HTML
- CSS
- JavaScript

## Notes

The AI uses Minimax to evaluate future board states and choose strong moves. The web version adds selectable difficulty, persistent stats through `localStorage`, and a more visual browser interface.
