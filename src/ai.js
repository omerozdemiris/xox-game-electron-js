const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]

export const getWinner = (board) => {
  for (const [a, b, c] of WIN_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a]
    }
  }
  return null
}

export const getEmptyIndexes = (board) =>
  board.reduce((acc, value, index) => {
    if (!value) acc.push(index)
    return acc
  }, [])

const getRandomMove = (board) => {
  const options = getEmptyIndexes(board)
  return options[Math.floor(Math.random() * options.length)]
}

const findWinningMove = (board, symbol) => {
  const empties = getEmptyIndexes(board)
  for (const index of empties) {
    const next = [...board]
    next[index] = symbol
    if (getWinner(next) === symbol) return index
  }
  return null
}

const minimax = (board, depth, isMaximizing) => {
  const winner = getWinner(board)
  if (winner === 'O') return 10 - depth
  if (winner === 'X') return depth - 10
  const empties = getEmptyIndexes(board)
  if (!empties.length) return 0

  if (isMaximizing) {
    let best = -Infinity
    for (const index of empties) {
      const next = [...board]
      next[index] = 'O'
      best = Math.max(best, minimax(next, depth + 1, false))
    }
    return best
  }

  let best = Infinity
  for (const index of empties) {
    const next = [...board]
    next[index] = 'X'
    best = Math.min(best, minimax(next, depth + 1, true))
  }
  return best
}

const getBestMove = (board) => {
  const empties = getEmptyIndexes(board)
  let bestScore = -Infinity
  let bestMove = empties[0]

  for (const index of empties) {
    const next = [...board]
    next[index] = 'O'
    const score = minimax(next, 0, false)
    if (score > bestScore) {
      bestScore = score
      bestMove = index
    }
  }
  return bestMove
}

export const getComputerMove = (board, difficulty) => {
  if (difficulty === 'easy') return getRandomMove(board)

  // "Orta" is intentionally between random and perfect.
  if (difficulty === 'medium' || difficulty === 'hard') {
    const roll = Math.random()
    if (roll < 0.45) {
      const win = findWinningMove(board, 'O')
      if (win !== null) return win
      const block = findWinningMove(board, 'X')
      if (block !== null) return block
    }
    if (roll < 0.75) return getRandomMove(board)
    return getBestMove(board)
  }

  return getBestMove(board)
}
