const place = (list, item) => `#${list.findIndex((x) => x.id === item.id) + 1}`
export const playerRanks = (player, players) => {
  if (player.ranks) return player.ranks // visitors get ranks worked out in advance
  const all = [...players].sort((a, b) => b.rating - a.rating)
  return [['All leagues', place(all, player)], [`${player.league} rank`, place(all.filter((x) => x.league === player.league), player)],
    [`${player.league} · ${player.pos}`, place(all.filter((x) => x.league === player.league && x.pos === player.pos), player)], [`All leagues · ${player.pos}`, place(all.filter((x) => x.pos === player.pos), player)]]
}
export const teamRanks = (team, teams) => {
  const all = [...teams].sort((a, b) => b.power - a.power)
  return [['All leagues rank', place(all, team)], [`${team.league} rank`, place(all.filter((x) => x.league === team.league), team)]]
}
