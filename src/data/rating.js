// Hampas Pinas rating formulas. These are the site's own index, not official statistics.
// Change the weights and benchmarks here.

// Every position is judged on the same eight skills. What differs is the weight of each skill
// and the elite mark, which is what earns 100 points for that position. "Per set" means per set played.
// Weights are percentages and add up to 100 for each position.
// The libero has 0 on attack, points, blocks and aces because the rules bar a libero from attacking
// above net height, blocking and (under FIVB rules) serving.
export const SKILLS = ['attack', 'points', 'blocks', 'aces', 'sets', 'digs', 'reception', 'errors']
export const POSITION_WEIGHTS = {
  //                  attack      points      blocks      aces       sets        digs        reception      errors
  Setter:           { attack: 10, points: 10, blocks: 10, aces: 10,   sets: 45,  digs: 8,                   errors: 7 },
  'Outside Hitter': { attack: 25, points: 23, blocks: 10, aces: 7,               digs: 10,   reception: 20, errors: 5 },
  Opposite:         { attack: 30, points: 32, blocks: 16, aces: 7,               digs: 8,    reception: 2,  errors: 5 },
  'Middle Blocker': { attack: 24, points: 20, blocks: 40, aces: 7,               digs: 4,                   errors: 5 },
  Libero:           {                                                sets: 2,    digs: 45,   reception: 45, errors: 8 },
}
export const ELITE = {
  Setter:           { attack: 35, points: 2.0, blocks: 0.5,  aces: 0.35, sets: 6.5, digs: 2.5                },
  'Outside Hitter': { attack: 42, points: 5.0, blocks: 0.45, aces: 0.35,            digs: 3,   reception: 50 },
  Opposite:         { attack: 44, points: 5.2, blocks: 0.6,  aces: 0.35,            digs: 1.8, reception: 40 },
  'Middle Blocker': { attack: 40, points: 3.5, blocks: 0.8,  aces: 0.3,             digs: 1.0                },
  Libero:           {                                                    sets: 0.4, digs: 5,   reception: 60 },
}
export const CEILINGS = [[85, 'Champion'], [78, 'Finalist'], [70, 'Semi Finalist'], [60, 'Quarterfinalist'], [0, 'Developing']]
export const CONTENDER_FROM = 80
const cap = (n) => Math.max(0, Math.min(100, Number(n) || 0))
const one = (n) => Number(n.toFixed(1))

export const AVAILABILITY = ['Active', 'Injured', 'National team duty', 'On leave']
export const DEFAULT_MATCHES = 14
// Statistics line: League | Conference | Matches | Sets | Points | Kills | Attack % | Blocks | Aces | Digs | Excellent sets | Reception % | Errors | Points per set
// Points and points per set are always calculated: points = attack kills + kill blocks + service aces.
export const statPoints = (c) => (Number(c[5]) || 0) + (Number(c[7]) || 0) + (Number(c[8]) || 0)
export const perSet = (c) => (Number(c[3]) ? (statPoints(c) / Number(c[3])).toFixed(2) : '0.00')
export const fillStats = (cells) => { const c = Array.from({ length: 14 }, (_, i) => cells[i] ?? ''); c[4] = String(statPoints(c)); c[13] = perSet(c); return c }
const records = (text = '') => String(text).split('\n').filter((l) => l.trim()).map((l) => fillStats(l.split('|').map((x) => x.trim())))
export const normaliseStats = (text) => records(text).map((c) => c.join(' | ')).join('\n')
const read = ([league, conference, matches, sets, points, kills, attack, blocks, aces, digs, excellent, reception, errors] = []) => ({ league, conference, matches: +matches || 0, sets: +sets || 0, points: +points || 0, kills: +kills || 0, attack: +attack || 0, blocks: +blocks || 0, aces: +aces || 0, digs: +digs || 0, excellent: +excellent || 0, reception: +reception || 0, errors: +errors || 0 })
const fullRun = (leagues, name) => Number(leagues.find((l) => l.name === name)?.matches) || DEFAULT_MATCHES

export const SKILL_NAMES = { attack: 'Attack success %', points: 'Points per set', blocks: 'Kill blocks per set', aces: 'Service aces per set', digs: 'Digs per set', sets: 'Excellent sets per set', reception: 'Reception %', errors: 'Ball security (errors per set)' }
export const benchmark = (skill, pos) => (skill === 'errors' ? '0 errors = 100' : (ELITE[pos] || ELITE['Outside Hitter'])[skill])

export function scorePlayer(player, teams, leagues) {
  const all = records(player.stats).map(read)
  // A player who missed most of a conference is judged on the last one they properly played.
  const s = all.find((r) => r.matches >= fullRun(leagues, r.league) / 2) || all.find((r) => r.matches > 0) || read()
  const away = player.availability && player.availability !== 'Active'
  const played = away ? s : all[0] || read()
  const per = (n) => (s.sets ? n / s.sets : 0)
  const values = { attack: s.attack, points: per(s.points), blocks: per(s.blocks), aces: per(s.aces), digs: per(s.digs), sets: per(s.excellent), reception: s.reception, errors: per(s.errors) }
  const skill = (k) => (k === 'errors' ? (s.sets ? cap(100 - values.errors * 40) : 0) : cap((values[k] / benchmark(k, player.pos)) * 100))
  const weights = POSITION_WEIGHTS[player.pos] || POSITION_WEIGHTS['Outside Hitter']
  const breakdown = SKILLS.filter((k) => weights[k]).map((k) => [k, weights[k]]).map(([k, weight]) => ({ key: k, name: SKILL_NAMES[k], weight, value: one(values[k]), target: benchmark(k, player.pos), score: one(skill(k)), points: (skill(k) * weight) / 100 }))
  const matchScore = one(breakdown.reduce((sum, x) => sum + x.points, 0))
  // Team impact: 70% the team's last finish (legacy points), 30% share of the league's matches played
  const team = teams.find((t) => t.name === player.team)
  // the player's matches are compared with her own team's matches this conference; the league number is the fallback
  const fullMatches = (played === all[0] && Number(team?.played)) || fullRun(leagues, played.league || player.league)
  const teamImpact = one(cap(team ? team.legacy : 50) * 0.7 + cap((played.matches / fullMatches) * 100) * 0.3)
  const league = leagues.find((l) => l.name === (s.league || player.league))
  const competition = one(cap(league ? league.strength : 70))
  return { matchScore, teamImpact, competition, rating: (matchScore * 0.5 + teamImpact * 0.3 + competition * 0.2).toFixed(2), breakdown, used: s, matchesPlayed: played.matches, fullMatches, held: all.length > 0 && s !== all[0] ? `${s.league} ${s.conference}` : '' }
}

export function scoreTeam(team, players, leagues) {
  const squad = players.filter((p) => p.team === team.name).sort((a, b) => b.rating - a.rating)
  const best = squad.slice(0, 12).map((p) => Number(p.rating))
  const roster = best.length ? one(best.reduce((a, b) => a + b, 0) / best.length) : 50
  const strength = cap(leagues.find((l) => l.name === team.league)?.strength ?? 70)
  const power = roster * 0.5 + cap(team.legacy) * 0.3 + strength * 0.2
  return { roster, strength, power: power.toFixed(2), ceiling: CEILINGS.find(([from]) => power >= from)[1], status: power >= CONTENDER_FROM ? 'Contender' : 'On the rise' }
}

export function derive(data) {
  const players = data.players.map((p) => { const { matchScore, teamImpact, competition, rating, held } = scorePlayer(p, data.teams, data.leagues); return { ...p, stats: normaliseStats(p.stats), matchScore, teamImpact, competition, rating, held } })
  // A player's photo is added once, under Players. Everywhere else finds it by name.
  const key = (name) => String(name || '').trim().toLowerCase()
  players.forEach((p) => { p.img ||= '/images/player1.svg' })
  const photos = new Map(players.map((p) => [key(p.name), p.img]))
  const withPhoto = (list, field) => list.map((x) => ({ ...x, img: photos.get(key(x[field])) || x.img || '/images/player1.svg' }))
  return { ...data, players, alas: withPhoto(data.alas, 'name'), lineup: withPhoto(data.lineup, 'player'), transfers: withPhoto(data.transfers, 'player'), watchlist: withPhoto(data.watchlist, 'name'),
    teams: data.teams.map((t) => ({ ...t, ...scoreTeam(t, players, data.leagues), logo: t.logo || '/images/team1.svg', img: t.img || '/images/team2.svg' })) }
}