import { createSlice } from '@reduxjs/toolkit'
import { getComputerMove, getEmptyIndexes, getWinner } from './ai'

const initialState = {
  screen: 'menu',
  mode: 'ai',
  difficulty: 'easy',
  player1Name: 'Oyuncu 1',
  player2Name: 'Oyuncu 2',
  board: Array(9).fill(null),
  turn: 'X',
  winner: null,
  draw: false,
  message: 'Hamle sırası sende',
  score: { user: 0, pc: 0, draw: 0 },
}

const applyRoundResult = (state) => {
  const winner = getWinner(state.board)
  const empty = getEmptyIndexes(state.board).length

  if (winner) {
    state.winner = winner
    if (winner === 'X') {
      state.score.user += 1
      state.message = `${state.player1Name} kazandı!`
    } else {
      state.score.pc += 1
      state.message = `${state.player2Name} kazandı!`
    }
    return true
  }

  if (!empty) {
    state.draw = true
    state.score.draw += 1
    state.message = 'Berabere bitti.'
    return true
  }

  return false
}

const gameSlice = createSlice({
  name: 'game',
  initialState,
  reducers: {
    startGame(state, action) {
      const { mode, difficulty, player1Name, player2Name } = action.payload
      state.screen = 'game'
      state.mode = mode
      state.difficulty = difficulty ?? state.difficulty
      state.player1Name = player1Name?.trim() || 'Oyuncu 1'
      state.player2Name = player2Name?.trim() || (mode === 'ai' ? 'Bilgisayar' : 'Oyuncu 2')
      state.board = Array(9).fill(null)
      state.turn = 'X'
      state.winner = null
      state.draw = false
      state.message = `${state.player1Name} sırası`
    },
    playUserMove(state, action) {
      const index = action.payload
      if (state.screen !== 'game' || state.turn !== 'X' || state.board[index] || state.winner || state.draw) return
      state.board[index] = 'X'
      if (applyRoundResult(state)) return
      if (state.mode === 'ai') {
        state.turn = 'O'
        state.message = 'Bilgisayar düşünüyor...'
      } else {
        state.turn = 'O'
        state.message = `${state.player2Name} sırası`
      }
    },
    playSecondPlayerMove(state, action) {
      const index = action.payload
      if (
        state.screen !== 'game' ||
        state.mode !== 'pvp' ||
        state.turn !== 'O' ||
        state.board[index] ||
        state.winner ||
        state.draw
      ) {
        return
      }
      state.board[index] = 'O'
      if (applyRoundResult(state)) return
      state.turn = 'X'
      state.message = `${state.player1Name} sırası`
    },
    playComputerMove(state) {
      if (state.screen !== 'game' || state.mode !== 'ai' || state.turn !== 'O' || state.winner || state.draw) return
      const move = getComputerMove(state.board, state.difficulty)
      if (move === undefined || move === null) return
      state.board[move] = 'O'
      if (applyRoundResult(state)) return
      state.turn = 'X'
      state.message = `${state.player1Name} sırası`
    },
    forceComputerMove(state) {
      if (state.screen !== 'game' || state.mode !== 'ai' || state.turn !== 'X' || state.winner || state.draw) return
      const move = getComputerMove(state.board, state.difficulty)
      if (move === undefined || move === null) return
      state.board[move] = 'O'
      if (applyRoundResult(state)) return
      state.turn = 'X'
      state.message = `Süre doldu, ${state.player2Name} hamle yaptı.`
    },
    restartRound(state) {
      state.board = Array(9).fill(null)
      state.turn = 'X'
      state.winner = null
      state.draw = false
      state.message = `${state.player1Name} sırası`
    },
    setDifficulty(state, action) {
      state.difficulty = action.payload
      state.message = 'Zorluk güncellendi.'
    },
    goMenu(state) {
      state.screen = 'menu'
      state.board = Array(9).fill(null)
      state.turn = 'X'
      state.winner = null
      state.draw = false
      state.message = 'Mod seç ve oyuna başla'
    },
  },
})

export const {
  startGame,
  playUserMove,
  playSecondPlayerMove,
  playComputerMove,
  forceComputerMove,
  restartRound,
  setDifficulty,
  goMenu,
} = gameSlice.actions
export default gameSlice.reducer
