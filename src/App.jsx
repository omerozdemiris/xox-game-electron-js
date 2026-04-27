import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useDispatch, useSelector } from 'react-redux'
import {
  forceComputerMove,
  goMenu,
  playComputerMove,
  playSecondPlayerMove,
  playUserMove,
  restartRound,
  setDifficulty,
  startGame,
} from './gameSlice'

const difficulties = [
  { key: 'easy', label: 'Kolay', desc: 'Bilgisayar rastgele oynar.' },
  { key: 'medium', label: 'Orta', desc: 'Kolay ve zor arası dengeli seviye.' },
  { key: 'hard', label: 'Zor', desc: 'Orta AI + hamle için 15 saniye sınırı.' },
]

const App = () => {
  const dispatch = useDispatch()
  const { screen, mode, difficulty, player1Name, player2Name, board, turn, winner, draw, message, score } = useSelector(
    (state) => state.game,
  )

  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('theme')
    if (saved === 'dark' || saved === 'light') return saved
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  })
  const [timeLeft, setTimeLeft] = useState(15)
  const [showWinModal, setShowWinModal] = useState(false)
  const [selectedMode, setSelectedMode] = useState('ai')
  const [selectedDifficulty, setSelectedDifficulty] = useState('easy')
  const [p1Input, setP1Input] = useState('Oyuncu 1')
  const [p2Input, setP2Input] = useState('Oyuncu 2')

  const isRoundOver = winner || draw
  const isHardCountdown = mode === 'ai' && difficulty === 'hard' && screen === 'game' && turn === 'X' && !isRoundOver

  useEffect(() => {
    const isDark = theme === 'dark'
    document.documentElement.classList.toggle('dark', isDark)
    document.body.classList.toggle('dark', isDark)
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light'
    localStorage.setItem('theme', theme)
  }, [theme])

  useEffect(() => {
    if (mode !== 'ai' || screen !== 'game' || turn !== 'O' || isRoundOver) return
    const timer = setTimeout(() => dispatch(playComputerMove()), 500)
    return () => clearTimeout(timer)
  }, [dispatch, mode, screen, turn, isRoundOver, board])

  useEffect(() => {
    setTimeLeft(15)
  }, [turn, difficulty, screen, winner, draw])

  useEffect(() => {
    if (!isHardCountdown) return
    if (timeLeft <= 0) {
      dispatch(forceComputerMove())
      return
    }

    const interval = setInterval(() => setTimeLeft((prev) => prev - 1), 1000)
    return () => clearInterval(interval)
  }, [dispatch, isHardCountdown, timeLeft])

  useEffect(() => {
    if (winner) {
      setShowWinModal(true)
      return
    }
    setShowWinModal(false)
  }, [winner])

  const statusIcon = useMemo(() => {
    if (winner === 'X') return 'ri-trophy-line'
    if (winner === 'O') return mode === 'ai' ? 'ri-robot-2-line' : 'ri-user-star-line'
    if (draw) return 'ri-scales-3-line'
    if (turn === 'X') return 'ri-user-3-line'
    return mode === 'ai' ? 'ri-cpu-line' : 'ri-user-5-line'
  }, [winner, draw, turn, mode])

  const turnOwnerName = turn === 'X' ? player1Name : player2Name
  const winnerName = winner === 'X' ? player1Name : winner === 'O' ? player2Name : ''
  const canOfferMedium = mode === 'ai' && winner === 'X'

  const confettiPieces = useMemo(
    () =>
      Array.from({ length: 28 }, (_, idx) => ({
        id: idx,
        left: `${(idx * 17) % 100}%`,
        delay: (idx % 7) * 0.07,
        duration: 1.2 + (idx % 5) * 0.2,
        rotate: (idx % 2 ? 1 : -1) * (140 + idx * 3),
      })),
    [],
  )

  const handleAcceptMedium = () => {
    dispatch(setDifficulty('medium'))
    dispatch(restartRound())
    setShowWinModal(false)
  }

  const handleStartFromMenu = () => {
    dispatch(
      startGame({
        mode: selectedMode,
        difficulty: selectedMode === 'ai' ? selectedDifficulty : 'easy',
        player1Name: p1Input,
        player2Name: selectedMode === 'ai' ? 'Bilgisayar' : p2Input,
      }),
    )
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8 font-ubuntu text-slate-800 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <div className="mx-auto flex min-h-[88vh] w-full max-w-3xl items-center justify-center">
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full rounded-3xl border border-slate-300/80 bg-white/80 p-6 shadow-soft backdrop-blur md:p-8 dark:border-slate-700 dark:bg-slate-900/70"
        >
          <header className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <i className="ri-gamepad-line text-2xl text-indigo-500" />
              <div>
                <h1 className="text-2xl font-bold md:text-3xl">XOX Tic Tac Toe</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {mode === 'pvp' ? 'İki Kişilik Oyun' : 'Kullanıcı vs Bilgisayar'}
                </p>
              </div>
            </div>
            <button
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              className="group rounded-xl border border-slate-300 px-3 py-2 transition hover:-translate-y-0.5 hover:border-indigo-400 hover:text-indigo-500 dark:border-slate-700"
            >
              <i className={`${theme === 'dark' ? 'ri-sun-line' : 'ri-moon-clear-line'} text-lg`} />
            </button>
          </header>

          {screen === 'menu' ? (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold">Oyun Modu Seç</h2>
              <div className="grid gap-3 md:grid-cols-2">
                <button
                  onClick={() => setSelectedMode('ai')}
                  className={`rounded-2xl border p-4 text-left transition ${
                    selectedMode === 'ai'
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-slate-800'
                      : 'border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800'
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <strong>Bilgisayara Karşı Oyna</strong>
                    <i className="ri-cpu-line text-indigo-500" />
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">AI modunda zorluk seçebilirsin.</p>
                </button>
                <button
                  onClick={() => setSelectedMode('pvp')}
                  className={`rounded-2xl border p-4 text-left transition ${
                    selectedMode === 'pvp'
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-slate-800'
                      : 'border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800'
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <strong>İki Kişilik Oyna</strong>
                    <i className="ri-team-line text-indigo-500" />
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">Aynı cihazda sırayla oynayın.</p>
                </button>
              </div>

              {selectedMode === 'ai' ? (
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-300">Zorluk Seviyesi</h3>
                  <div className="grid gap-3 md:grid-cols-3">
                    {difficulties.map((item) => (
                      <motion.button
                        key={item.key}
                        whileHover={{ y: -4 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setSelectedDifficulty(item.key)}
                        className={`rounded-2xl border p-4 text-left transition ${
                          selectedDifficulty === item.key
                            ? 'border-indigo-500 bg-indigo-50 dark:bg-slate-800'
                            : 'border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800'
                        }`}
                      >
                        <div className="mb-2 flex items-center justify-between">
                          <strong>{item.label}</strong>
                          <i className="ri-flashlight-line text-indigo-500" />
                        </div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{item.desc}</p>
                      </motion.button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="grid gap-3 md:grid-cols-2">
                  <label className="space-y-1">
                    <span className="text-sm text-slate-600 dark:text-slate-300">1. oyuncu adı (X)</span>
                    <input
                      value={p1Input}
                      onChange={(e) => setP1Input(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 outline-none transition focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-sm text-slate-600 dark:text-slate-300">2. oyuncu adı (O)</span>
                    <input
                      value={p2Input}
                      onChange={(e) => setP2Input(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 outline-none transition focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </label>
                </div>
              )}

              <button
                onClick={handleStartFromMenu}
                className="rounded-xl bg-indigo-600 px-4 py-2 text-white transition hover:-translate-y-0.5 hover:bg-indigo-500"
              >
                <i className="ri-play-circle-line mr-1" />
                Oyunu Başlat
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-300 bg-slate-100 px-4 py-3 dark:border-slate-700 dark:bg-slate-800">
                <p className="flex items-center gap-2 text-sm md:text-base">
                  <i className={`${statusIcon} text-indigo-500`} />
                  {isRoundOver ? message : `${turnOwnerName} sırası`}
                </p>
                {mode === 'ai' && difficulty === 'hard' && !isRoundOver && (
                  <span
                    className={`rounded-lg px-3 py-1 text-sm font-semibold ${
                      turn === 'X' ? 'bg-rose-500 text-white' : 'bg-slate-300 text-slate-700 dark:bg-slate-700 dark:text-slate-200'
                    }`}
                  >
                    <i className="ri-timer-line mr-1" />
                    {turn === 'X' ? `${timeLeft}s` : '-'}
                  </span>
                )}
              </div>

              <div className="mx-auto grid w-full max-w-[320px] grid-cols-3 gap-3 md:max-w-[360px]">
                {board.map((cell, index) => (
                  <motion.button
                    key={index}
                    whileHover={{ scale: cell ? 1 : 1.04 }}
                    whileTap={{ scale: cell ? 1 : 0.96 }}
                    onClick={() => dispatch(turn === 'X' ? playUserMove(index) : playSecondPlayerMove(index))}
                    disabled={Boolean(cell) || isRoundOver || (mode === 'ai' && turn !== 'X')}
                    className="aspect-square rounded-2xl border border-slate-300 bg-white text-4xl font-bold transition hover:border-indigo-400 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-70 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
                  >
                    {cell === 'X' && <span className="text-indigo-500">X</span>}
                    {cell === 'O' && <span className="text-rose-500">O</span>}
                  </motion.button>
                ))}
              </div>

              <div className="grid gap-2 rounded-2xl border border-slate-300 bg-slate-100 p-4 text-sm dark:border-slate-700 dark:bg-slate-800 md:grid-cols-3">
                <p>
                  <i className="ri-user-3-line mr-1 text-indigo-500" />
                  {player1Name}: <strong>{score.user}</strong>
                </p>
                <p>
                  <i className={`${mode === 'ai' ? 'ri-cpu-line' : 'ri-user-5-line'} mr-1 text-rose-500`} />
                  {player2Name}: <strong>{score.pc}</strong>
                </p>
                <p>
                  <i className="ri-scales-3-line mr-1 text-emerald-500" />
                  Berabere: <strong>{score.draw}</strong>
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => dispatch(restartRound())}
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-white transition hover:-translate-y-0.5 hover:bg-indigo-500"
                >
                  <i className="ri-refresh-line mr-1" />
                  Yeni Tur
                </button>
                <button
                  onClick={() => dispatch(goMenu())}
                  className="rounded-xl border border-slate-300 px-4 py-2 transition hover:-translate-y-0.5 hover:border-indigo-500 dark:border-slate-700"
                >
                  <i className="ri-home-4-line mr-1" />
                  Menüye Dön
                </button>
              </div>
            </div>
          )}
        </motion.section>
      </div>

      <AnimatePresence>
        {showWinModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0, y: 24 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-300 bg-white p-6 shadow-soft dark:border-slate-700 dark:bg-slate-900"
            >
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                {confettiPieces.map((piece) => (
                  <motion.span
                    key={piece.id}
                    initial={{ y: -40, opacity: 0, x: 0, rotate: 0 }}
                    animate={{
                      y: 360,
                      opacity: [0, 1, 1, 0],
                      x: [0, (piece.id % 2 ? 1 : -1) * 30, 0],
                      rotate: piece.rotate,
                    }}
                    transition={{
                      duration: piece.duration,
                      delay: piece.delay,
                      repeat: Infinity,
                      repeatDelay: 0.15,
                      ease: 'easeInOut',
                    }}
                    className="absolute top-0 h-2.5 w-2.5 rounded-sm bg-indigo-500 odd:bg-rose-500"
                    style={{ left: piece.left }}
                  />
                ))}
              </div>

              <div className="relative z-10">
                <div className="mb-4 inline-flex rounded-2xl bg-emerald-100 px-3 py-2 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                  <i className="ri-firework-line text-xl" />
                </div>
                <h3 className="text-xl font-bold">Tebrikler, {winnerName} kazandı!</h3>
                {canOfferMedium ? (
                  <>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Biraz daha zor oynayayım mı?</p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Orta seviyeye geçilecektir.</p>
                  </>
                ) : (
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Harika bir turdu, devam edelim!</p>
                )}

                <div className="mt-5 flex gap-2">
                  {canOfferMedium && (
                    <button
                      onClick={handleAcceptMedium}
                      className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500"
                    >
                      Evet
                    </button>
                  )}
                  <button
                    onClick={() => setShowWinModal(false)}
                    className="rounded-xl border border-slate-300 px-4 py-2 text-sm transition hover:border-indigo-500 dark:border-slate-700"
                  >
                    {canOfferMedium ? 'Hayır' : 'Kapat'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}

export default App
