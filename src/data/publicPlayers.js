import { derive } from './rating'
import { playerRanks } from './ranks'
// What a signed-out visitor may receive: the top 20, with ratings and scores removed.
export function publicPlayers(data) {
  const players = derive(data).players
  return [...players].sort((a, b) => b.rating - a.rating).slice(0, 20).map((p) => {
    const { rating, matchScore, teamImpact, competition, held, ...rest } = p
    return { ...rest, ranks: playerRanks(p, players) }
  })
}
