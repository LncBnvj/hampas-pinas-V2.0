// All figures here are SAMPLE data. Replace them with verified information.
export const LEAGUES = ['PVL', 'UAAP', 'NCAA', 'Spikers’ Turf', 'Shakey’s Super League']
export const SEASONS = ['2026', '2025', '2024']
export const CONFERENCES = ['PVL Philippine Grand Championship', 'PVL Reinforced', 'PVL Invitational', 'UAAP', 'NCAA', 'Spikers’ Turf', 'Shakey’s Super League']
export const STAT_KEYS = ['Matches', 'Sets', 'Points', 'Attack kills', 'Attack success %', 'Kill blocks', 'Service aces', 'Digs', 'Excellent sets', 'Reception %', 'Errors', 'Points per set']
const statLine = (league, conference, n, i, pos) => {
  const q = 1.02 - i * 0.0018 - (5 - n) * 0.01
  const sets = 40, matches = 14 - (i % 4)
  const f = (x) => Math.round(x * q)
  const hit = pos !== 'Setter' && pos !== 'Libero'
  const points = f(sets * (hit ? 4.7 : 1.4))
  return [league, conference, matches, sets, points, hit ? f(points * 0.8) : 0, f(hit ? 43 : 20), f(sets * (pos === 'Middle Blocker' ? 0.68 : pos === 'Libero' ? 0 : 0.5)), f(sets * 0.3), f(sets * (pos === 'Libero' ? 4.8 : 2.2)), f(sets * (pos === 'Setter' ? 7.6 : 0.3)), f(pos === 'Libero' || pos === 'Outside Hitter' ? 52 : 20), 14 + (i % 7), (points / sets).toFixed(2)].join(' | ')
}
export const POSITIONS = ['Setter', 'Outside Hitter', 'Opposite', 'Middle Blocker', 'Libero']
const pic = (k, i) => `/images/${k}${(i % 3) + 1}.svg`
const ids = (list) => list.map((x, i) => ({ id: i + 1, ...x }))
const many = (n, fn) => ids(Array.from({ length: n }, (_, i) => fn(i)))

const teamRows = [['ZUS Coffee Thunderbelles','PVL'],['Petro Gazz Angels','PVL'],['PLDT High Speed Hitters','PVL'],['Akari Power Chargers','PVL'],['Creamline Cool Smashers','PVL'],['Farm Fresh Foxies','PVL'],['NU Lady Bulldogs','UAAP'],['DLSU Lady Spikers','UAAP'],['Benilde Lady Blazers','NCAA'],['Cignal HD Spikers','Spikers’ Turf'],['UST Golden Tigresses','Shakey’s Super League'],['Choco Mucho Flying Titans','PVL'],['Capital1 Solar Spikers','PVL'],['Galeries Tower Highrisers','PVL'],['Nxled Chameleons','PVL'],['Letran Lady Knights','NCAA']]
const teams = many(teamRows.length, (i) => ({ name: teamRows[i][0], league: teamRows[i][1], division: teamRows[i][1] === 'Spikers’ Turf' ? 'Men' : 'Women', year: '2024', owner: 'Sample company', manager: 'Sample Manager', venue: 'Sample Arena', coach: 'Sample Head Coach', assistant: 'Sample Assistant', trainer: 'Sample Trainer', roster: 90 - i, legacy: Math.max(40, 100 - i * 4), ceiling: i < 3 ? 'Champion' : 'Semi Finalist', status: i % 2 ? 'Contender' : 'On the rise', power: (89.8 - i * 1.7).toFixed(2), history: '2026 | Sample conference finalist\n2025 | Sample podium finish\n2024 | Sample first season milestone', awards: 'Best Team Spirit | PVL All-Filipino | 2026\nChampion | Sample Cup | 2025', logo: pic('team', i), img: pic('team', i + 1) }))

const named = [['Jia De Guzman','Setter','Creamline Cool Smashers'],['Justine Jazareno','Libero','Akari Power Chargers'],['Brooke Van Sickle','Outside Hitter','Petro Gazz Angels'],['Sisi Rondina','Outside Hitter','Choco Mucho Flying Titans'],['Maddie Madayag','Middle Blocker','Choco Mucho Flying Titans'],['Eya Laure','Outside Hitter','Choco Mucho Flying Titans'],['Kath Arado','Libero','PLDT High Speed Hitters'],['Angel Canino','Outside Hitter','DLSU Lady Spikers'],['Bella Belen','Outside Hitter','Capital1 Solar Spikers'],['Thea Gagate','Middle Blocker','ZUS Coffee Thunderbelles'],['Fifi Sharma','Middle Blocker','Akari Power Chargers'],['Alyssa Solomon','Opposite','Nxled Chameleons'],['Vanie Gandler','Outside Hitter','Galeries Tower Highrisers'],['Mars Alba','Setter','Akari Power Chargers']]
const players = many(216, (i) => {
  const t = teams.find((x) => x.name === named[i]?.[2]) ?? teams[i % teams.length]
  const team = t.name
  return { name: named[i]?.[0] ?? `Sample Player ${i + 1}`, nickname: 'Sample', team, league: t.league, pos: named[i]?.[1] ?? POSITIONS[i % 5], jersey: i + 1, birthdate: '2000-01-15', height: '5′9″', spike: '280 cm', block: '270 cm', matchScore: 0, teamImpact: 0, competition: 0, rating: 0,
    bio: 'Sample biography. She picked up volleyball in grade school and earned a place on her high school varsity team.\n\nIn college she grew into a dependable player who stays composed in long rallies.\n\nAs a professional she is known for consistency, clear communication and support for grassroots clinics.',
    stats: (t.league === 'PVL' ? [['PVL', 'All-Filipino Conference 2026'], ['PVL', 'Invitational Conference 2025'], ['PVL', 'Reinforced Conference 2025'], ['UAAP', 'Season 84'], ['UAAP', 'Season 83']] : [[t.league, 'Season 2026'], [t.league, 'Season 2025'], [t.league, 'Season 2024']]).map(([league, conference], k) => statLine(league, conference, 5 - k, i, named[i]?.[1] ?? POSITIONS[i % 5])).join('\n'), career: `${team} | 2022 to present | Conference podium; Individual award\nSample University | 2018 to 2021 | Collegiate finals; Team captain\nSample High School | 2015 to 2017 | Regional champion`, awards: 'Player of the Game | PVL | 2026\nAll-Tournament Team | UAAP | 2021', img: pic('player', i), img2: pic('player', i + 1), img3: pic('player', i + 2), img4: '', availability: 'Active', move: [2, -1, 1, 3, -2, 1, -1, -3, 2, 1, -2, 1][i] ?? 0 }
})

const SEVEN = ['Setter', 'Outside Hitter', 'Outside Hitter', 'Opposite', 'Middle Blocker', 'Middle Blocker', 'Libero']
const lineup = ids(teams.flatMap((t) => {
  const squad = players.filter((p) => p.team === t.name)
  return SEASONS.flatMap((season) => (t.league === 'PVL' ? CONFERENCES.slice(0, 3) : [t.league]).flatMap((conference) => {
    const free = [...squad]
    const seven = SEVEN.map((pos) => free.splice(Math.max(0, free.findIndex((p) => p.pos === pos)), 1)[0]).filter(Boolean)
    return [...seven, ...free.slice(0, 5)].map((p, i) => ({ team: t.name, season, conference, player: p.name, pos: p.pos, jersey: p.jersey, role: i < 7 ? 'Best seven' : 'Rest of lineup', img: p.img }))
  }))
}))

const seniors = [['Jia De Guzman','Setter',11,'Creamline Cool Smashers'],['Angel Canino','Outside Hitter',12,'De La Salle University'],['Bella Belen','Outside Hitter',4,'Capital1 Solar Spikers'],['Thea Gagate','Middle Blocker',2,'Sample Club'],['Fifi Sharma','Middle Blocker',3,'Sample Club'],['Alyssa Solomon','Opposite',14,'Osaka Marvelous'],['Justine Jazareno','Libero',15,'Akari Power Chargers'],['Eya Laure','Outside Hitter',8,'Sample Club'],['Vanie Gandler','Outside Hitter',5,'Cignal Super Spikers'],['Mars Alba','Setter',9,'Akari Power Chargers']]
const alas = ids([...seniors.map(([name, pos, jersey, team], i) => ({ name, group: 'Seniors', pos, jersey, team, role: i < 7 ? 'Best seven' : 'Pool', img: pic('player', i) })), ...['U21', 'U18', 'U16'].flatMap((group) => POSITIONS.map((pos, i) => ({ name: `${group} Sample ${i + 1}`, group, pos, jersey: i + 1, team: 'Sample School', role: i < 3 ? 'Best seven' : 'Pool', img: pic('player', i) })))])

const cats = ['Analysis', 'Roster Moves', 'Interview', 'Grassroots', 'National team', 'Match recap', 'Scouting report']
const news = many(12, (i) => ({ title: i ? `Sample story ${i + 1}: ${cats[i % 6].toLowerCase()} from the court` : 'Solomon, Canino on scoring mode vs. Thailand', category: cats[i % 6], league: LEAGUES[i % 5], date: `2026-12-${20 - i}`, summary: 'A short sample summary of the story.', body: 'Sample article text.\n\nReplace this with the full story, quotes and key numbers.', img: pic('news', i) }))
const wk = ['National prospect', 'Underrated', 'Rising star', 'Elite player', 'Rising team']
const watchlist = many(10, (i) => ({ name: ['Angge Poyos','Cham Maaya','Caera Celis','Angel Canino','ZUS Coffee Thunderbelles','Shevana Laput','Riza Nogales','Rhose Almendralejo','Jia Morado-de Guzman','UP Fighting Maroons'][i], category: wk[i % 5], league: i % 2 ? 'UAAP' : 'PVL', summary: 'Sample scouting note on why to watch.', body: 'Sample feature article.\n\nStrengths, numbers and outlook go here.', img: pic('player', i) }))

export const SEED = {
  news, teams, players, lineup, alas, watchlist,
  alasCoaches: ids([['Seniors', 'Women · Head coach', 'Taka Minowa', 'Appointed by the POC for July 1 to Oct 15, 2026. Confirm current status.'], ['Seniors', 'Men · Head coach', 'Angiolino Frigoni', 'Confirm current status.'], ['U18', 'U18 Girls · Head coach', 'Ray Karl Dimaculangan', 'Assistant: Keenan Quitco'], ['U21', 'U21 · Head coach', 'Sample Coach', 'Sample staff'], ['U16', 'U16 · Head coach', 'Sample Coach', 'Sample staff']].map(([group, title, name, details], i) => ({ name, group, title, details, img: pic('player', i) }))),
  alasAwards: many(5, (i) => ({ award: 'Sample award', group: ['Seniors', 'Seniors', 'U21', 'U18', 'U16'][i], competition: 'Sample Cup', year: '2026', recipient: 'Sample Player' })),
  transfers: many(24, (i) => ({ player: `Sample Player ${i + 8}`, pos: POSITIONS[i % 5], from: teams[i % teams.length].name, to: teams[(i + 1) % teams.length].name, league: teams[i % teams.length].league, status: ['Confirmed', 'Pending', 'Rumored'][i % 3], date: `2026-12-${String(24 - i).padStart(2, '0')}`, img: pic('player', i) })),
  matches: many(6, (i) => ({ date: `2027-01-${10 + i}`, league: LEAGUES[i % 5], teamA: teams[i].name, teamB: teams[i + 3].name, venue: 'Sample Arena', score: i > 2 ? '3 – 1' : '', thumbnail: `/images/video${(i % 3) + 1}.svg`, video: `https://www.youtube.com/results?search_query=${encodeURIComponent(`${teams[i].name} vs ${teams[i + 3].name} highlights`)}` })),
  calendar: ids([['Apr 26–30, 2026', 'AVC Women’s Champions League', 'Bangkok, Thailand', 'https://asianvolleyball.net/new/?p=147105'], ['Jun 6–14, 2026', 'AVC Women’s Cup', 'Candon, Philippines', 'https://asianvolleyball.net/new/?p=146831'], ['Jul 1–7, 2026', 'AVC Girls’ U18', 'Nakhon Ratchasima, Thailand', 'https://asianvolleyball.net/new/?p=146657']].map(([date, title, venue, website], i) => ({ title, date, venue, website, img: `/images/event${i + 1}.svg` }))),
  announcements: many(2, (i) => ({ title: `Sample announcement ${i + 1}`, body: 'Member update posted by the admin.' })),
  requests: many(3, (i) => ({ type: ['Transfer report', 'Stat correction', 'News tip'][i], subject: 'Sample Player', email: 'fan@example.com', details: 'Sample request details', proof: 'https://example.com', status: 'Under review' })),
  leagues: ids([['PVL', 'Pro · Women', 95, 'Premier Volleyball League, the top women’s pro league.', 'PVL All-Filipino\nPVL Reinforced\nPVL Invitational'], ['UAAP', 'College', 86, 'University Athletic Association of the Philippines.', 'UAAP'], ['NCAA', 'College', 80, 'National Collegiate Athletic Association.', 'NCAA'], ['Spikers’ Turf', 'Pro · Men', 86, 'The main men’s club league.', 'Spikers’ Turf'], ['Shakey’s Super League', 'College', 78, 'Collegiate preseason competition.', 'Shakey’s Super League']].map(([name, level, strength, about, conferences]) => ({ name, level, strength, matches: 14, about, conferences }))),
  seasons: ids(SEASONS.map((name) => ({ name }))),
}
