#!/usr/bin/env python3
"""
Simple terminal Tic Tac Toe game with a Minimax AI.
- Playable in the terminal
- Human vs computer
- Minimax-based AI for smart moves
- Validates user input
- Displays board after every move
- Announces winner or draw

Run:
    python3 tictactoe.py

The human is `X` and the AI is `O` by default.
"""

from typing import List, Optional, Tuple
import math

# Board is a list of 9 strings: 'X', 'O', or ' ' (space) for empty
Board = List[str]

WIN_COMBINATIONS = [
    (0, 1, 2), (3, 4, 5), (6, 7, 8),  # rows
    (0, 3, 6), (1, 4, 7), (2, 5, 8),  # columns
    (0, 4, 8), (2, 4, 6)              # diagonals
]

HUMAN = 'X'
AI = 'O'
EMPTY = ' '

# These variables hold the actual markers for the human and AI players.
# They default to HUMAN/AI but are reassigned at runtime if the player
# chooses to go second so that X always starts first (standard convention).
human_player = HUMAN
ai_player = AI


def print_board(board: Board) -> None:
    """Print the current board to the terminal."""
    def cell(i):
        return board[i] if board[i] != EMPTY else str(i + 1)

    print()
    print(f" {cell(0)} | {cell(1)} | {cell(2)} ")
    print("---+---+---")
    print(f" {cell(3)} | {cell(4)} | {cell(5)} ")
    print("---+---+---")
    print(f" {cell(6)} | {cell(7)} | {cell(8)} ")
    print()


def available_moves(board: Board) -> List[int]:
    """Return a list of indices (0-8) that are empty."""
    return [i for i, v in enumerate(board) if v == EMPTY]


def check_winner(board: Board) -> Optional[str]:
    """Return 'X' or 'O' if there's a winner, or None otherwise."""
    for a, b, c in WIN_COMBINATIONS:
        if board[a] == board[b] == board[c] and board[a] != EMPTY:
            return board[a]
    return None


def is_board_full(board: Board) -> bool:
    return all(cell != EMPTY for cell in board)


def minimax(board: Board, depth: int, is_maximizing: bool) -> int:
    """
    Minimax algorithm with basic scoring.
    - AI (O) wants to maximize score
    - Human (X) wants to minimize score
    Scores: AI win = +10 - depth, Human win = -10 + depth, Draw = 0
    Depth is used to prefer faster wins and slower losses.
    """
    winner = check_winner(board)
    # Use the runtime-assigned player markers so minimax respects the
    # player's chosen marker (X or O) and who is maximizing.
    if winner == ai_player:
        return 10 - depth
    elif winner == human_player:
        return -10 + depth
    elif is_board_full(board):
        return 0

    if is_maximizing:
        best_score = -math.inf
        for move in available_moves(board):
            board[move] = ai_player
            score = minimax(board, depth + 1, False)
            board[move] = EMPTY
            if score > best_score:
                best_score = score
        return best_score
    else:
        best_score = math.inf
        for move in available_moves(board):
            board[move] = human_player
            score = minimax(board, depth + 1, True)
            board[move] = EMPTY
            if score < best_score:
                best_score = score
        return best_score


def find_best_move(board: Board) -> int:
    """Return the best move index (0-8) for the AI using minimax."""
    best_score = -math.inf
    best_move = -1
    for move in available_moves(board):
        board[move] = ai_player
        score = minimax(board, 0, False)
        board[move] = EMPTY
        if score > best_score:
            best_score = score
            best_move = move
    return best_move


def get_human_move(board: Board) -> int:
    """Prompt the user for a move, validate input, and return 0-based index."""
    while True:
        try:
            choice = input("Enter your move (1-9): ").strip()
            if choice.lower() in ('q', 'quit', 'exit'):
                print("Quitting game. Goodbye!")
                raise SystemExit
            pos = int(choice)
            if pos < 1 or pos > 9:
                print("Please enter a number from 1 to 9.")
                continue
            idx = pos - 1
            if board[idx] != EMPTY:
                print("That square is already taken. Choose another.")
                continue
            return idx
        except ValueError:
            print("Invalid input. Enter a number from 1 to 9, or 'q' to quit.")


def announce_result(board: Board) -> None:
    """Check and print the final result of the game."""
    winner = check_winner(board)
    print_board(board)
    # Use runtime player markers when announcing result.
    if winner == human_player:
        print("Congratulations! You win!")
    elif winner == ai_player:
        print("Computer wins. Better luck next time!")
    else:
        print("It's a draw!")


def main():
    # Initialize empty board
    board: Board = [EMPTY] * 9

    # Ask the player whether they want to go first. To keep the
    # conventional rule that X always starts first, if the player
    # chooses to go second we assign them 'O' and the computer 'X'.
    global human_player, ai_player
    while True:
        choice = input("Do you want to go first? (y/n): ").strip().lower()
        if choice in ('y', 'yes'):
            human_player = HUMAN
            ai_player = AI
            current_player = HUMAN
            break
        elif choice in ('n', 'no'):
            # Player goes second: player becomes 'O', AI becomes 'X'
            human_player = AI
            ai_player = HUMAN
            current_player = HUMAN  # X always starts first (which is ai_player here)
            break
        else:
            print("Please enter 'y' or 'n'.")

    print(f"Tic Tac Toe: You are {human_player}, computer is {ai_player}. Enter 1-9 to play. 'q' to quit.")
    print_board(board)

    while True:
        if current_player == human_player:
            move = get_human_move(board)
            board[move] = human_player
        else:
            print("Computer is thinking...")
            move = find_best_move(board)
            # If minimax fails for any reason, pick first empty
            if move == -1:
                moves = available_moves(board)
                move = moves[0] if moves else -1
            board[move] = ai_player
            print(f"Computer plays: {move + 1}")

        print_board(board)

        winner = check_winner(board)
        if winner or is_board_full(board):
            announce_result(board)
            break

        # Switch player using the runtime-assigned markers so turns
        # alternate correctly regardless of who started.
        current_player = ai_player if current_player == human_player else human_player


if __name__ == '__main__':
    try:
        main()
    except (KeyboardInterrupt, SystemExit):
        print('\nGame interrupted. Goodbye!')
