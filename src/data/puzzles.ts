// Hand-written daily content. Each list is rotated through by day number.

export interface FourGroup { name: string; items: [string, string, string, string] }
/** Groups are ordered easiest → hardest. Each puzzle has exactly one valid split. */
export const FOUR_FOURS: FourGroup[][] = [
  [
    { name: 'Ballon d’Or winners', items: ['Modrić', 'Nedvěd', 'Owen', 'Weah'] },
    { name: 'Played for Real Madrid AND Barcelona', items: ['Figo', 'Ronaldo', 'Laudrup', 'Eto’o'] },
    { name: 'Arsenal Invincibles 2003/04', items: ['Lehmann', 'Lauren', 'Gilberto', 'Ljungberg'] },
    { name: 'Surnames that are everyday English words', items: ['Rice', 'Wood', 'Rush', 'Best'] },
  ],
  [
    { name: 'Brazilian clubs', items: ['Santos', 'Flamengo', 'Grêmio', 'Corinthians'] },
    { name: 'Portuguese clubs', items: ['Benfica', 'Porto', 'Sporting', 'Braga'] },
    { name: 'Serie A clubs', items: ['Atalanta', 'Udinese', 'Torino', 'Genoa'] },
    { name: 'English grounds', items: ['Anfield', 'Turf Moor', 'Molineux', 'Craven Cottage'] },
  ],
  [
    { name: 'Spain’s 2010 World Cup final XI', items: ['Puyol', 'Capdevila', 'Busquets', 'Villa'] },
    { name: 'Liverpool’s 2005 Istanbul XI', items: ['Dudek', 'Hyypiä', 'Riise', 'Baroš'] },
    { name: 'Chelsea’s 2012 Munich XI', items: ['Bosingwa', 'Mikel', 'Kalou', 'Bertrand'] },
    { name: 'Man Utd’s 1999 Barcelona XI', items: ['Johnsen', 'Blomqvist', 'Butt', 'Irwin'] },
  ],
  [
    { name: 'English club nicknames', items: ['Toffees', 'Magpies', 'Hornets', 'Canaries'] },
    { name: 'Italian club nicknames', items: ['Rossoneri', 'Nerazzurri', 'Bianconeri', 'Giallorossi'] },
    { name: 'Tactical philosophies', items: ['Catenaccio', 'Gegenpressing', 'Tiki-taka', 'Total Football'] },
    { name: 'Player nicknames', items: ['El Niño', 'King Kenny', 'Super Pippo', 'The Divine Ponytail'] },
  ],
  [
    { name: 'Played for Arsenal AND Barcelona', items: ['Henry', 'Fàbregas', 'Overmars', 'Hleb'] },
    { name: 'Played for Chelsea AND Inter', items: ['Lukaku', 'Crespo', 'Eto’o', 'Moses'] },
    { name: 'Played for Man Utd AND Real Madrid', items: ['Beckham', 'Van Nistelrooy', 'Di María', 'Owen'] },
    { name: 'Played for Liverpool AND Real Madrid', items: ['Alonso', 'McManaman', 'Anelka', 'Şahin'] },
  ],
  [
    { name: 'Premier League Golden Boot winners', items: ['Vardy', 'Salah', 'Kane', 'Aubameyang'] },
    { name: 'Scottish managers', items: ['Ferguson', 'Moyes', 'Shankly', 'Busby'] },
    { name: 'Goalkeepers who scored in the Premier League', items: ['Schmeichel', 'Robinson', 'Begović', 'Alisson'] },
    { name: 'Scored five in one Premier League game', items: ['Cole', 'Berbatov', 'Defoe', 'Agüero'] },
  ],
  [
    { name: 'Black-and-white stripes', items: ['Newcastle', 'Juventus', 'Udinese', 'Botafogo'] },
    { name: 'Claret and blue', items: ['Aston Villa', 'West Ham', 'Burnley', 'Scunthorpe'] },
    { name: 'Red Bull clubs', items: ['Leipzig', 'Salzburg', 'New York', 'Bragantino'] },
    { name: 'Founded by workers of a company', items: ['Arsenal', 'PSV', 'Leverkusen', 'Man Utd'] },
  ],
  [
    { name: 'Wore 7 for Man Utd', items: ['Best', 'Robson', 'Cantona', 'Beckham'] },
    { name: 'Wore 10 for Argentina', items: ['Maradona', 'Messi', 'Riquelme', 'Ortega'] },
    { name: 'Wore 10 for Real Madrid', items: ['Figo', 'Modrić', 'Mbappé', 'Özil'] },
    { name: 'Wore 4 for Arsenal', items: ['Vieira', 'Fàbregas', 'Mertesacker', 'White'] },
  ],
  [
    { name: 'National team nicknames', items: ['Three Lions', 'Oranje', 'Azzurri', 'Seleção'] },
    { name: 'National stadiums', items: ['Wembley', 'Maracanã', 'Hampden', 'Stade de France'] },
    { name: 'Derbies', items: ['El Clásico', 'Old Firm', 'Merseyside', 'Madonnina'] },
    { name: 'Trophies named after people', items: ['Jules Rimet', 'Henri Delaunay', 'Puskás', 'Yashin'] },
  ],
  [
    { name: 'Leicester 2015/16 champions', items: ['Vardy', 'Mahrez', 'Kanté', 'Huth'] },
    { name: 'Blackburn 1994/95 champions', items: ['Shearer', 'Sutton', 'Flowers', 'Hendry'] },
    { name: 'Newcastle’s 1995/96 “Entertainers”', items: ['Ginola', 'Asprilla', 'Beardsley', 'Ferdinand'] },
    { name: 'Forest’s European Cup winners', items: ['Shilton', 'Francis', 'Robertson', 'Burns'] },
  ],
  [
    { name: 'Players called Gabriel', items: ['Jesus', 'Magalhães', 'Martinelli', 'Batistuta'] },
    { name: 'Players called Luis', items: ['Suárez', 'Figo', 'Díaz', 'Enrique'] },
    { name: 'Players called Kevin', items: ['De Bruyne', 'Keegan', 'Phillips', 'Nolan'] },
    { name: 'Players called Didier', items: ['Drogba', 'Deschamps', 'Zokora', 'Six'] },
  ],
  [
    { name: 'Real Madrid Galácticos signings 2000–03', items: ['Figo', 'Zidane', 'Ronaldo', 'Beckham'] },
    { name: 'Joined Liverpool from Southampton', items: ['Lallana', 'Lovren', 'Mané', 'Van Dijk'] },
    { name: 'Left Arsenal for Man City', items: ['Nasri', 'Adebayor', 'Touré', 'Clichy'] },
    { name: 'Left Arsenal for Barcelona', items: ['Henry', 'Song', 'Vermaelen', 'Petit'] },
  ],
  [
    { name: 'Goalkeepers', items: ['Buffon', 'Neuer', 'Casillas', 'Čech'] },
    { name: 'Champions League-winning managers', items: ['Ferguson', 'Mourinho', 'Klopp', 'Zidane'] },
    { name: 'Famous sweepers (liberos)', items: ['Beckenbauer', 'Baresi', 'Sammer', 'Scirea'] },
    { name: 'World Cup Golden Ball winners', items: ['Messi', 'Forlán', 'Modrić', 'Romário'] },
  ],
  [
    { name: '___ Rovers', items: ['Blackburn', 'Bristol', 'Doncaster', 'Tranmere'] },
    { name: '___ Wanderers', items: ['Wolverhampton', 'Bolton', 'Wycombe', 'Western Sydney'] },
    { name: '___ Athletic', items: ['Charlton', 'Wigan', 'Oldham', 'Dunfermline'] },
    { name: '___ Albion', items: ['Brighton', 'West Bromwich', 'Burton', 'Stirling'] },
  ],
  [
    { name: 'Italy, Euro 2020 winners', items: ['Donnarumma', 'Chiesa', 'Jorginho', 'Bonucci'] },
    { name: 'Portugal, Euro 2016 winners', items: ['Pepe', 'Éder', 'Nani', 'Quaresma'] },
    { name: 'Greece, Euro 2004 winners', items: ['Charisteas', 'Dellas', 'Zagorakis', 'Nikopolidis'] },
    { name: 'Denmark, Euro 1992 winners', items: ['Schmeichel', 'Vilfort', 'Povlsen', 'Olsen'] },
  ],
  [
    { name: 'In London', items: ['Highbury', 'Stamford Bridge', 'Upton Park', 'White Hart Lane'] },
    { name: 'In Glasgow', items: ['Ibrox', 'Celtic Park', 'Hampden', 'Firhill'] },
    { name: 'In Greater Manchester', items: ['Old Trafford', 'Etihad', 'Maine Road', 'The Cliff'] },
    { name: 'On Merseyside', items: ['Anfield', 'Goodison', 'Melwood', 'Prenton Park'] },
  ],
  [
    { name: 'Ex-Man Utd pundits', items: ['Neville', 'Keane', 'Ferdinand', 'Scholes'] },
    { name: 'Ex-Arsenal pundits', items: ['Wright', 'Keown', 'Merson', 'Dixon'] },
    { name: 'Ex-Liverpool pundits', items: ['Carragher', 'Souness', 'Hansen', 'Lawrenson'] },
    { name: 'Ex-Spurs pundits', items: ['Lineker', 'Crouch', 'Jenas', 'Redknapp'] },
  ],
  [
    { name: 'Italian football words', items: ['Calcio', 'Scudetto', 'Tifosi', 'Trequartista'] },
    { name: 'Spanish football words', items: ['Pichichi', 'Cantera', 'Remontada', 'Golazo'] },
    { name: 'German football words', items: ['Raumdeuter', 'Meisterschale', 'Abseits', 'Klassiker'] },
    { name: 'Portuguese football words', items: ['Jogo Bonito', 'Ginga', 'Futsal', 'Craque'] },
  ],
  [
    { name: 'Clubs José Mourinho managed', items: ['Porto', 'Inter', 'Chelsea', 'Fenerbahçe'] },
    { name: 'Clubs Carlo Ancelotti managed', items: ['Milan', 'Napoli', 'Everton', 'PSG'] },
    { name: 'Clubs Arsène Wenger managed', items: ['Nancy', 'Monaco', 'Nagoya', 'Arsenal'] },
    { name: 'Clubs Claudio Ranieri managed', items: ['Leicester', 'Valencia', 'Cagliari', 'Atlético'] },
  ],
  [
    { name: 'Legendary goalkeepers', items: ['Seaman', 'Kahn', 'Zoff', 'Yashin'] },
    { name: 'Brothers who both played for their country', items: ['Neville', 'Charlton', 'Hazard', 'Ayew'] },
    { name: 'Father and son both capped', items: ['Schmeichel', 'Maldini', 'Cruyff', 'Lampard'] },
    { name: 'Played in the 1966 World Cup final for England', items: ['Banks', 'Moore', 'Hurst', 'Stiles'] },
  ],
];

// ── Starting XI ──
export interface Lineup {
  title: string; // e.g. "Liverpool — 2005 Champions League final"
  team: string; // club id or country code for colours
  colors: [string, string];
  formation: string;
  /** Rows from goalkeeper forward. Each entry: [display name, accepted answers...] */
  rows: string[][][];
}

const L = (title: string, team: string, colors: [string, string], formation: string, rows: string[][]): Lineup => ({
  title, team, colors, formation,
  rows: rows.map((r) => r.map((name) => name.split('/'))),
});

export const LINEUPS: Lineup[] = [
  L('Liverpool · 2005 Champions League final', 'liverpool', ['#C8102E', '#F6EB61'], '4-4-1-1', [
    ['Dudek'], ['Finnan', 'Carragher', 'Hyypiä', 'Traoré'], ['Luis García/Garcia', 'Gerrard', 'Xabi Alonso/Alonso', 'Riise'], ['Kewell'], ['Baroš/Baros'],
  ]),
  L('Man Utd · 1999 Champions League final', 'manutd', ['#DA291C', '#FBE122'], '4-4-2', [
    ['Schmeichel'], ['Gary Neville/Neville', 'Johnsen', 'Stam', 'Irwin'], ['Beckham', 'Butt', 'Blomqvist', 'Giggs'], ['Yorke', 'Cole/Andy Cole'],
  ]),
  L('Arsenal · Invincibles 2003/04', 'arsenal', ['#EF0107', '#FFFFFF'], '4-4-2', [
    ['Lehmann'], ['Lauren', 'Kolo Touré/Toure/Touré', 'Campbell', 'Ashley Cole/Cole'], ['Ljungberg', 'Vieira', 'Gilberto/Gilberto Silva', 'Pirès/Pires'], ['Bergkamp', 'Henry'],
  ]),
  L('Spain · 2010 World Cup final', 'ESP', ['#C60B1E', '#FFC400'], '4-2-3-1', [
    ['Casillas'], ['Sergio Ramos/Ramos', 'Piqué/Pique', 'Puyol', 'Capdevila'], ['Busquets', 'Xabi Alonso/Alonso'], ['Pedro', 'Xavi', 'Iniesta'], ['Villa/David Villa'],
  ]),
  L('Barcelona · 2011 Champions League final', 'barcelona', ['#A50044', '#004D98'], '4-3-3', [
    ['Valdés/Valdes'], ['Dani Alves/Alves', 'Piqué/Pique', 'Mascherano', 'Abidal'], ['Xavi', 'Busquets', 'Iniesta'], ['Pedro', 'Messi', 'Villa/David Villa'],
  ]),
  L('Leicester · 2015/16 title winners', 'leicester', ['#003090', '#FDBE11'], '4-4-2', [
    ['Schmeichel'], ['Simpson', 'Morgan', 'Huth', 'Fuchs'], ['Mahrez', 'Kanté/Kante', 'Drinkwater', 'Albrighton'], ['Okazaki', 'Vardy'],
  ]),
  L('Germany · 2014 World Cup final', 'GER', ['#FFFFFF', '#000000'], '4-3-3', [
    ['Neuer'], ['Lahm', 'Boateng', 'Hummels', 'Höwedes/Howedes'], ['Kramer', 'Schweinsteiger', 'Kroos'], ['Müller/Muller', 'Özil/Ozil', 'Klose'],
  ]),
  L('France · 2018 World Cup final', 'FRA', ['#002395', '#ED2939'], '4-2-3-1', [
    ['Lloris'], ['Pavard', 'Varane', 'Umtiti', 'Lucas Hernández/Hernandez/Hernández'], ['Pogba', 'Kanté/Kante'], ['Mbappé/Mbappe', 'Griezmann', 'Matuidi'], ['Giroud'],
  ]),
  L('Argentina · 2022 World Cup final', 'ARG', ['#75AADB', '#FFFFFF'], '4-3-3', [
    ['Emiliano Martínez/Martinez/Martínez'], ['Molina', 'Romero', 'Otamendi', 'Tagliafico'], ['De Paul', 'Enzo Fernández/Fernandez/Fernández', 'Mac Allister'], ['Messi', 'Álvarez/Alvarez', 'Di María/Di Maria'],
  ]),
  L('Man City · 2023 Champions League final', 'mancity', ['#6CABDD', '#1C2C5B'], '3-2-4-1', [
    ['Ederson'], ['Walker', 'Rúben Dias/Dias', 'Aké/Ake'], ['Stones', 'Rodri'], ['Bernardo Silva/Bernardo/Silva', 'De Bruyne', 'Gündoğan/Gundogan', 'Grealish'], ['Haaland'],
  ]),
  L('Liverpool · 2019 Champions League final', 'liverpool', ['#C8102E', '#F6EB61'], '4-3-3', [
    ['Alisson'], ['Alexander-Arnold/Trent', 'Matip', 'Van Dijk', 'Robertson'], ['Henderson', 'Fabinho', 'Wijnaldum'], ['Salah', 'Firmino', 'Mané/Mane'],
  ]),
  L('Chelsea · 2012 Champions League final', 'chelsea', ['#034694', '#FFFFFF'], '4-2-3-1', [
    ['Čech/Cech'], ['Bosingwa', 'Cahill', 'David Luiz/Luiz', 'Ashley Cole/Cole'], ['Mikel', 'Lampard'], ['Kalou', 'Mata', 'Bertrand'], ['Drogba'],
  ]),
  L('Real Madrid · 2017 Champions League final', 'realmadrid', ['#FFFFFF', '#FEBE10'], '4-3-1-2', [
    ['Navas/Keylor Navas'], ['Carvajal', 'Varane', 'Sergio Ramos/Ramos', 'Marcelo'], ['Modrić/Modric', 'Casemiro', 'Kroos'], ['Isco'], ['Benzema', 'Ronaldo/Cristiano Ronaldo'],
  ]),
  L('England · Euro 2020 final', 'ENG', ['#FFFFFF', '#CE1124'], '3-4-2-1', [
    ['Pickford'], ['Walker', 'Stones', 'Maguire'], ['Trippier', 'Phillips', 'Rice', 'Shaw'], ['Mount', 'Sterling'], ['Kane'],
  ]),
  L('Spain · Euro 2024 final', 'ESP', ['#C60B1E', '#FFC400'], '4-2-3-1', [
    ['Unai Simón/Simon/Simón'], ['Carvajal', 'Le Normand', 'Laporte', 'Cucurella'], ['Rodri', 'Fabián Ruiz/Fabian/Ruiz'], ['Yamal/Lamine Yamal', 'Olmo', 'Nico Williams/Williams'], ['Morata'],
  ]),
  L('AC Milan · 2007 Champions League final', 'milan', ['#FB090B', '#000000'], '4-3-2-1', [
    ['Dida'], ['Oddo', 'Nesta', 'Maldini', 'Jankulovski'], ['Gattuso', 'Pirlo', 'Ambrosini'], ['Seedorf', 'Kaká/Kaka'], ['Inzaghi'],
  ]),
  L('Inter · 2010 Champions League final', 'inter', ['#010E80', '#000000'], '4-2-3-1', [
    ['Júlio César/Julio Cesar/César'], ['Maicon', 'Lúcio/Lucio', 'Samuel', 'Chivu'], ['Zanetti', 'Cambiasso'], ['Eto’o/Etoo/Eto\'o', 'Sneijder', 'Pandev'], ['Milito'],
  ]),
  L('Italy · 2006 World Cup final', 'ITA', ['#0064AA', '#FFFFFF'], '4-4-1-1', [
    ['Buffon'], ['Zambrotta', 'Cannavaro', 'Materazzi', 'Grosso'], ['Camoranesi', 'Gattuso', 'Pirlo', 'Perrotta'], ['Totti'], ['Toni'],
  ]),
  L('Bayern · 2013 Champions League final', 'bayern', ['#DC052D', '#FFFFFF'], '4-2-3-1', [
    ['Neuer'], ['Lahm', 'Boateng', 'Dante', 'Alaba'], ['Javi Martínez/Martinez/Martínez', 'Schweinsteiger'], ['Robben', 'Müller/Muller', 'Ribéry/Ribery'], ['Mandžukić/Mandzukic'],
  ]),
  L('Man Utd · 2008 Champions League final', 'manutd', ['#DA291C', '#FBE122'], '4-3-3', [
    ['Van der Sar'], ['Brown', 'Ferdinand', 'Vidić/Vidic', 'Evra'], ['Hargreaves', 'Scholes', 'Carrick'], ['Ronaldo/Cristiano Ronaldo', 'Rooney', 'Tevez'],
  ]),
];

// ── Scoreline ──
export interface Match { date: string; home: string; away: string; hs: number; as: number; comp: string; note?: string }
export const MATCHES: Match[] = [
  { date: '1999-05-26', home: 'Man Utd', away: 'Bayern Munich', hs: 2, as: 1, comp: 'Champions League final', note: 'Sheringham and Solskjær in stoppage time.' },
  { date: '2005-05-25', home: 'AC Milan', away: 'Liverpool', hs: 3, as: 3, comp: 'Champions League final', note: 'Liverpool won on penalties after being 3–0 down.' },
  { date: '2012-05-13', home: 'Man City', away: 'QPR', hs: 3, as: 2, comp: 'Premier League', note: 'Agüerooooo — 93:20.' },
  { date: '2014-07-08', home: 'Brazil', away: 'Germany', hs: 1, as: 7, comp: 'World Cup semi-final' },
  { date: '2011-10-23', home: 'Man Utd', away: 'Man City', hs: 1, as: 6, comp: 'Premier League', note: '“Why always me?”' },
  { date: '2011-08-28', home: 'Man Utd', away: 'Arsenal', hs: 8, as: 2, comp: 'Premier League' },
  { date: '2019-05-07', home: 'Liverpool', away: 'Barcelona', hs: 4, as: 0, comp: 'Champions League semi-final', note: 'Corner taken quickly…' },
  { date: '2017-03-08', home: 'Barcelona', away: 'PSG', hs: 6, as: 1, comp: 'Champions League last 16', note: 'La Remontada.' },
  { date: '2010-07-11', home: 'Netherlands', away: 'Spain', hs: 0, as: 1, comp: 'World Cup final', note: 'Iniesta, 116th minute.' },
  { date: '2022-12-18', home: 'Argentina', away: 'France', hs: 3, as: 3, comp: 'World Cup final', note: 'Argentina won on penalties; Mbappé hat-trick.' },
  { date: '2009-05-02', home: 'Real Madrid', away: 'Barcelona', hs: 2, as: 6, comp: 'La Liga' },
  { date: '2010-11-29', home: 'Barcelona', away: 'Real Madrid', hs: 5, as: 0, comp: 'La Liga', note: 'La Manita.' },
  { date: '2020-08-14', home: 'Barcelona', away: 'Bayern Munich', hs: 2, as: 8, comp: 'Champions League quarter-final' },
  { date: '2004-07-04', home: 'Portugal', away: 'Greece', hs: 0, as: 1, comp: 'Euro 2004 final' },
  { date: '1996-06-18', home: 'Netherlands', away: 'England', hs: 1, as: 4, comp: 'Euro 96 group stage' },
  { date: '2001-09-01', home: 'Germany', away: 'England', hs: 1, as: 5, comp: 'World Cup qualifier', note: 'Michael Owen hat-trick in Munich.' },
  { date: '2016-07-10', home: 'Portugal', away: 'France', hs: 1, as: 0, comp: 'Euro 2016 final', note: 'Éder in extra time.' },
  { date: '2018-07-15', home: 'France', away: 'Croatia', hs: 4, as: 2, comp: 'World Cup final' },
  { date: '2021-07-11', home: 'Italy', away: 'England', hs: 1, as: 1, comp: 'Euro 2020 final', note: 'Italy won on penalties.' },
  { date: '2024-07-14', home: 'Spain', away: 'England', hs: 2, as: 1, comp: 'Euro 2024 final', note: 'Oyarzabal late winner.' },
  { date: '2023-06-10', home: 'Man City', away: 'Inter', hs: 1, as: 0, comp: 'Champions League final', note: 'Rodri the scorer.' },
  { date: '2016-05-02', home: 'Chelsea', away: 'Spurs', hs: 2, as: 2, comp: 'Premier League', note: 'Battle of the Bridge — Leicester crowned.' },
  { date: '2004-10-24', home: 'Man Utd', away: 'Arsenal', hs: 2, as: 0, comp: 'Premier League', note: 'Ended the 49-game unbeaten run.' },
  { date: '1989-05-26', home: 'Liverpool', away: 'Arsenal', hs: 0, as: 2, comp: 'First Division', note: 'Michael Thomas, it’s up for grabs now!' },
  { date: '2013-04-23', home: 'Bayern Munich', away: 'Barcelona', hs: 4, as: 0, comp: 'Champions League semi-final' },
  { date: '2013-04-24', home: 'Dortmund', away: 'Real Madrid', hs: 4, as: 1, comp: 'Champions League semi-final', note: 'Lewandowski scored all four.' },
  { date: '2008-05-21', home: 'Man Utd', away: 'Chelsea', hs: 1, as: 1, comp: 'Champions League final', note: 'United won on penalties in Moscow.' },
  { date: '2012-05-19', home: 'Bayern Munich', away: 'Chelsea', hs: 1, as: 1, comp: 'Champions League final', note: 'Chelsea won on penalties.' },
  { date: '2015-09-22', home: 'Bayern Munich', away: 'Wolfsburg', hs: 5, as: 1, comp: 'Bundesliga', note: 'Lewandowski: five goals in nine minutes.' },
  { date: '2014-05-24', home: 'Real Madrid', away: 'Atlético Madrid', hs: 4, as: 1, comp: 'Champions League final', note: 'Ramos, 92:48.' },
  { date: '2019-03-05', home: 'Real Madrid', away: 'Ajax', hs: 1, as: 4, comp: 'Champions League last 16' },
  { date: '2024-06-01', home: 'Dortmund', away: 'Real Madrid', hs: 0, as: 2, comp: 'Champions League final' },
  { date: '2025-05-31', home: 'PSG', away: 'Inter', hs: 5, as: 0, comp: 'Champions League final' },
  { date: '2009-04-21', home: 'Liverpool', away: 'Arsenal', hs: 4, as: 4, comp: 'Premier League', note: 'Arshavin scored all four for Arsenal.' },
  { date: '1996-04-03', home: 'Liverpool', away: 'Newcastle', hs: 4, as: 3, comp: 'Premier League', note: 'Collymore at the death.' },
  { date: '2020-10-04', home: 'Aston Villa', away: 'Liverpool', hs: 7, as: 2, comp: 'Premier League' },
  { date: '2021-02-02', home: 'Man Utd', away: 'Southampton', hs: 9, as: 0, comp: 'Premier League' },
];

// ── Mini Quiz ── [question, correct, wrong, wrong, wrong]
export const QUIZ: [string, string, string, string, string][] = [
  ['Which club won the first Premier League title in 1992/93?', 'Manchester United', 'Blackburn Rovers', 'Aston Villa', 'Arsenal'],
  ['How many games did Arsenal’s Invincibles go unbeaten in the league in 2003/04?', '38', '36', '42', '49'],
  ['Who is the Premier League’s all-time top scorer?', 'Alan Shearer', 'Wayne Rooney', 'Harry Kane', 'Thierry Henry'],
  ['Which country won the first World Cup in 1930?', 'Uruguay', 'Brazil', 'Italy', 'Argentina'],
  ['Who scored the “Hand of God” goal?', 'Diego Maradona', 'Thierry Henry', 'Luis Suárez', 'Lionel Messi'],
  ['Which club has won the most European Cups/Champions Leagues?', 'Real Madrid', 'AC Milan', 'Bayern Munich', 'Liverpool'],
  ['Leicester City won the Premier League in which season?', '2015/16', '2014/15', '2016/17', '2013/14'],
  ['What were the odds on Leicester winning the league at the start of that season?', '5000–1', '500–1', '1000–1', '250–1'],
  ['Who managed Man Utd for 26 years until 2013?', 'Sir Alex Ferguson', 'Sir Matt Busby', 'David Moyes', 'Ron Atkinson'],
  ['Which player has won the most Ballon d’Or awards?', 'Lionel Messi', 'Cristiano Ronaldo', 'Michel Platini', 'Johan Cruyff'],
  ['In which city is the San Siro?', 'Milan', 'Turin', 'Rome', 'Naples'],
  ['Which club is nicknamed “Die Werkself”?', 'Bayer Leverkusen', 'Wolfsburg', 'Schalke', 'RB Leipzig'],
  ['Who won Euro 2004?', 'Greece', 'Portugal', 'Czech Republic', 'Netherlands'],
  ['Which country hosted the 2010 World Cup?', 'South Africa', 'Brazil', 'Germany', 'Qatar'],
  ['Who scored the winning goal in the 2014 World Cup final?', 'Mario Götze', 'Thomas Müller', 'Miroslav Klose', 'André Schürrle'],
  ['What is the name of Celtic and Rangers’ rivalry?', 'Old Firm', 'Auld Enemy', 'Glasgow Classic', 'Tartan Derby'],
  ['Which English club plays at the Stadium of Light?', 'Sunderland', 'Middlesbrough', 'Newcastle', 'Leeds'],
  ['Who was the first player to score 100 Premier League goals for two different clubs?', 'Harry Kane', 'Alan Shearer', 'Thierry Henry', 'Sergio Agüero'],
  ['Which country has won the most World Cups?', 'Brazil', 'Germany', 'Italy', 'Argentina'],
  ['Who scored the fastest Premier League hat-trick (2:56)?', 'Sadio Mané', 'Robbie Fowler', 'Sergio Agüero', 'Jermain Defoe'],
  ['Which club did Johan Cruyff manage to their first European Cup in 1992?', 'Barcelona', 'Ajax', 'Feyenoord', 'Valencia'],
  ['Where was the 2005 Champions League final played?', 'Istanbul', 'Athens', 'Moscow', 'Paris'],
  ['Which club is known as “The Old Lady”?', 'Juventus', 'Torino', 'AC Milan', 'Genoa'],
  ['What colour card was introduced to football at the 1970 World Cup alongside red?', 'Yellow', 'Blue', 'Green', 'Orange'],
  ['Which goalkeeper scored a header for Liverpool against West Brom in 2021?', 'Alisson', 'Adrián', 'Mignolet', 'Kelleher'],
  ['Who holds the record for most Premier League appearances?', 'Gareth Barry', 'Ryan Giggs', 'James Milner', 'Frank Lampard'],
  ['Which Dutch club plays at De Kuip?', 'Feyenoord', 'Ajax', 'PSV', 'AZ'],
  ['Which country did Didier Drogba play for?', 'Ivory Coast', 'Ghana', 'Cameroon', 'Senegal'],
  ['Who won the 2018 World Cup Golden Ball?', 'Luka Modrić', 'Kylian Mbappé', 'Harry Kane', 'Antoine Griezmann'],
  ['Which club did Zinedine Zidane leave to join Real Madrid in 2001?', 'Juventus', 'Bordeaux', 'Marseille', 'Monaco'],
  ['Which club won the 2025 Champions League?', 'PSG', 'Inter', 'Arsenal', 'Barcelona'],
  ['Which club won the 2024/25 Premier League?', 'Liverpool', 'Arsenal', 'Man City', 'Chelsea'],
  ['Who won the 2025 Ballon d’Or?', 'Ousmane Dembélé', 'Lamine Yamal', 'Mohamed Salah', 'Vitinha'],
  ['Who scored Man City’s title-winning goal vs QPR in 2012?', 'Sergio Agüero', 'Edin Džeko', 'Mario Balotelli', 'Yaya Touré'],
  ['Which nation knocked England out of Euro 2016?', 'Iceland', 'Wales', 'Portugal', 'Slovakia'],
  ['Which stadium hosts the Merseyside derby when Everton are at home (from 2025)?', 'Hill Dickinson Stadium', 'Goodison Park', 'Anfield', 'Prenton Park'],
  ['How many points did Man City finish with in 2017/18 (record)?', '100', '98', '99', '97'],
  ['Who was the first African player to win the Ballon d’Or?', 'George Weah', 'Samuel Eto’o', 'Didier Drogba', 'Abedi Pelé'],
  ['Who managed Greece to Euro 2004 glory?', 'Otto Rehhagel', 'Fernando Santos', 'Guus Hiddink', 'Giovanni Trapattoni'],
  ['Which club did Wayne Rooney make his debut for?', 'Everton', 'Man Utd', 'Derby', 'DC United'],
  ['In which year did Wembley’s new stadium open?', '2007', '2003', '2010', '2005'],
  ['Who scored a bicycle kick in the 2018 Champions League final?', 'Gareth Bale', 'Cristiano Ronaldo', 'Karim Benzema', 'Sadio Mané'],
  ['Which Bundesliga club is famous for the “Yellow Wall”?', 'Borussia Dortmund', 'Bayern Munich', 'Schalke', 'Union Berlin'],
  ['Who managed Bayer Leverkusen’s unbeaten 2023/24 Bundesliga season?', 'Xabi Alonso', 'Julian Nagelsmann', 'Thomas Tuchel', 'Hansi Flick'],
  ['Who scored the winner for Spain in the 2024 Euro final?', 'Mikel Oyarzabal', 'Dani Olmo', 'Nico Williams', 'Álvaro Morata'],
  ['Which English club were the first to win the European Cup?', 'Manchester United', 'Liverpool', 'Celtic', 'Nottingham Forest'],
  ['Which was the first British club to win the European Cup?', 'Celtic', 'Manchester United', 'Liverpool', 'Rangers'],
  ['How many times did Nottingham Forest win the European Cup?', 'Twice', 'Once', 'Three times', 'Never'],
  ['Who was the Premier League’s first £100m player?', 'Jack Grealish', 'Paul Pogba', 'Moisés Caicedo', 'Declan Rice'],
  ['Which country is Erling Haaland from?', 'Norway', 'Sweden', 'Denmark', 'Iceland'],
  ['What is the nickname of Brighton & Hove Albion?', 'The Seagulls', 'The Gulls', 'The Albion Eagles', 'The Pier'],
  ['Who has scored the most goals in a single Premier League season (38 games)?', 'Erling Haaland', 'Mohamed Salah', 'Alan Shearer', 'Andy Cole'],
  ['Which team did Spain beat in the 2012 Euro final?', 'Italy', 'Germany', 'Portugal', 'Netherlands'],
  ['Who did Wales beat 3–1 in the Euro 2016 quarter-finals?', 'Belgium', 'Portugal', 'Russia', 'Slovakia'],
  ['Which Italian club plays in purple?', 'Fiorentina', 'Lazio', 'Torino', 'Bologna'],
  ['Who did Arsenal beat in the 2005 FA Cup final on penalties?', 'Man Utd', 'Chelsea', 'Liverpool', 'Millwall'],
  ['Who scored “that” volley for Real Madrid in the 2002 Champions League final?', 'Zinedine Zidane', 'Raúl', 'Roberto Carlos', 'Luís Figo'],
  ['Which club did Thierry Henry join from Arsenal in 2007?', 'Barcelona', 'Juventus', 'New York Red Bulls', 'Real Madrid'],
  ['Who were the 2023/24 Bundesliga champions?', 'Bayer Leverkusen', 'Bayern Munich', 'Stuttgart', 'Dortmund'],
  ['Which club is based at Craven Cottage?', 'Fulham', 'Brentford', 'QPR', 'Chelsea'],
];
