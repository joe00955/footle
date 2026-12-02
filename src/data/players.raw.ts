// Hand-curated player data. One player per line:
// Name|Nation|Pos|Born|IconicShirt|Caps|IntlGoals|Career|Honours|WikiTitle(optional)
// Career: comma-separated spells "club:YYYY-YYYY" ("club:YYYY-" = current, "~" prefix = loan).
// Honours: UCL EL WC EURO COPA AFCON BDO (Ballon d'Or) ENG ESP ITA GER FRA (league titles).
// Caps/goals for active players are approximate (mid-2026).
export const RAW_PLAYERS = `
Thierry Henry|FRA|FW|1977|14|123|51|monaco:1994-1999,juventus:1999-1999,arsenal:1999-2007,barcelona:2007-2010,nyrb:2010-2014,~arsenal:2012-2012|UCL WC EURO ENG ESP
Dennis Bergkamp|NED|FW|1969|10|79|37|ajax:1986-1993,inter:1993-1995,arsenal:1995-2006|EL ENG
Patrick Vieira|FRA|MF|1976|4|107|6|cannes:1993-1995,milan:1995-1996,arsenal:1996-2005,juventus:2005-2006,inter:2006-2010,mancity:2010-2011|WC EURO ENG ITA
Robert Pirès|FRA|MF|1973|7|79|14|metz:1993-1998,marseille:1998-2000,arsenal:2000-2006,villarreal:2006-2010,astonvilla:2010-2011|WC EURO ENG
Tony Adams|ENG|DF|1966|6|66|5|arsenal:1983-2002|ENG
Ian Wright|ENG|FW|1963|8|33|9|palace:1985-1991,arsenal:1991-1998,westham:1998-1999,celtic:1999-2000,burnley:2000-2000|ENG
Sol Campbell|ENG|DF|1974|23|73|1|spurs:1992-2001,arsenal:2001-2006,portsmouth:2006-2009,arsenal:2010-2010,newcastle:2010-2011|ENG
Ashley Cole|ENG|DF|1980|3|107|0|arsenal:1999-2006,chelsea:2006-2014,roma:2014-2016,lagalaxy:2016-2018,derby:2019-2019|UCL ENG
Cesc Fàbregas|ESP|MF|1987|4|110|15|arsenal:2003-2011,barcelona:2011-2014,chelsea:2014-2019,monaco:2019-2022,como:2022-2023|WC EURO ENG ESP
Robin van Persie|NED|FW|1983|10|102|50|feyenoord:2001-2004,arsenal:2004-2012,manutd:2012-2015,fenerbahce:2015-2018,feyenoord:2018-2019|EL ENG
Freddie Ljungberg|SWE|MF|1977|8|75|14|halmstad:1994-1998,arsenal:1998-2007,westham:2007-2008,seattle:2009-2010,celtic:2011-2011|ENG
Mesut Özil|GER|MF|1988|10|92|23|schalke:2006-2008,werder:2008-2010,realmadrid:2010-2013,arsenal:2013-2021,fenerbahce:2021-2022,basaksehir:2022-2023|WC ESP
Alexis Sánchez|CHI|FW|1988|7|170|51|cobreloa:2005-2006,udinese:2006-2011,barcelona:2011-2014,arsenal:2014-2018,manutd:2018-2020,inter:2019-2022,marseille:2022-2023,inter:2023-2024,udinese:2024-2025,sevilla:2025-|COPA ESP ITA
Pierre-Emerick Aubameyang|GAB|FW|1989|14|80|30|milan:2008-2011,saintetienne:2011-2013,dortmund:2013-2018,arsenal:2018-2022,barcelona:2022-2022,chelsea:2022-2023,marseille:2023-2024,alqadsiah:2024-2025,marseille:2025-|
Jens Lehmann|GER|GK|1969|1|61|0|schalke:1988-1998,milan:1998-1999,dortmund:1999-2003,arsenal:2003-2008,stuttgart:2008-2010,arsenal:2011-2011|EL ENG GER
David Seaman|ENG|GK|1963|1|75|0|peterborough:1982-1984,birmingham:1984-1986,qpr:1986-1990,arsenal:1990-2003,mancity:2003-2004|ENG
Eric Cantona|FRA|FW|1966|7|45|20|auxerre:1983-1988,marseille:1988-1991,~montpellier:1989-1990,leeds:1992-1992,manutd:1992-1997|ENG FRA
Ryan Giggs|WAL|MF|1973|11|64|12|manutd:1990-2014|UCL ENG
Paul Scholes|ENG|MF|1974|18|66|14|manutd:1993-2013|UCL ENG
David Beckham|ENG|MF|1975|7|115|17|manutd:1992-2003,~prestonne:1995-1995,realmadrid:2003-2007,lagalaxy:2007-2012,~milan:2009-2010,psg:2013-2013|UCL ENG ESP FRA
Roy Keane|IRL|MF|1971|16|67|9|forest:1990-1993,manutd:1993-2005,celtic:2005-2006|UCL ENG
Gary Neville|ENG|DF|1975|2|85|0|manutd:1992-2011|UCL ENG
Rio Ferdinand|ENG|DF|1978|5|81|3|westham:1995-2000,leeds:2000-2002,manutd:2002-2014,qpr:2014-2015|UCL ENG
Nemanja Vidić|SRB|DF|1981|15|56|2|redstar:2000-2004,spartakmoscow:2004-2006,manutd:2006-2014,inter:2014-2016|UCL ENG
Wayne Rooney|ENG|FW|1985|10|120|53|everton:2002-2004,manutd:2004-2017,everton:2017-2018,dcunited:2018-2020,derby:2020-2021|UCL ENG
Cristiano Ronaldo|POR|FW|1985|7|223|143|sporting:2002-2003,manutd:2003-2009,realmadrid:2009-2018,juventus:2018-2021,manutd:2021-2022,alnassr:2023-|UCL EURO BDO ENG ESP ITA
Peter Schmeichel|DEN|GK|1963|1|129|1|brondby:1987-1991,manutd:1991-1999,sporting:1999-2001,astonvilla:2001-2002,mancity:2002-2003|UCL EURO ENG
Edwin van der Sar|NED|GK|1970|1|130|0|ajax:1990-1999,juventus:1999-2001,fulham:2001-2005,manutd:2005-2011|UCL EL ENG
Ole Gunnar Solskjær|NOR|FW|1973|20|67|23|molde:1995-1996,manutd:1996-2007|UCL ENG
Ruud van Nistelrooy|NED|FW|1976|10|70|35|heerenveen:1997-1998,psv:1998-2001,manutd:2001-2006,realmadrid:2006-2010,hamburg:2010-2011,malaga:2011-2012|ENG ESP
Andy Cole|ENG|FW|1971|9|15|1|arsenal:1989-1992,bristolcity:1992-1993,newcastle:1993-1995,manutd:1995-2001,blackburn:2001-2004,fulham:2004-2005,mancity:2005-2006,portsmouth:2006-2007|UCL ENG
Dwight Yorke|TRI|FW|1971|19|72|19|astonvilla:1989-1998,manutd:1998-2002,blackburn:2002-2004,birmingham:2004-2005,sydneyfc:2005-2006,sunderland:2006-2009|UCL ENG
Bryan Robson|ENG|MF|1957|7|90|26|wba:1974-1981,manutd:1981-1994,middlesbrough:1994-1997|ENG
Michael Carrick|ENG|MF|1981|16|34|0|westham:1999-2004,spurs:2004-2006,manutd:2006-2018|UCL ENG
Park Ji-sung|KOR|MF|1981|13|100|13|kyotosanga:2000-2002,psv:2003-2005,manutd:2005-2012,qpr:2012-2014,~psv:2013-2014|UCL ENG
Carlos Tevez|ARG|FW|1984|32|76|13|boca:2001-2004,corinthians:2005-2006,westham:2006-2007,manutd:2007-2009,mancity:2009-2013,juventus:2013-2015,boca:2015-2016,shanghaishenhua:2017-2017,boca:2018-2021|UCL ENG ITA
Dimitar Berbatov|BUL|FW|1981|9|78|48|cskasofia:1998-2001,leverkusen:2001-2006,spurs:2006-2008,manutd:2008-2012,fulham:2012-2014,monaco:2014-2015,paok:2015-2016|ENG
Patrice Evra|FRA|DF|1981|3|81|0|monaco:2002-2006,manutd:2006-2014,juventus:2014-2017,marseille:2017-2017,westham:2018-2018|UCL ENG ITA
George Best|NIR|FW|1946|7|37|9|manutd:1963-1974,fulham:1976-1977,hibernian:1979-1980|UCL BDO ENG
Bobby Charlton|ENG|FW|1937|9|106|49|manutd:1956-1973,prestonne:1974-1975|UCL WC BDO ENG
Frank Lampard|ENG|MF|1978|8|106|29|westham:1995-2001,~swansea:1995-1996,chelsea:2001-2014,mancity:2014-2015,nycfc:2015-2016|UCL EL ENG
John Terry|ENG|DF|1980|26|78|6|chelsea:1998-2017,~forest:2000-2000,astonvilla:2017-2018|UCL EL ENG
Didier Drogba|CIV|FW|1978|11|105|65|lemans:1998-2002,guingamp:2002-2003,marseille:2003-2004,chelsea:2004-2012,shanghaishenhua:2012-2012,galatasaray:2013-2014,chelsea:2014-2015,montreal:2015-2016|UCL ENG
Petr Čech|CZE|GK|1982|1|124|0|spartaprague:2001-2002,rennes:2002-2004,chelsea:2004-2015,arsenal:2015-2019|UCL EL ENG
Gianfranco Zola|ITA|FW|1966|25|35|10|napoli:1989-1993,parma:1993-1996,chelsea:1996-2003,cagliari:2003-2005|EL ITA
Eden Hazard|BEL|FW|1991|10|126|33|lille:2007-2012,chelsea:2012-2019,realmadrid:2019-2023|UCL EL ENG ESP FRA
Claude Makélélé|FRA|MF|1973|4|71|0|nantes:1991-1997,marseille:1997-1998,celta:1998-2000,realmadrid:2000-2003,chelsea:2003-2008,psg:2008-2011|UCL ENG ESP FRA
Michael Essien|GHA|MF|1982|5|59|9|bastia:2000-2003,lyon:2003-2005,chelsea:2005-2014,~realmadrid:2012-2013,milan:2014-2015|UCL ENG FRA
N'Golo Kanté|FRA|MF|1991|7|62|2|boulogne:2011-2013,caen:2013-2015,leicester:2015-2016,chelsea:2016-2023,alittihad:2023-|UCL EL WC ENG
Fernando Torres|ESP|FW|1984|9|110|38|atletico:2001-2007,liverpool:2007-2011,chelsea:2011-2015,milan:2014-2015,atletico:2015-2018,sagantosu:2018-2019|UCL EL WC EURO
Arjen Robben|NED|FW|1984|10|96|37|groningen:2000-2002,psv:2002-2004,chelsea:2004-2007,realmadrid:2007-2009,bayern:2009-2019,groningen:2020-2021|UCL ENG ESP GER
Diego Costa|ESP|FW|1988|19|24|10|atletico:2007-2014,chelsea:2014-2017,atletico:2018-2020,atleticomineiro:2021-2021,wolves:2022-2023,gremio:2023-2023|EL ENG ESP
Steven Gerrard|ENG|MF|1980|8|114|21|liverpool:1998-2015,lagalaxy:2015-2016|UCL EL
Kenny Dalglish|SCO|FW|1951|7|102|30|celtic:1971-1977,liverpool:1977-1990|UCL ENG
Ian Rush|WAL|FW|1961|9|73|28|chester:1979-1980,liverpool:1980-1987,juventus:1987-1988,liverpool:1988-1996,leeds:1996-1997,newcastle:1997-1998|UCL ENG
Jamie Carragher|ENG|DF|1978|23|38|0|liverpool:1996-2013|UCL EL
Luis Suárez|URU|FW|1987|9|143|69|nacional:2005-2006,groningen:2006-2007,ajax:2007-2011,liverpool:2011-2014,barcelona:2014-2020,atletico:2020-2022,nacional:2022-2022,gremio:2023-2023,intermiami:2024-|UCL COPA ESP|Luis_Suárez
Xabi Alonso|ESP|MF|1981|14|114|16|realsociedad:1999-2004,~eibar:2000-2001,liverpool:2004-2009,realmadrid:2009-2014,bayern:2014-2017|UCL WC EURO ESP GER
Michael Owen|ENG|FW|1979|10|89|40|liverpool:1996-2004,realmadrid:2004-2005,newcastle:2005-2009,manutd:2009-2012,stoke:2012-2013|BDO EL ENG
Robbie Fowler|ENG|FW|1975|9|26|7|liverpool:1993-2001,leeds:2001-2003,mancity:2003-2006,liverpool:2006-2007,cardiff:2007-2008,blackburn:2008-2008|EL
Jordan Henderson|ENG|MF|1990|14|86|3|sunderland:2008-2011,~coventry:2009-2009,liverpool:2011-2023,alettifaq:2023-2024,ajax:2024-2025,brentford:2025-|UCL ENG
Sadio Mané|SEN|FW|1992|10|110|50|metz:2011-2012,salzburg:2012-2014,southampton:2014-2016,liverpool:2016-2022,bayern:2022-2023,alnassr:2023-|UCL AFCON ENG GER
Philippe Coutinho|BRA|MF|1992|10|68|21|inter:2010-2013,~espanyol:2012-2012,liverpool:2013-2018,barcelona:2018-2023,~bayern:2019-2020,astonvilla:2022-2024,vasco:2024-|UCL COPA ESP GER
John Barnes|ENG|MF|1963|10|79|11|watford:1981-1987,liverpool:1987-1997,newcastle:1997-1999,charlton:1999-1999|ENG|John_Barnes_(footballer)
Sergio Agüero|ARG|FW|1988|10|101|41|independiente:2003-2006,atletico:2006-2011,mancity:2011-2021,barcelona:2021-2021|EL COPA ENG
Vincent Kompany|BEL|DF|1986|4|89|4|anderlecht:2003-2006,hamburg:2006-2008,mancity:2008-2019,anderlecht:2019-2020|ENG
David Silva|ESP|MF|1986|21|125|35|valencia:2004-2010,~eibar:2004-2005,~celta:2005-2006,mancity:2010-2020,realsociedad:2020-2023|WC EURO ENG
Yaya Touré|CIV|MF|1983|42|101|19|beveren:2001-2003,olympiacos:2005-2006,monaco:2006-2007,barcelona:2007-2010,mancity:2010-2018,olympiacos:2018-2018|UCL AFCON ENG ESP
Kevin De Bruyne|BEL|MF|1991|17|110|36|genk:2008-2012,chelsea:2012-2014,~werder:2012-2013,wolfsburg:2014-2015,mancity:2015-2025,napoli:2025-|UCL ENG ITA
Joe Hart|ENG|GK|1987|1|75|0|shrewsbury:2004-2006,mancity:2006-2018,~birmingham:2008-2009,~torino:2016-2017,~westham:2017-2018,burnley:2018-2020,spurs:2020-2021,celtic:2021-2024|ENG
Gareth Bale|WAL|FW|1989|11|111|41|southampton:2006-2007,spurs:2007-2013,realmadrid:2013-2022,~spurs:2020-2021,lafc:2022-2023|UCL ESP
Jürgen Klinsmann|GER|FW|1964|18|108|47|stuttgart:1984-1989,inter:1989-1992,monaco:1992-1994,spurs:1994-1995,bayern:1995-1997,sampdoria:1997-1997,spurs:1997-1998|WC EURO EL GER
Gary Lineker|ENG|FW|1960|10|80|48|leicester:1978-1985,everton:1985-1986,barcelona:1986-1989,spurs:1989-1992,nagoya:1993-1994|
Paul Gascoigne|ENG|MF|1967|8|57|10|newcastle:1985-1988,spurs:1988-1992,lazio:1992-1995,rangers:1995-1998,middlesbrough:1998-2000,everton:2000-2002,burnley:2002-2002|
Luka Modrić|CRO|MF|1985|10|194|28|dinamozagreb:2003-2008,spurs:2008-2012,realmadrid:2012-2025,milan:2025-|UCL BDO ESP
Son Heung-min|KOR|FW|1992|7|135|53|hamburg:2010-2013,leverkusen:2013-2015,spurs:2015-2025,lafc:2025-|EL
Christian Eriksen|DEN|MF|1992|10|145|45|ajax:2010-2013,spurs:2013-2020,inter:2020-2021,brentford:2022-2022,manutd:2022-2025,wolfsburg:2025-|ITA
Ledley King|ENG|DF|1980|26|21|2|spurs:1998-2012|
Hugo Lloris|FRA|GK|1986|1|145|0|nice:2005-2008,lyon:2008-2012,spurs:2012-2023,lafc:2024-|WC
Teddy Sheringham|ENG|FW|1966|10|51|11|millwall:1984-1991,forest:1991-1992,spurs:1992-1997,manutd:1997-2001,spurs:2001-2003,portsmouth:2003-2004,westham:2004-2007|UCL ENG
Alan Shearer|ENG|FW|1970|9|63|30|southampton:1988-1992,blackburn:1992-1996,newcastle:1996-2006|ENG
Tim Cahill|AUS|MF|1979|17|108|50|millwall:1997-2004,everton:2004-2012,nyrb:2012-2015,shanghaishenhua:2015-2015,millwall:2018-2018|
Jamie Vardy|ENG|FW|1987|9|26|7|fleetwood:2011-2012,leicester:2012-2025,cremonese:2025-|ENG
Riyad Mahrez|ALG|FW|1991|26|100|33|lehavre:2010-2014,leicester:2014-2018,mancity:2018-2023,alahli:2023-|UCL AFCON ENG
Kasper Schmeichel|DEN|GK|1986|1|100|0|mancity:2005-2009,leeds:2010-2011,leicester:2011-2022,nice:2022-2023,anderlecht:2023-2024,celtic:2024-|ENG
Matt Le Tissier|ENG|MF|1968|7|8|0|southampton:1986-2002|
Paolo Di Canio|ITA|FW|1968|10|0|0|lazio:1985-1990,juventus:1990-1993,napoli:1993-1994,milan:1994-1996,celtic:1996-1997,sheffwed:1997-1999,westham:1999-2003,charlton:2003-2004,lazio:2004-2006|
Lionel Messi|ARG|FW|1987|10|196|115|barcelona:2004-2021,psg:2021-2023,intermiami:2023-|UCL WC COPA BDO ESP FRA
Xavi|ESP|MF|1980|6|133|13|barcelona:1998-2015,alsadd:2015-2019|UCL WC EURO ESP
Andrés Iniesta|ESP|MF|1984|8|131|14|barcelona:2002-2018,visselkobe:2018-2023|UCL WC EURO ESP
Carles Puyol|ESP|DF|1978|5|100|3|barcelona:1999-2014|UCL WC EURO ESP
Gerard Piqué|ESP|DF|1987|3|102|5|manutd:2004-2008,~zaragoza:2006-2007,barcelona:2008-2022|UCL WC EURO ENG ESP
Sergio Busquets|ESP|MF|1988|5|143|2|barcelona:2008-2023,intermiami:2023-2025|UCL WC EURO ESP
Iker Casillas|ESP|GK|1981|1|167|0|realmadrid:1999-2015,porto:2015-2020|UCL WC EURO ESP
Sergio Ramos|ESP|DF|1986|4|180|23|sevilla:2004-2005,realmadrid:2005-2021,psg:2021-2023,sevilla:2023-2024,monterrey:2025-|UCL WC EURO ESP FRA
Raúl|ESP|FW|1977|7|102|44|realmadrid:1994-2010,schalke:2010-2012,alsadd:2012-2014,nycosmos:2014-2015|UCL ESP|Raúl_(footballer)
Zinedine Zidane|FRA|MF|1972|5|108|31|cannes:1989-1992,bordeaux:1992-1996,juventus:1996-2001,realmadrid:2001-2006|UCL WC EURO BDO ESP ITA
Ronaldo Nazário|BRA|FW|1976|9|98|62|cruzeiro:1993-1994,psv:1994-1996,barcelona:1996-1997,inter:1997-2002,realmadrid:2002-2007,milan:2007-2008,corinthians:2009-2011|WC COPA BDO EL ESP|Ronaldo_(Brazilian_footballer)
Ronaldinho|BRA|MF|1980|10|97|33|gremio:1998-2001,psg:2001-2003,barcelona:2003-2008,milan:2008-2011,flamengo:2011-2012,atleticomineiro:2012-2014,fluminense:2015-2015|UCL WC COPA BDO ESP ITA
Rivaldo|BRA|MF|1972|10|74|35|palmeiras:1994-1996,deportivo:1996-1997,barcelona:1997-2002,milan:2002-2004,olympiacos:2004-2007|UCL WC COPA BDO ESP
Luís Figo|POR|MF|1972|7|127|32|sporting:1989-1995,barcelona:1995-2000,realmadrid:2000-2005,inter:2005-2009|UCL BDO ESP ITA
Samuel Eto'o|CMR|FW|1981|9|118|56|realmadrid:1997-2000,mallorca:2000-2004,barcelona:2004-2009,inter:2009-2011,anzhi:2011-2013,chelsea:2013-2014,everton:2014-2015,sampdoria:2015-2015|UCL AFCON ESP ITA
Neymar|BRA|FW|1992|10|128|79|santos:2009-2013,barcelona:2013-2017,psg:2017-2023,alhilal:2023-2025,santos:2025-|UCL ESP FRA
Karim Benzema|FRA|FW|1987|9|97|37|lyon:2004-2009,realmadrid:2009-2023,alittihad:2023-|UCL BDO ESP FRA
Antoine Griezmann|FRA|FW|1991|7|137|44|realsociedad:2009-2014,atletico:2014-2019,barcelona:2019-2021,atletico:2021-|WC EL
David Villa|ESP|FW|1981|7|98|59|sportinggijon:2000-2003,zaragoza:2003-2005,valencia:2005-2010,barcelona:2010-2013,atletico:2013-2014,nycfc:2015-2018,visselkobe:2019-2019|UCL WC EURO ESP
Toni Kroos|GER|MF|1990|8|114|17|bayern:2007-2014,~leverkusen:2009-2010,realmadrid:2014-2024|UCL WC ESP GER
Marcelo|BRA|DF|1988|12|58|6|fluminense:2005-2007,realmadrid:2007-2022,olympiacos:2022-2023,fluminense:2023-2024|UCL ESP|Marcelo_(footballer,_born_1988)
Casemiro|BRA|MF|1992|18|80|8|saopaulo:2010-2013,realmadrid:2013-2022,~porto:2014-2015,manutd:2022-|UCL COPA ESP
Thibaut Courtois|BEL|GK|1992|1|105|0|genk:2009-2011,chelsea:2011-2018,~atletico:2011-2014,realmadrid:2018-|UCL EL ENG ESP
Paolo Maldini|ITA|DF|1968|3|126|7|milan:1984-2009|UCL ITA
Franco Baresi|ITA|DF|1960|6|81|1|milan:1977-1997|UCL WC ITA
Alessandro Del Piero|ITA|FW|1974|10|91|27|padova:1991-1993,juventus:1993-2012,sydneyfc:2012-2014|UCL WC ITA
Francesco Totti|ITA|FW|1976|10|58|9|roma:1992-2017|WC ITA
Andrea Pirlo|ITA|MF|1979|21|116|13|brescia:1995-1998,inter:1998-2001,milan:2001-2011,juventus:2011-2015,nycfc:2015-2017|UCL WC ITA
Gianluigi Buffon|ITA|GK|1978|1|176|0|parma:1995-2001,juventus:2001-2018,psg:2018-2019,juventus:2019-2021,parma:2021-2023|WC EL ITA FRA
Fabio Cannavaro|ITA|DF|1973|5|136|2|napoli:1992-1995,parma:1995-2002,inter:2002-2004,juventus:2004-2006,realmadrid:2006-2009,juventus:2009-2010|WC BDO EL ESP
Roberto Baggio|ITA|FW|1967|10|56|27|vicenza:1982-1985,fiorentina:1985-1990,juventus:1990-1995,milan:1995-1997,bologna:1997-1998,inter:1998-2000,brescia:2000-2004|BDO EL ITA
Alessandro Nesta|ITA|DF|1976|13|78|0|lazio:1993-2002,milan:2002-2012,montreal:2012-2013|UCL WC ITA
Filippo Inzaghi|ITA|FW|1973|9|57|25|parma:1995-1996,atalanta:1996-1997,juventus:1997-2001,milan:2001-2012|UCL WC ITA
Andriy Shevchenko|UKR|FW|1976|7|111|48|dynamokyiv:1994-1999,milan:1999-2006,chelsea:2006-2009,~milan:2008-2009,dynamokyiv:2009-2012|UCL BDO ITA
Kaká|BRA|MF|1982|22|92|29|saopaulo:2001-2003,milan:2003-2009,realmadrid:2009-2013,milan:2013-2014,orlando:2015-2017|UCL WC BDO ESP ITA
Gennaro Gattuso|ITA|MF|1978|8|73|1|perugia:1995-1997,rangers:1997-1998,salernitana:1998-1999,milan:1999-2012|UCL WC ITA
Clarence Seedorf|NED|MF|1976|10|87|11|ajax:1992-1995,sampdoria:1995-1996,realmadrid:1996-2000,inter:2000-2002,milan:2002-2012,botafogo:2012-2014|UCL ESP ITA
Marco van Basten|NED|FW|1964|9|58|24|ajax:1981-1987,milan:1987-1995|UCL EURO BDO ITA
Ruud Gullit|NED|MF|1962|10|66|17|haarlem:1979-1982,feyenoord:1982-1985,psv:1985-1987,milan:1987-1993,sampdoria:1993-1995,chelsea:1995-1998|UCL EURO BDO ITA
Zlatan Ibrahimović|SWE|FW|1981|10|122|62|malmo:1999-2001,ajax:2001-2004,juventus:2004-2006,inter:2006-2009,barcelona:2009-2011,milan:2010-2012,psg:2012-2016,manutd:2016-2018,lagalaxy:2018-2019,milan:2020-2023|EL ESP FRA ITA
Javier Zanetti|ARG|DF|1973|4|143|5|banfield:1993-1995,inter:1995-2014|UCL EL ITA
Diego Maradona|ARG|MF|1960|10|91|34|argentinosjuniors:1976-1981,boca:1981-1982,barcelona:1982-1984,napoli:1984-1991,sevilla:1992-1993,newells:1993-1993,boca:1995-1997|WC EL ITA
Gabriel Batistuta|ARG|FW|1969|9|77|56|newells:1988-1989,riverplate:1989-1990,boca:1990-1991,fiorentina:1991-2000,roma:2000-2003,~inter:2003-2003,alarabi:2003-2005|COPA ITA
Giorgio Chiellini|ITA|DF|1984|3|117|8|livorno:2000-2004,fiorentina:2004-2005,juventus:2005-2022,lafc:2022-2023|EURO ITA
Daniele De Rossi|ITA|MF|1983|16|117|21|roma:2001-2019,boca:2019-2020|WC
Edinson Cavani|URU|FW|1987|21|136|58|danubio:2005-2007,palermo:2007-2010,napoli:2010-2013,psg:2013-2020,manutd:2020-2022,valencia:2022-2023,boca:2023-|COPA FRA
Gonzalo Higuaín|ARG|FW|1987|9|75|31|riverplate:2005-2006,realmadrid:2007-2013,napoli:2013-2016,juventus:2016-2020,~milan:2018-2018,~chelsea:2019-2019,intermiami:2020-2022|ESP ITA
Franz Beckenbauer|GER|DF|1945|5|103|14|bayern:1964-1977,nycosmos:1977-1980,hamburg:1980-1982,nycosmos:1983-1983|UCL WC EURO BDO GER
Gerd Müller|GER|FW|1945|9|62|68|bayern:1964-1979,fortlauderdale:1979-1981|UCL WC EURO BDO GER
Lothar Matthäus|GER|MF|1961|10|150|23|gladbach:1979-1984,bayern:1984-1988,inter:1988-1992,bayern:1992-2000,nymetrostars:2000-2000|WC EURO BDO EL GER ITA
Oliver Kahn|GER|GK|1969|1|86|0|karlsruhe:1987-1994,bayern:1994-2008|UCL EL GER
Michael Ballack|GER|MF|1976|13|98|42|chemnitz:1995-1997,kaiserslautern:1997-1999,leverkusen:1999-2002,bayern:2002-2006,chelsea:2006-2010,leverkusen:2010-2012|ENG GER
Miroslav Klose|GER|FW|1978|11|137|71|kaiserslautern:1999-2004,werder:2004-2007,bayern:2007-2011,lazio:2011-2016|WC GER
Philipp Lahm|GER|DF|1983|21|113|5|bayern:2002-2017,~stuttgart:2003-2005|UCL WC GER
Bastian Schweinsteiger|GER|MF|1984|7|121|24|bayern:2002-2015,manutd:2015-2017,chicagofire:2017-2019|UCL WC GER
Thomas Müller|GER|FW|1989|25|131|45|bayern:2008-2025,vancouver:2025-|UCL WC GER
Manuel Neuer|GER|GK|1986|1|124|0|schalke:2006-2011,bayern:2011-|UCL WC GER
Robert Lewandowski|POL|FW|1988|9|160|88|znicz:2006-2008,lechpoznan:2008-2010,dortmund:2010-2014,bayern:2014-2022,barcelona:2022-|UCL ESP GER
Marco Reus|GER|FW|1989|11|48|15|gladbach:2009-2012,dortmund:2012-2024,lagalaxy:2024-|
Mats Hummels|GER|DF|1988|5|78|5|bayern:2007-2008,dortmund:2008-2016,bayern:2016-2019,dortmund:2019-2024,roma:2024-2025|WC GER
Michel Platini|FRA|MF|1955|10|72|41|nancy:1972-1979,saintetienne:1979-1982,juventus:1982-1987|UCL EURO BDO FRA ITA
Jean-Pierre Papin|FRA|FW|1963|9|54|30|brugge:1985-1986,marseille:1986-1992,milan:1992-1994,bayern:1994-1996,bordeaux:1996-1998|BDO EL FRA ITA
Franck Ribéry|FRA|MF|1983|7|81|16|metz:2004-2005,galatasaray:2005-2005,marseille:2005-2007,bayern:2007-2019,fiorentina:2019-2021,salernitana:2021-2022|UCL GER
Marcel Desailly|FRA|DF|1968|8|116|3|nantes:1986-1992,marseille:1992-1993,milan:1993-1998,chelsea:1998-2004,algharafa:2004-2006|UCL WC EURO ITA
Lilian Thuram|FRA|DF|1972|15|142|2|monaco:1991-1996,parma:1996-2001,juventus:2001-2006,barcelona:2006-2008|WC EURO EL ITA
Didier Deschamps|FRA|MF|1968|7|103|4|nantes:1985-1989,marseille:1989-1994,juventus:1994-1999,chelsea:1999-2000,valencia:2000-2001|UCL WC EURO FRA ITA
Nicolas Anelka|FRA|FW|1979|39|69|14|psg:1995-1997,arsenal:1997-1999,realmadrid:1999-2000,psg:2000-2002,~liverpool:2001-2002,mancity:2002-2005,fenerbahce:2005-2006,bolton:2006-2008,chelsea:2008-2012,shanghaishenhua:2012-2012,juventus:2013-2013,wba:2013-2014|UCL EURO ENG
Paul Pogba|FRA|MF|1993|6|91|11|manutd:2011-2012,juventus:2012-2016,manutd:2016-2022,juventus:2022-2024,monaco:2025-|WC EL ITA
Olivier Giroud|FRA|FW|1986|9|137|57|grenoble:2005-2008,tours:2008-2010,montpellier:2010-2012,arsenal:2012-2018,chelsea:2018-2021,milan:2021-2024,lafc:2024-2025,lille:2025-|UCL EL WC FRA ITA
Raphaël Varane|FRA|DF|1993|4|93|5|lens:2010-2011,realmadrid:2011-2021,manutd:2021-2024,como:2024-2024|UCL WC ESP
Johan Cruyff|NED|FW|1947|14|48|33|ajax:1964-1973,barcelona:1973-1978,levante:1981-1981,ajax:1981-1983,feyenoord:1983-1984|UCL BDO ESP
Wesley Sneijder|NED|MF|1984|10|134|31|ajax:2002-2007,realmadrid:2007-2009,inter:2009-2013,galatasaray:2013-2017,nice:2017-2018,algharafa:2018-2019|UCL ESP ITA
Edgar Davids|NED|MF|1973|8|74|6|ajax:1991-1996,milan:1996-1997,juventus:1997-2004,barcelona:2004-2004,inter:2004-2005,spurs:2005-2007,ajax:2007-2008,palace:2010-2010|UCL ITA
Patrick Kluivert|NED|FW|1976|9|79|40|ajax:1994-1997,milan:1997-1998,barcelona:1998-2004,newcastle:2004-2005,valencia:2005-2006,psv:2006-2007,lille:2007-2008|UCL ESP
Jaap Stam|NED|DF|1972|6|67|3|psv:1996-1998,manutd:1998-2001,lazio:2001-2004,milan:2004-2006,ajax:2006-2007|UCL ENG
Eusébio|POR|FW|1942|10|64|41|benfica:1960-1975|UCL BDO
Rui Costa|POR|MF|1972|10|94|26|benfica:1990-1994,fiorentina:1994-2001,milan:2001-2006,benfica:2006-2008|UCL ITA
Deco|POR|MF|1977|20|75|5|porto:1999-2004,barcelona:2004-2008,chelsea:2008-2010,fluminense:2010-2013|UCL EL ENG ESP
Pepe|POR|DF|1983|3|141|8|maritimo:2001-2004,porto:2004-2007,realmadrid:2007-2017,besiktas:2017-2019,porto:2019-2024|UCL EURO ESP|Pepe_(footballer,_born_1983)
Hristo Stoichkov|BUL|FW|1966|8|83|37|cskasofia:1985-1990,barcelona:1990-1995,parma:1995-1996,barcelona:1996-1998|UCL BDO ESP
George Weah|LBR|FW|1966|14|75|18|monaco:1988-1992,psg:1992-1995,milan:1995-2000,chelsea:2000-2000,mancity:2000-2000,marseille:2000-2001|BDO ITA
Pavel Nedvěd|CZE|MF|1972|11|91|18|spartaprague:1992-1996,lazio:1996-2001,juventus:2001-2009|BDO ITA
Michael Laudrup|DEN|MF|1964|10|104|37|brondby:1982-1983,lazio:1983-1985,juventus:1985-1989,barcelona:1989-1994,realmadrid:1994-1996,visselkobe:1996-1997,ajax:1997-1998|UCL ESP ITA
Gheorghe Hagi|ROU|MF|1965|10|124|35|steaua:1987-1990,realmadrid:1990-1992,brescia:1992-1994,barcelona:1994-1996,galatasaray:1996-2001|EL
Davor Šuker|CRO|FW|1968|9|69|45|sevilla:1991-1996,realmadrid:1996-1999,arsenal:1999-2000,westham:2000-2001|UCL ESP
Henrik Larsson|SWE|FW|1971|7|106|37|feyenoord:1993-1997,celtic:1997-2004,barcelona:2004-2006,~manutd:2007-2007|UCL ESP
Roberto Carlos|BRA|DF|1973|6|125|11|palmeiras:1993-1995,inter:1995-1996,realmadrid:1996-2007,fenerbahce:2007-2009,corinthians:2010-2011,anzhi:2011-2012|UCL WC COPA ESP
Cafu|BRA|DF|1970|2|142|5|saopaulo:1989-1995,zaragoza:1995-1995,palmeiras:1995-1997,roma:1997-2003,milan:2003-2008|UCL WC COPA ITA
Peter Crouch|ENG|FW|1981|21|42|22|qpr:2000-2001,portsmouth:2001-2002,astonvilla:2002-2004,southampton:2004-2005,liverpool:2005-2008,portsmouth:2008-2009,spurs:2009-2011,stoke:2011-2019,burnley:2019-2019|
Emile Heskey|ENG|FW|1978|9|62|7|leicester:1995-2000,liverpool:2000-2004,birmingham:2004-2006,wigan:2006-2009,astonvilla:2009-2012,bolton:2014-2016|EL
Jermain Defoe|ENG|FW|1982|18|57|20|westham:1999-2004,spurs:2004-2008,portsmouth:2008-2009,spurs:2009-2014,toronto:2014-2015,sunderland:2015-2017,bournemouth:2017-2019,rangers:2019-2021|
Theo Walcott|ENG|FW|1989|14|47|8|southampton:2005-2006,arsenal:2006-2018,everton:2018-2021,southampton:2021-2023|
Aaron Ramsey|WAL|MF|1990|10|86|21|cardiff:2006-2008,arsenal:2008-2019,juventus:2019-2022,~rangers:2022-2022,nice:2022-2023,cardiff:2023-2025|ITA
Robbie Keane|IRL|FW|1980|10|146|68|wolves:1997-1999,coventry:1999-2000,inter:2000-2001,leeds:2001-2002,spurs:2002-2008,liverpool:2008-2009,spurs:2009-2011,lagalaxy:2011-2016|
Shay Given|IRL|GK|1976|1|134|0|blackburn:1994-1997,newcastle:1997-2009,mancity:2009-2011,astonvilla:2011-2015,stoke:2015-2017|
Erling Haaland|NOR|FW|2000|9|48|55|molde:2017-2019,salzburg:2019-2020,dortmund:2020-2022,mancity:2022-|UCL ENG
Kylian Mbappé|FRA|FW|1998|10|95|55|monaco:2015-2017,psg:2017-2024,realmadrid:2024-|WC FRA
Harry Kane|ENG|FW|1993|9|112|78|spurs:2009-2023,~orient:2011-2011,~millwall:2012-2012,~norwich:2012-2013,~leicester:2013-2013,bayern:2023-|GER
Jude Bellingham|ENG|MF|2003|5|45|6|birmingham:2019-2020,dortmund:2020-2023,realmadrid:2023-|UCL ESP
Vinícius Júnior|BRA|FW|2000|7|45|8|flamengo:2017-2018,realmadrid:2018-|UCL ESP
Mohamed Salah|EGY|FW|1992|11|110|62|elmokawloon:2010-2012,basel:2012-2014,chelsea:2014-2016,~fiorentina:2015-2015,roma:2015-2017,liverpool:2017-|UCL ENG
Virgil van Dijk|NED|DF|1991|4|85|10|groningen:2011-2013,celtic:2013-2015,southampton:2015-2018,liverpool:2018-|UCL ENG
Bukayo Saka|ENG|FW|2001|7|45|13|arsenal:2018-|
Declan Rice|ENG|MF|1999|41|70|6|westham:2017-2023,arsenal:2023-|
Martin Ødegaard|NOR|MF|1998|8|65|5|stromsgodset:2014-2015,realmadrid:2015-2021,~realsociedad:2019-2020,arsenal:2021-|
William Saliba|FRA|DF|2001|2|30|0|saintetienne:2018-2019,arsenal:2019-,~marseille:2021-2022|
Viktor Gyökeres|SWE|FW|1998|14|30|18|brighton:2018-2021,coventry:2021-2023,sporting:2023-2025,arsenal:2025-|
Phil Foden|ENG|MF|2000|47|45|5|mancity:2017-|UCL ENG
Rodri|ESP|MF|1996|16|60|4|villarreal:2015-2018,atletico:2018-2019,mancity:2019-|UCL EURO BDO ENG|Rodri_(footballer,_born_1996)
Bernardo Silva|POR|MF|1994|20|100|13|benfica:2013-2014,monaco:2014-2017,mancity:2017-|UCL ENG FRA
Rúben Dias|POR|DF|1997|3|70|3|benfica:2017-2020,mancity:2020-|UCL ENG
Jack Grealish|ENG|MF|1995|10|40|2|astonvilla:2012-2021,mancity:2021-,~everton:2025-|UCL ENG
Bruno Fernandes|POR|MF|1994|8|80|26|udinese:2013-2016,sampdoria:2016-2017,sporting:2017-2020,manutd:2020-|
Marcus Rashford|ENG|FW|1997|10|62|17|manutd:2015-,~astonvilla:2025-2025,~barcelona:2025-|
Cole Palmer|ENG|MF|2002|20|10|2|mancity:2020-2023,chelsea:2023-|
Enzo Fernández|ARG|MF|2001|8|35|3|riverplate:2019-2022,benfica:2022-2023,chelsea:2023-|WC COPA
Moisés Caicedo|ECU|MF|2001|25|50|3|independientedelvalle:2019-2021,brighton:2021-2023,chelsea:2023-|
Alexander Isak|SWE|FW|1999|14|55|16|aik:2016-2017,dortmund:2017-2019,realsociedad:2019-2022,newcastle:2022-2025,liverpool:2025-|
Florian Wirtz|GER|MF|2003|7|35|7|leverkusen:2020-2025,liverpool:2025-|GER
Trent Alexander-Arnold|ENG|DF|1998|66|35|4|liverpool:2016-2025,realmadrid:2025-|UCL ENG
Alisson|BRA|GK|1992|1|70|0|internacional:2013-2016,roma:2016-2018,liverpool:2018-|UCL COPA ENG|Alisson_Becker
Bruno Guimarães|BRA|MF|1997|39|30|2|athleticopr:2017-2020,lyon:2020-2022,newcastle:2022-|
Ollie Watkins|ENG|FW|1995|11|20|6|exeter:2014-2017,brentford:2017-2020,astonvilla:2020-|
Emiliano Martínez|ARG|GK|1992|23|50|0|arsenal:2012-2020,astonvilla:2020-|WC COPA|Emiliano_Martínez
Bryan Mbeumo|CMR|FW|1999|19|20|3|troyes:2017-2019,brentford:2019-2025,manutd:2025-|
Matheus Cunha|BRA|FW|1999|10|15|2|sion:2017-2018,leipzig:2018-2021,~herthabsc:2020-2021,atletico:2021-2023,wolves:2023-2025,manutd:2025-|
Benjamin Šeško|SVN|FW|2003|30|45|17|salzburg:2021-2023,leipzig:2023-2025,manutd:2025-|
Eberechi Eze|ENG|MF|1998|10|10|1|qpr:2016-2020,palace:2020-2025,arsenal:2025-|
Dominik Szoboszlai|HUN|MF|2000|8|50|14|salzburg:2018-2021,leipzig:2021-2023,liverpool:2023-|ENG
Kai Havertz|GER|FW|1999|29|55|20|leverkusen:2016-2020,chelsea:2020-2023,arsenal:2023-|UCL
Jamal Musiala|GER|MF|2003|10|40|7|bayern:2020-|GER
Pedri|ESP|MF|2002|8|35|4|laspalmas:2019-2020,barcelona:2020-|EURO ESP
Lamine Yamal|ESP|FW|2007|10|25|6|barcelona:2023-|EURO ESP
Raphinha|BRA|FW|1996|11|35|10|sporting:2016-2018,rennes:2018-2020,leeds:2020-2022,barcelona:2022-|ESP|Raphinha
Frenkie de Jong|NED|MF|1997|21|60|2|ajax:2016-2019,barcelona:2019-|ESP
Federico Valverde|URU|MF|1998|8|70|6|penarol:2015-2016,realmadrid:2016-,~deportivo:2017-2018|UCL ESP
Jan Oblak|SVN|GK|1993|13|80|0|olimpija:2009-2010,benfica:2010-2014,atletico:2014-|EL ESP
Julián Álvarez|ARG|FW|2000|19|45|13|riverplate:2018-2022,mancity:2022-2024,atletico:2024-|UCL WC COPA ENG
Lautaro Martínez|ARG|FW|1997|10|70|32|racing:2015-2018,inter:2018-|WC COPA ITA
Nicolò Barella|ITA|MF|1997|23|65|10|cagliari:2015-2019,inter:2019-|EURO ITA
Victor Osimhen|NGA|FW|1998|9|45|30|wolfsburg:2017-2019,~charleroi:2018-2019,lille:2019-2020,napoli:2020-2025,galatasaray:2024-|ITA
Khvicha Kvaratskhelia|GEO|FW|2001|7|45|18|dinamotbilisi:2017-2019,rubinkazan:2019-2022,napoli:2022-2025,psg:2025-|UCL ITA
Ousmane Dembélé|FRA|FW|1997|10|55|6|rennes:2015-2016,dortmund:2016-2017,barcelona:2017-2023,psg:2023-|UCL WC BDO ESP FRA
Achraf Hakimi|MAR|DF|1998|2|85|10|realmadrid:2016-2020,~dortmund:2018-2020,inter:2020-2021,psg:2021-|UCL ITA FRA
Gianluigi Donnarumma|ITA|GK|1999|1|75|0|milan:2015-2021,psg:2021-2025,mancity:2025-|UCL EURO FRA
Vitinha|POR|MF|2000|17|25|1|porto:2018-2022,~wolves:2020-2021,psg:2022-|UCL FRA|Vitinha_(footballer,_born_2000)
Joško Gvardiol|CRO|DF|2002|24|40|5|dinamozagreb:2019-2021,leipzig:2021-2023,mancity:2023-|ENG
Leroy Sané|GER|FW|1996|19|70|14|schalke:2014-2016,mancity:2016-2020,bayern:2020-2025,galatasaray:2025-|ENG GER
Joshua Kimmich|GER|MF|1995|6|100|8|leipzig:2013-2015,bayern:2015-|UCL GER
Michael Olise|FRA|FW|2001|17|10|2|reading:2019-2021,palace:2021-2024,bayern:2024-|GER
Harry Maguire|ENG|DF|1993|5|65|7|sheffutd:2011-2014,hull:2014-2017,leicester:2017-2019,manutd:2019-|
Jordan Pickford|ENG|GK|1994|1|75|0|sunderland:2011-2017,everton:2017-|
Jarrod Bowen|ENG|FW|1996|20|15|1|hull:2014-2020,westham:2020-|
Alexis Mac Allister|ARG|MF|1998|10|40|4|argentinosjuniors:2016-2019,brighton:2019-2023,~boca:2019-2020,liverpool:2023-|WC COPA ENG
Luis Díaz|COL|FW|1997|7|60|16|juniorbarranquilla:2017-2019,porto:2019-2022,liverpool:2022-2025,bayern:2025-|ENG|Luis_Díaz_(Colombian_footballer)
Darwin Núñez|URU|FW|1999|9|35|13|penarol:2017-2019,almeria:2019-2020,benfica:2020-2022,liverpool:2022-2025,alhilal:2025-|ENG
Hugo Ekitiké|FRA|FW|2002|22|5|1|reims:2020-2022,psg:2022-2024,frankfurt:2024-2025,liverpool:2025-|
Dušan Vlahović|SRB|FW|2000|9|35|13|partizan:2016-2018,fiorentina:2018-2022,juventus:2022-|
Rafael Leão|POR|FW|1999|10|35|5|sporting:2017-2018,lille:2018-2019,milan:2019-|ITA
Theo Hernández|FRA|DF|1997|19|35|2|atletico:2016-2017,realmadrid:2017-2019,milan:2019-2025,alhilal:2025-|ITA
Paulo Dybala|ARG|FW|1993|21|40|4|instituto:2011-2012,palermo:2012-2015,juventus:2015-2022,roma:2022-|WC ITA
Ángel Di María|ARG|MF|1988|11|145|31|rosariocentral:2005-2007,benfica:2007-2010,realmadrid:2010-2014,manutd:2014-2015,psg:2015-2022,juventus:2022-2023,benfica:2023-2025,rosariocentral:2025-|UCL WC COPA ESP FRA
Mason Mount|ENG|MF|1999|7|36|5|chelsea:2017-2023,~vitesse:2017-2018,~derby:2018-2019,manutd:2023-|UCL
Raheem Sterling|ENG|FW|1994|7|82|20|liverpool:2012-2015,mancity:2015-2022,chelsea:2022-,~arsenal:2024-2025|ENG
Romelu Lukaku|BEL|FW|1993|9|120|89|anderlecht:2009-2011,chelsea:2011-2014,~wba:2012-2013,everton:2013-2017,manutd:2017-2019,inter:2019-2021,chelsea:2021-2023,~inter:2022-2023,~roma:2023-2024,napoli:2024-|ITA
Ilkay Gündoğan|GER|MF|1990|8|82|19|nurnberg:2009-2011,dortmund:2011-2016,mancity:2016-2023,barcelona:2023-2024,mancity:2024-2025,galatasaray:2025-|UCL ENG GER
Kyle Walker|ENG|DF|1990|2|93|1|sheffutd:2008-2009,spurs:2009-2017,mancity:2017-2025,~milan:2025-2025,burnley:2025-|UCL ENG
Jadon Sancho|ENG|FW|2000|25|23|3|dortmund:2017-2021,manutd:2021-,~dortmund:2024-2024,~chelsea:2024-2025,~astonvilla:2025-|
Nico Williams|ESP|FW|2002|10|30|5|athletic:2021-|EURO
Dani Olmo|ESP|MF|1998|20|45|14|dinamozagreb:2014-2020,leipzig:2020-2024,barcelona:2024-|EURO ESP
Granit Xhaka|SUI|MF|1992|34|140|14|basel:2010-2012,gladbach:2012-2016,arsenal:2016-2023,leverkusen:2023-2025,sunderland:2025-|GER
Alphonso Davies|CAN|DF|2000|19|55|15|vancouver:2016-2018,bayern:2019-|UCL GER
Christian Pulisic|USA|FW|1998|10|80|32|dortmund:2016-2019,chelsea:2019-2023,milan:2023-|UCL
Martín Zubimendi|ESP|MF|1999|36|20|3|realsociedad:2019-2025,arsenal:2025-|EURO
Marc Cucurella|ESP|DF|1998|3|15|1|getafe:2020-2021,brighton:2021-2022,chelsea:2022-|EURO
Andrew Robertson|SCO|DF|1994|26|85|4|queenspark:2012-2013,dundeeutd:2013-2014,hull:2014-2017,liverpool:2017-|UCL ENG|Andrew_Robertson_(footballer)
Scott McTominay|SCO|MF|1996|8|65|13|manutd:2017-2024,napoli:2024-|ITA
John McGinn|SCO|MF|1994|7|80|20|stmirren:2012-2015,hibernian:2015-2018,astonvilla:2018-|
Antonio Rüdiger|GER|DF|1993|22|75|3|stuttgart:2011-2015,roma:2015-2017,chelsea:2017-2022,realmadrid:2022-|UCL ESP
Bruno Alves|POR|DF|1981|2|96|11|porto:2005-2010,zenit:2010-2013,fenerbahce:2013-2016,cagliari:2016-2017,rangers:2017-2018,parma:2018-2020|EURO
Federico Chiesa|ITA|FW|1997|22|50|7|fiorentina:2016-2020,juventus:2020-2024,liverpool:2024-|EURO ENG
Gabriel Jesus|BRA|FW|1997|9|65|19|palmeiras:2015-2016,mancity:2017-2022,arsenal:2022-|COPA ENG
Gabriel Martinelli|BRA|FW|2001|11|20|3|ituano:2018-2019,arsenal:2019-|
Bernd Leno|GER|GK|1992|1|9|0|leverkusen:2011-2018,arsenal:2018-2022,fulham:2022-|
Aleksandar Mitrović|SRB|FW|1994|9|100|60|partizan:2011-2013,anderlecht:2013-2015,newcastle:2015-2018,fulham:2018-2023,alhilal:2023-2025,alrayyan:2025-|
Wilfried Zaha|CIV|FW|1992|11|35|6|palace:2010-2013,manutd:2013-2015,palace:2015-2023,galatasaray:2023-|
James Maddison|ENG|MF|1996|10|7|0|coventry:2013-2016,norwich:2016-2018,leicester:2018-2023,spurs:2023-|EL
Dejan Kulusevski|SWE|FW|2000|21|50|8|atalanta:2016-2020,~parma:2019-2020,juventus:2020-2023,spurs:2022-|EL
Cristian Romero|ARG|DF|1998|17|50|4|belgrano:2016-2018,genoa:2018-2019,juventus:2019-2021,~atalanta:2020-2021,spurs:2021-|WC COPA EL|Cristian_Romero
Micky van de Ven|NED|DF|2001|37|15|1|volendam:2019-2021,wolfsburg:2021-2023,spurs:2023-|EL
Pedro Porro|ESP|DF|1999|23|10|1|girona:2018-2019,mancity:2019-2020,sporting:2020-2023,spurs:2023-|EL
Mikel Arteta|ESP|MF|1982|8|0|0|barcelona:1999-2002,~psg:2000-2002,rangers:2002-2004,realsociedad:2004-2005,everton:2005-2011,arsenal:2011-2016|
Tim Howard|USA|GK|1979|24|121|0|nyrb:1998-2003,manutd:2003-2007,everton:2006-2016,colorado:2016-2019|
Leighton Baines|ENG|DF|1984|3|30|1|wigan:2002-2007,everton:2007-2020|
Seamus Coleman|IRL|DF|1988|23|74|1|sligorovers:2006-2009,everton:2009-|
Dominic Calvert-Lewin|ENG|FW|1997|9|11|4|sheffutd:2014-2016,everton:2016-2025,leeds:2025-|
Kieran Trippier|ENG|DF|1990|12|54|1|mancity:2007-2011,burnley:2011-2015,spurs:2015-2019,atletico:2019-2022,newcastle:2022-|ESP
Sandro Tonali|ITA|MF|2000|8|25|1|brescia:2017-2020,milan:2020-2023,newcastle:2023-|ITA
Anthony Gordon|ENG|FW|2001|10|10|1|everton:2017-2023,newcastle:2023-|
Nick Pope|ENG|GK|1992|22|10|0|charlton:2011-2016,burnley:2016-2022,newcastle:2022-|
Callum Wilson|ENG|FW|1992|9|4|1|coventry:2010-2014,bournemouth:2014-2020,newcastle:2020-2025,westham:2025-|
Yoane Wissa|COD|FW|1996|11|30|8|laval:2016-2019,lorient:2019-2021,brentford:2021-2025,newcastle:2025-|
Ivan Toney|ENG|FW|1996|17|7|1|northampton:2012-2015,newcastle:2015-2018,peterborough:2018-2020,brentford:2020-2024,alahli:2024-|
Morgan Gibbs-White|ENG|MF|2000|10|3|0|wolves:2017-2022,~sheffutd:2021-2022,forest:2022-|
Chris Wood|NZL|FW|1991|11|80|45|wba:2009-2013,leicester:2013-2015,leeds:2015-2017,burnley:2017-2022,newcastle:2022-2023,forest:2023-|
Murillo|BRA|DF|2002|5|0|0|corinthians:2021-2023,forest:2023-|Murillo_(footballer,_born_2002)
Rúben Neves|POR|MF|1997|8|60|1|porto:2014-2017,wolves:2017-2023,alhilal:2023-|
Raúl Jiménez|MEX|FW|1991|9|110|40|america:2011-2014,atletico:2014-2015,benfica:2015-2019,wolves:2019-2023,fulham:2023-|
Pedro Neto|POR|FW|2000|7|20|3|braga:2017-2017,lazio:2017-2019,wolves:2019-2024,chelsea:2024-|
Jorginho|ITA|MF|1991|5|57|5|verona:2010-2014,napoli:2014-2018,chelsea:2018-2023,arsenal:2023-2025,flamengo:2025-|UCL EL EURO|Jorginho_(footballer,_born_1991)
Marc Guéhi|ENG|DF|2000|6|25|1|chelsea:2019-2021,~swansea:2020-2021,palace:2021-|
Jean-Philippe Mateta|FRA|FW|1997|14|2|1|lyon:2015-2016,lehavre:2017-2018,mainz:2018-2022,palace:2021-|
Dean Henderson|ENG|GK|1997|1|3|0|manutd:2015-2023,~sheffutd:2018-2020,~forest:2022-2023,palace:2023-|
Bobby Zamora|ENG|FW|1981|25|2|0|brighton:2000-2003,spurs:2003-2004,westham:2004-2008,fulham:2008-2012,qpr:2012-2015|
Clint Dempsey|USA|MF|1983|23|141|57|newengland:2004-2006,fulham:2007-2012,spurs:2012-2013,seattle:2013-2018|
Roberto Firmino|BRA|FW|1991|9|55|17|figueirense:2009-2010,hoffenheim:2011-2015,liverpool:2015-2023,alahli:2023-2025,alsadd:2025-|UCL COPA ENG
Fabinho|BRA|MF|1993|3|30|0|monaco:2013-2018,liverpool:2018-2023,alittihad:2023-|UCL ENG FRA|Fabinho_(footballer,_born_1993)
Georginio Wijnaldum|NED|MF|1990|5|90|27|feyenoord:2007-2011,psv:2011-2015,newcastle:2015-2016,liverpool:2016-2021,psg:2021-2023,alettifaq:2023-2025|UCL ENG
Joël Matip|CMR|DF|1991|32|27|1|schalke:2009-2016,liverpool:2016-2024|UCL ENG
Sami Hyypiä|FIN|DF|1973|4|105|5|mypa:1992-1995,willemii:1995-1999,liverpool:1999-2009,leverkusen:2009-2011|UCL EL
Dietmar Hamann|GER|MF|1973|16|59|5|bayern:1993-1998,newcastle:1998-1999,liverpool:1999-2006,mancity:2006-2009|UCL EL GER
Jerzy Dudek|POL|GK|1973|1|60|0|feyenoord:1996-2001,liverpool:2001-2007,realmadrid:2007-2011|UCL
Javier Mascherano|ARG|MF|1984|14|147|3|riverplate:2003-2005,corinthians:2005-2006,westham:2006-2007,liverpool:2007-2010,barcelona:2010-2018,hebeifortune:2018-2019,estudiantes:2019-2020|UCL ESP
Dani Alves|BRA|DF|1983|2|126|8|bahia:2001-2002,sevilla:2002-2008,barcelona:2008-2016,juventus:2016-2017,psg:2017-2019,saopaulo:2019-2021,barcelona:2021-2022,pumas:2022-2023|UCL EL COPA ESP ITA FRA
Víctor Valdés|ESP|GK|1982|1|20|0|barcelona:2002-2014,manutd:2015-2016,standardliege:2016-2016,middlesbrough:2016-2017|UCL WC EURO ESP
Pedro Rodríguez|ESP|FW|1987|17|65|17|barcelona:2007-2015,chelsea:2015-2020,roma:2020-2021,lazio:2021-|UCL EL WC EURO ENG ESP|Pedro_(footballer,_born_1987)
Éric Abidal|FRA|DF|1979|22|67|0|monaco:2000-2002,lille:2002-2004,lyon:2004-2007,barcelona:2007-2013,monaco:2013-2014,olympiacos:2014-2014|UCL ESP FRA
Joan Capdevila|ESP|DF|1978|11|60|4|espanyol:1998-2000,atletico:1999-2000,deportivo:2000-2007,villarreal:2007-2011,benfica:2011-2012,espanyol:2012-2013|WC EURO ESP
`;
