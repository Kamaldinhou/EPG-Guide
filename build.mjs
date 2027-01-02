// Scorio TV combined EPG builder (GitHub Actions, Node 20, no dependencies)
// One XMLTV guide filtered to Kamal's Scorio TV playlist IDs only.
// Modified guides are fetched as-is from their live links (never rebuilt).
// German/Austrian (+ supplements, incl. Polish) from free-epg.de;
// Slovenia from Rytec SVN (free-epg.de si file is stale, Sept 2026);
// other countries from EPGShare01. Polish source IDs are aliased back
// to the playlist IDs (see ALIASES).
import { writeFileSync } from "node:fs";
import { gzipSync, gunzipSync } from "node:zlib";
import { execFileSync } from "node:child_process";

const IDS = new Set(["#Vamos.es", "15dfb8d87e3ee7ebe4d4476d1d19eaae.teams", "20.it", "360.tr", "430106", "445700", "465006", "480054", "480057", "4k_DIGITAL_Mono_AR.bein", "4seven.uk", "8e0bb4b7ca7c5ea1af52427462297f38", "9e545e4543ef52bda9d68842fb583f19", ":ŠPORT.HD.sk", "A.HABER.tr", "A.SPOR.tr", "A2.tr", "ACC.Digital.Network.us2.teams", "ACC.Network.us2.teams", "ATV.tr", "AflamTV.ma", "AlAoula.ma", "AlMaghribia.ma", "Alkass_10_AR.bein", "Alkass_1_AR.bein", "Alkass_2_AR.bein", "Alkass_3_AR.bein", "Alkass_4_AR.bein", "Alkass_5_AR.bein", "Alkass_6_AR.bein", "Alkass_7_AR.bein", "Alkass_8_AR.bein", "Alkass_9_AR.bein", "Altitude.Sports.us2.teams", "Antena.3.es", "Arena.Adrenalin.rs", "Arena.Esport.HD.(RS).rs", "Arena.Fight.HD.(RS).rs", "Arena.PREMIUM.1.rs", "Arena.PREMIUM.2.rs", "Arena.PREMIUM.3.rs", "Arena.PREMIUM.4.rs", "Arena.PREMIUM.5.rs", "Arena.Sport.1.HD.hr", "Arena.Sport.1.rs", "Arena.Sport.10.HD.hr", "Arena.Sport.10.rs", "Arena.Sport.1x2..rs", "Arena.Sport.2.HD.hr", "Arena.Sport.2.rs", "Arena.Sport.3.HD.hr", "Arena.Sport.3.rs", "Arena.Sport.4.HD.hr", "Arena.Sport.4.rs", "Arena.Sport.5.HD.hr", "Arena.Sport.5.rs", "Arena.Sport.6.HD.hr", "Arena.Sport.6.rs", "Arena.Sport.7.HD.hr", "Arena.Sport.7.rs", "Arena.Sport.8.HD.hr", "Arena.Sport.8.rs", "Arena.Sport.9.HD.hr", "Arena.Sport.9.rs", "Arena.tenis.rs", "ArenaSport1.svn", "ArenaSport1Premium.svn", "ArenaSport3.svn", "ArenaSport4.svn", "Arryadia.fr", "Arryadia.ma", "Assadissa.ma", "Astro.Arena.2.my", "Astro.Arena.my", "Astro.Bola.my", "Astro.Cricket.my", "Astro.Football.my", "Astro.Grandstand.my", "Astro.Premier.League.2.my", "Astro.Premier.League.3.my", "Astro.Premier.League.my", "Astro.Sports.Plus.my", "Astro.Sports.UHD.my", "Athaqafia.ma", "BBC.ALBA.HD.uk", "BBC.One.Lon.HD.uk", "BBC.One.NI.HD.uk", "BBC.Three.HD.uk", "BBC.Two.HD.uk", "BBC.Two.NI.HD.uk", "BBCScotlandHD.uk", "BTV1.HD.pt", "Band.Sports.br", "Bein.1.id", "Bein.2.id", "Bein.3.id", "Beinsports.2.tr", "Beinsports.3.tr", "Beinsports.4.tr", "Beinsports.5.tr", "Beinsports.tr", "Belarus1.by", "Belarus5.by", "BetisTV.es", "CANAL+.EXTRA.1.HD.pl", "CANAL+.EXTRA.8.HD.pl", "CANAL+.UHD.fr", "CANAL+.fr", "CANAL+FOOT.fr", "CANAL+LIVE.1.fr", "CANAL+LIVE.10.fr", "CANAL+LIVE.11.fr", "CANAL+LIVE.12.fr", "CANAL+LIVE.13.fr", "CANAL+LIVE.14.fr", "CANAL+LIVE.15.fr", "CANAL+LIVE.16.fr", "CANAL+LIVE.17.fr", "CANAL+LIVE.18.fr", "CANAL+LIVE.19.fr", "CANAL+LIVE.2.fr", "CANAL+LIVE.3.fr", "CANAL+LIVE.4.fr", "CANAL+LIVE.5.fr", "CANAL+LIVE.6.fr", "CANAL+LIVE.7.fr", "CANAL+LIVE.8.fr", "CANAL+LIVE.9.fr", "CANAL+SPORT.fr", "CANAL+SPORT360.fr", "CBS.Sports.Golazo.Network.us2.teams", "CBS.Sports.Network.HD.us2.teams", "CHSN.Chicago.Sports.Network.us2.teams", "Cablenet.Sports.1HD.cy", "Cablenet.Sports.2HD.cy", "CablenetSports.3HD.cy", "Canal.11.HD.pt", "Canal.9.dk", "Canale.5.it", "CanalplusSport2.cz", "CanalplusSport3.cz", "CanalplusSport4.cz", "CanalplusSport5.cz", "CanalplusSport6.cz", "CanalplusSport7.cz", "CanalplusSport8.cz", "CanalplusSportCZ.cz", "Channel.4.HD.uk", "Channel.5.HD.uk", "Cuatro.es", "DAZN.1.de", "DAZN.1.fr", "DAZN.1.pt", "DAZN.2.de", "DAZN.2.pt", "DAZN.3.pt", "DAZN.4.pt", "DAZN.5.pt", "DAZN1.es", "DAZN2.es", "DAZN3.es", "DAZN4.es", "DAZNF1.es", "DAZNLaLiga.2.es", "DAZNLaLiga.es", "DAZNProLeague1FR.be", "DAZNProLeague1NL.be", "DAZNProLeague2FR.be", "DAZNProLeague2NL.be", "DF1.de", "DFB.Play.de", "DR1.dk", "DR2.dk", "Das.Erste.de", "Diema.Sport.2.HD.bg", "Diema.Sport.3.HD.bg", "Diema.Sport.3.bg", "Diema.Sport.HD.bg", "Digi.4K.ro", "Digi.Sport.1.HD.ro", "Digi.Sport.2.ro", "Digi.Sport.3.HD.ro", "Digi.Sport.4.HD.ro", "E4.HD.uk", "ESPN.2.nl", "ESPN.3.nl", "ESPN.4.nl", "ESPN.Deportes.HD.us2.teams", "ESPN.HD.us2.teams", "ESPN.nl", "ESPN2.HD.us2.teams", "ESPNEWS.HD.us2.teams", "ESPNU.HD.us2.teams", "EUROSPORT.1.HD.tr", "EUROSPORT.2.TR.HD.tr", "Eleven.Sports.1.4K.pl", "Eurosport.1.F.ch", "Eurosport.1.HD.pt", "Eurosport.1.HD.sk", "Eurosport.1.de", "Eurosport.1.es", "Eurosport.1.fr", "Eurosport.1.nl", "Eurosport.2.F.ch", "Eurosport.2.HD.pt", "Eurosport.2.HD.sk", "Eurosport.2.Italia.it", "Eurosport.2.de", "Eurosport.2.es", "Eurosport.2.fr", "Eurosport.2.nl", "Eurosport.4K.ro", "Eurosport.Italia.it", "FS1.Fox.Sports.1.HD.us2.teams", "FS2.Fox.Sports.2.HD.us2.teams", "Fox.Deportes.HD.us2.teams", "Fox.Soccer.Plus.HD.us2.teams", "Fox.Sports.4K.us2", "Fox.Sports.Racing.HD.ca2", "FoxCricket.au", "FoxFooty.au", "FoxLeague.au", "FoxSports503.au", "FoxSports505.au", "FoxSports506.au", "FoxSportsMore.au", "FoxSportsNews.au", "France.2..fr", "France.3.fr", "France.4..fr", "France.5..fr", "Futbol.tj@SD", "GOLF+.ch", "Go3.Sport.1.lt", "Go3.Sport.2.lt", "Go3.Sport.3.lt", "Go3.Sport.Open.lt", "Golf.Channel.HD.us2.teams", "HABERTÜRK.tr", "HT.Spor.tr", "HTV1.HD.hr", "HTV2.HD.hr", "Hub.Premier.1.sg", "Hub.Premier.10.sg", "Hub.Premier.11.sg", "Hub.Premier.2.sg", "Hub.Premier.3.sg", "Hub.Premier.4.sg", "Hub.Premier.5.sg", "Hub.Premier.6.sg", "Hub.Premier.7.sg", "Hub.Premier.8.sg", "Hub.Premier.9.sg", "Hub.Sports.1.HD.sg", "Hub.Sports.2.HD.sg", "Hub.Sports.3.HD.sg", "Hub.Sports.4.HD.sg", "Hub.Sports.5.HD.sg", "Hub.Sports.6.HD.sg", "Hub.Sports.7.HD.sg", "Hub.Sports.8.HD.sg", "ITV.Quiz.uk", "ITV1.HD.uk", "ITV2.HD.uk", "ITV3.HD.uk", "ITV4.HD.uk", "Inter.TV.it", "Italia.1.it", "JOJ.ŠPORT.cz", "LA.UNE.be", "LA7.HD.it", "LFCTV.HD.uk", "La.1.es", "La.2.es", "La.chaine.l’Équipe.fr", "La.trois.be", "LaLiga.TV.Hypermotion.2.es", "LaLiga.TV.Hypermotion.es", "Laola1TV.at", "M+.LALIGA.TV.2.es", "M+.LALIGA.TV.3.es", "M+.LALIGA.TV.4.es", "M+.LALIGA.TV.es", "M+.Vamos.2.es", "M+.Vamos.3.es", "M+Baloncesto.es", "M+Baloncesto2.es", "M+Baloncesto3.es", "M6.fr", "MAX.Sport.1.bg", "MAX.Sport.2.bg", "MAX.Sport.3.bg", "MAX.Sport.4.bg", "MS.Sport.de", "MSG.SportsZone.us2.teams", "MSGOLF1.de", "MSGOLF2.de", "MUTV.HD.uk", "Marquee.Sports.Network.HD.us2.teams", "MaxSport1.hr", "MaxSport2.hr", "Medi1TVAfrique.ma", "Medi1TVArabic.ma", "Medi1TVMaghreb.ma", "Milan.TV.it", "Monumental.Sports.Network.HD.us2.teams", "More4.HD.uk", "Movistar.Deportes.2.es", "Movistar.Deportes.3.es", "Movistar.Golf.2.es", "Movistar.Golf.es", "Movistar.Liga.de.Campeones.10.es", "Movistar.Liga.de.Campeones.11.es", "Movistar.Liga.de.Campeones.12.es", "Movistar.Liga.de.Campeones.13.es", "Movistar.Liga.de.Campeones.2.es", "Movistar.Liga.de.Campeones.3.es", "Movistar.Liga.de.Campeones.4.es", "Movistar.Liga.de.Campeones.5.es", "Movistar.Liga.de.Campeones.6.es", "Movistar.Liga.de.Campeones.7.es", "Movistar.Liga.de.Campeones.8.es", "Movistar.Liga.de.Campeones.9.es", "Movistar.Liga.de.Campeones.es", "Movistar.Plus+.es", "NBA.TV.HD.us2.teams", "NBC.East.Stream.us2.teams", "NBC.Sports.Bay.Area.HD.us2.teams", "NBC.Sports.Boston.HD.us2.teams", "NBC.Sports.California.SAT.us2.teams", "NBC.Sports.Now.us2.teams", "NESN+.New.England.Sports.Network.Plus.us2.teams", "NPO.1.Extra.nl", "NPO.1.nl", "NPO.2.Extra.nl", "NPO.2.nl", "NPO.3.nl", "New.England.Sports.Network.HD.us2.teams", "Nova.Sport.1.cz", "Nova.Sport.2.cz", "Nova.Sport.3.cz", "Nova.Sport.4.cz", "Nova.Sport.5.cz", "Now.Sports.1.hk", "Now.Sports.2.hk", "Now.Sports.3.hk", "Now.Sports.4.hk", "Now.Sports.4K.1.hk", "Now.Sports.5.hk", "Now.Sports.6.hk", "Now.Sports.7.hk", "Now.Sports.Premier.League.3.hk", "Now.Sports.Premier.League.5.hk", "Now.Sports.Premier.League.6.hk", "Now.Sports.Premier.League.7.hk", "Now.Sports.Prime.hk", "NowSportsPremierLeague1.hk", "NowSportsPremierLeague2.hk", "NowSportsPremierLeague4.hk", "NowSportsPremierLeagueTV.hk", "OLPLAY.fr", "ORF.1.de", "ORF.SPORT.+.de", "One.Soccer.ca2", "PLUG.RTL.be", "Premier.Sports.1.HD.ie", "Premier.Sports.1.HD.uk", "Premier.Sports.2.HD.ie", "Premier.Sports.2.HD.uk", "Premiere.Clubes.br", "PrimaSport1.ro", "PrimaSport2.ro", "PrimaSport3.ro", "PrimaSport4.ro", "PrimaSport5.ro", "ProSieben.de", "QazSport.kz@SD", "RDS2.ca2", "RING.BG.bg", "RSI.LA.2.ch", "RSI.La.1.ch", "RTE.One.HD.ie", "RTE.Two.HD.ie", "RTK.1.al", "RTK.2.al", "RTK.3.al", "RTK.4.al", "RTL.9.fr", "RTL.Club.be", "RTL.TVI.be", "RTL.de", "RTLUHD.de", "RTP.1.HD.pt", "RTS.1.ch", "RTS.2.ch", "RTSH.1.al", "Rai.Gulp..5042.it", "Rai1.it", "Rai2.it", "Rai3.it", "Rai4.it", "Rai5.it", "RaiMovie.it", "RaiNews24.it", "RaiPremium.it", "RaiSport.it", "RaiStoria.it", "RaiYoyo.it", "Real.Madrid.TV.es", "RussianExtremeUltra.ru@SD", "Réseau.des.Sports.(RDS).HD.ca2", "S4C.HD.uk", "SAT.1.de", "SBSMelbourne.au", "SBSSydney.au", "SBSVicelandSydney.au", "SEC.Network.HD.us2.teams", "SK10.hr", "SK11.hr", "SK12.hr", "SK4.hr", "SK5.hr", "SK6.hr", "SK7.hr", "SK8.hr", "SK9.hr", "SKFight.sr", "SNY.SportsNet.New.York.HD.us2.teams", "SPORT.LIVE.dk", "SPORT.TV+.HD.pt", "SPORT.TV1.HD.pt", "SPORT.TV2.HD.pt", "SPORT.TV3.HD.pt", "SPORT.TV4.HD.pt", "SPORT.TV5.HD.pt", "SPORT1.de", "SRF.1.ch", "SRF.info.ch", "SRF.zwei.ch", "SSport.2.tr", "SSport.tr", "STV.HD.uk", "Servus.TV.at", "Sky.Sport..251.it", "Sky.Sport..252.it", "Sky.Sport..253.it", "Sky.Sport..254.it", "Sky.Sport..255.it", "Sky.Sport..256.it", "Sky.Sport..257.it", "Sky.Sport..258.it", "Sky.Sport.1.de", "Sky.Sport.1.nz", "Sky.Sport.10.de", "Sky.Sport.2.de", "Sky.Sport.2.nz", "Sky.Sport.24.it", "Sky.Sport.3.de", "Sky.Sport.3.nz", "Sky.Sport.4.de", "Sky.Sport.4.nz", "Sky.Sport.5.de", "Sky.Sport.5.nz", "Sky.Sport.6.de", "Sky.Sport.6.nz", "Sky.Sport.7.de", "Sky.Sport.7.nz", "Sky.Sport.8.de", "Sky.Sport.8.nz", "Sky.Sport.9.de", "Sky.Sport.9.nz", "Sky.Sport.Arena.it", "Sky.Sport.Austria.2.HD.de", "Sky.Sport.Austria.3.HD.de", "Sky.Sport.Austria.4.HD.de", "Sky.Sport.Austria.5.HD.de", "Sky.Sport.Austria.6.HD.de", "Sky.Sport.Austria.7.HD.de", "Sky.Sport.Austria.HD.de", "Sky.Sport.Bundesliga.1.de", "Sky.Sport.Bundesliga.10.de", "Sky.Sport.Bundesliga.2.de", "Sky.Sport.Bundesliga.3.de", "Sky.Sport.Bundesliga.4.de", "Sky.Sport.Bundesliga.5.de", "Sky.Sport.Bundesliga.6.de", "Sky.Sport.Bundesliga.7.de", "Sky.Sport.Bundesliga.8.de", "Sky.Sport.Bundesliga.9.de", "Sky.Sport.Bundesliga.UHD.de", "Sky.Sport.Bundesliga.de", "Sky.Sport.Calcio.it", "Sky.Sport.F1.de", "Sky.Sport.F1.it", "Sky.Sport.Golf.de", "Sky.Sport.Golf.it", "Sky.Sport.Legend.it", "Sky.Sport.Max.it", "Sky.Sport.MotoGP.it", "Sky.Sport.NBA.it", "Sky.Sport.News.de", "Sky.Sport.Premier.League.de", "Sky.Sport.Select.nz", "Sky.Sport.Tennis.de", "Sky.Sport.Tennis.it", "Sky.Sport.Uno.it", "Sky.Sports.NFL.uk", "Sky.Sports.Tennis.HD.ie", "Sky.Sports.Ultra.HD.1.uk", "Sky.Sports.Ultra.HD.2.uk", "SkySp+HD.uk", "SkySp.ActionHD.uk", "SkySp.F1.HD.uk", "SkySp.Fball.HD.uk", "SkySp.Golf.HD.uk", "SkySp.Mix.HD.uk", "SkySp.News.HD.uk", "SkySp.PL.HD.uk", "SkySp.Racing.HD.uk", "SkySpCricket.HD.uk", "SkySpMainEvHD.uk", "SkySportMix.de", "SkySportTopEvent.de", "Solocalcio.it.it", "SporTV.2.br", "SporTV.3.br", "SporTV.br", "Sport.1.al", "Sport.1.lt", "Sport.2.al", "Sport.3.al", "Sport.4.al", "Sport.5.al", "Sport.6.al", "Sport.TV.6.HD.pt", "Sport.TV.7.HD.pt", "Sport1.cz", "Sport2.HD.sk", "SportDigital1+.de", "SportKlub1.hr", "SportKlub2.hr", "SportKlub3.hr", "SportKlubGolf.hr", "SportPlusQazaqstan.kz@SD", "SportTV1.svn", "SportTV2.svn", "SportTV3.svn", "Sporting.TV.HD.pt", "Sportitalia.HD.it", "Sportklub1.svn", "Sportklub2.svn", "Sportklub3.svn", "SportsGrid.us2.teams", "Sportsman.Channel.us2.teams", "Sportsnet.(Pacific).ca2.teams", "Sportsnet.360.HD.ca2.teams", "Sportsnet.East.HD.ca2.teams", "Sportsnet.One.ca2.teams", "Sportsnet.Ontario.HD.ca2.teams", "Sportsnet.West.HD.ca2.teams", "Sportsnet.World.ca2.teams", "SuperSport.1.al", "SuperSport.2.al", "SuperSport.3.al", "SuperSport.4.al", "SuperSport.5.al", "SuperSport.7.al", "SuperTennis.HD.it", "TENNIS.za", "TF1.fr", "TFX.fr", "TIPIK.be", "TMC.fr", "TNT.HD.(Pacific).us2", "TNT.HD.us2", "TNT.Sports.1.HD.uk", "TNT.Sports.2.HD.uk", "TNT.Sports.3.HD.uk", "TNT.Sports.4.HD.uk", "TNT.Sports.5.HD.uk", "TNT.Sports.Ultimate.HD.uk", "TRT.1.tr", "TRT.2.tr", "TRT.3.SPOR.tr", "TRT.HABER.tr", "TRT.SPOR.YILDIZ.tr", "TRT.SPOR.tr", "TSN.1.ca2.teams", "TSN.2.HD.ca2.teams", "TSN.3.HD.ca2.teams", "TSN.4.HD.ca2.teams", "TSN.5.ca2.teams", "TSN1.mt", "TSN2.mt", "TSN3.mt", "TSN4.mt", "TSN5.mt", "TSN6.mt", "TSN7.mt", "TSN8.mt", "TSNTheOcho.ca", "TUDN.us2.teams", "TV.2.Sport.X.dk", "TV.2.Sport.dk", "TV.8,5.tr", "TV2Sport1.no", "TV2Sport2.no", "TV2SportPremium.no", "TV2SportPremium2.no", "TV3+.dk", "TV3.MAX.dk", "TV3.SPORT.dk", "TV3.dk", "TV4.tr", "TV8.tr", "TVA.Sports.2.HD.ca2", "TVA.Sports.HD.ca2", "TVI.HD.pt", "TVR.1.ro", "TamazightTV.ma", "Telecinco.es", "Teledeporte.es", "Telemundo.Satellite.Feed.Pacific.us2.teams", "Tennis.Channel.HD.us2.teams", "TyC.Sports.Internacional.USA.us2.teams", "TİVİBU.SPOR.1.tr", "TİVİBU.SPOR.2.tr", "TİVİBU.SPOR.3.tr", "TİVİBU.SPOR.4.tr", "U.and.alibi.HD.uk", "UHD1.de", "UNIVERSO.HD.us2.teams", "UTV.uk", "UniMas.us2.teams", "Univision.Network.HD.us2.teams", "VOOsport.World.1.be", "VOOsport.World.2.be", "VOOsport.World.3.be", "VRT.1.nl", "VRT.CANVAS.nl", "Viaplay.TV+.nl", "Viaplay.TV.nl", "Viasport+.no", "Viasport1.no", "Viasport2.no", "Viasport3.no", "Virgin.Media.One.HD.uk", "Virgin.Media.Three.uk", "Virgin.Media.Two.HD.uk", "VsportPremierLeague.no", "VsportPremierLeague1.no", "VsportPremierLeague2.no", "VsportPremierLeague3.no", "VsportPremierLeague4.no", "W-Sport.pt", "W9.fr", "Yes.Network.us2.teams", "ZDF.de", "Ziggo.Sport.1.nl", "Ziggo.Sport.2.nl", "Ziggo.Sport.3.nl", "Ziggo.Sport.4.nl", "Ziggo.Sport.5.nl", "Ziggo.Sport.6.nl", "[ATGLIVE].ATG.Live.se", "[KANAL9H].Kanal.9.HD.se", "[SPORTK].TV4.Sportkanalen.se", "[TV4FOSV].TV4.Fotboll.se", "[TV4FOSV].TV4.Hickey.se", "[TV4TESV].TV4.Tennis.se", "[VIAFOHD].V.Sport.Fotboll.HD.se", "[VIASPHD].V.Sport.1.HD.se", "[VIASPHD].V.Sport.Golf.HD.se", "[VIASPOH].V.Sport.Premium.HD.se", "[VSPOVIS].V.Sport.Vinter.se", "[VSSPXHD].V.Sport.Extra.HD.se", "[VSSPXHD].V.Sport.Premium.HD.se", "a0b7c0bc09955942866e7072266483c8.teams", "b4273871759a5631bd536d2214f175e5.teams", "bTV.Action.bg", "bTV.bg", "beIN.SPORTS.(HD).sg", "beIN.SPORTS.1.my", "beIN.SPORTS.2.(HD).sg", "beIN.SPORTS.3.(HD).sg", "beIN.SPORTS.4.(HD).sg", "beIN.SPORTS.5.(HD).sg", "beIN.Sports.USA.HD.us2", "beINSports1.au.teams", "beINSports2.au.teams", "beINSports3.au.teams", "beIN_SPORTS1_DIGITAL_Mono_AR.bein", "beIN_SPORTS1_ENGLISH_Digital_Mono_AR.bein", "beIN_SPORTS1_FRENCH_Digital_Mono_AR.bein", "beIN_SPORTS2_DIGITAL_Mono_AR.bein", "beIN_SPORTS2_ENGLISH_Digital_Mono_AR.bein", "beIN_SPORTS2_FRENCH_Digital_Mono_AR.bein", "beIN_SPORTS3_DIGITAL_Mono_AR.bein", "beIN_SPORTS4_DIGITAL_Mono_AR.bein", "beIN_SPORTS5_DIGITAL_Mono_AR.bein", "beIN_SPORTS6_DIGITAL_Mono-d-1_AR.bein", "beIN_SPORTS7_DIGITAL_Mono_AR.bein", "beIN_SPORTS_XTRA1_Digital_Mono_AR.bein", "beIN_SPORTS_XTRA2_Digital_Mono_AR.bein", "bein_SPORTS_FTA_DIGITAL_Mono_AR.bein", "beinsports1.fr", "beinsports2.fr", "beinsports3.fr", "beinsportsmax10.fr", "beinsportsmax4.fr", "beinsportsmax5.fr", "beinsportsmax6.fr", "beinsportsmax7.fr", "beinsportsmax8.fr", "beinsportsmax9.fr", "blue.Sport.1.Live.ch", "blue.Sport.2.Live.ch", "blue.Sport.3.Live.ch", "blue.Sport.5.Live.ch", "blue.Sport.D.1.ch", "blue.Sport.D.2.ch", "blue.Zoom.D.ch", "blue.Zoom.F.ch", "canalplus360.pl", "canalplusextra1.pl", "canalplusextra2.pl", "canalplusextra3.pl", "canalplusextra4.pl", "canalplusextra5.pl", "canalplusextra6.pl", "canalplusextra7.pl", "canalpluslive1.pl", "canalpluslive2.pl", "canalpluslive3.pl", "canalpluslive4.pl", "canalpluslive5.pl", "canalpluslive6.pl", "canalplusnow.pl", "canalplussport.pl", "canalplussport2.pl", "canalplussport3.pl", "canalplussport4.pl", "canalplussport5.pl", "e6f5a623c45d5757a50e602eb0591f62", "eSportsONE.de", "elevensports1.pl", "elevensports2.pl", "elevensports3.pl", "elevensports4.pl", "infosport+.ch", "laSexta.es", "logos-_beINSPORTS8_AR.bein", "logos-_beINSPORTS9_AR.bein", "morethansports.de", "no-epg-dodge-04", "novasport.bg", "polsatsport1.pl", "polsatsport2.pl", "polsatsport3.pl", "polsatsportextra1.pl", "polsatsportextra2.pl", "polsatsportextra3.pl", "polsatsportextra4.pl", "polsatsportfight.pl", "polsatsportpremium1.pl", "polsatsportpremium2.pl", "rai-4k", "sportdigitalfussball.de", "tabii.spor.tr", "tvpsport.pl", "watford", "ČT.sport.cz", "БНТ1.bg", "БНТ2.bg", "БНТ3.bg", "БНТ4.bg", "Cytavision.Sports.1HD.cy", "Cytavision.Sports.2HD.cy", "Cytavision.Sports.3HD.cy", "Cytavision.Sports.4HD.cy", "Cytavision.Sports.5HD.cy", "Cytavision.Sports.6HD.cy", "Cytavision.Sports.7HD.cy", "Cytavision.Sports.8HD.cy", "Cytavision.Sports.Premier.League.cy", "SuperSport.6.al", "Premiere2.br", "Premiere3.br", "Premiere4.br", "Premiere5.br", "Premiere6.br", "Premiere7.br", "GloboSP.br", "TV8,5.tr", "Klan.al", "TRINGSPORT1.al", "TRINGSPORT2.al", "TRINGSPORT3.al", "TRINGSPORT4.al", "TRINGSPORT5.al", "TRINGSPORTNEWS.al", "TV5.Monde.fr", "beIN.Sports.En.Español.HD.us2", "beIN.Sports.XTRA.us2", "beIN.Sports.XTRA.Enye.us2", "beIN.Sports.3.USA.us2", "beIN.Sports.4.USA.us2", "beIN.Sports.5.USA.us2", "beIN.Sports.6.USA.us2", "beIN.Sports.7.USA.us2", "beIN.Sports.8.USA.us2", "Premier.Sports.HD.ph", "Premier.Sports.2.ph", "PREMIERTENNIS.ph", "Flow.Sports.jm", "TVJ.Sports.jm", "SPOTV.sg", "SPOTV2.sg", "RPTV.HD.ph", "One.Sports.HD.ph", "One.Sports+.ph", "NCAA.NXT.ph", "NBA.TV.Philippines.ph", "SonySportsTEN1.in", "SonySportsTEN2.in", "SonySportsTEN3.in", "SonySportsTEN4.in", "SONYSPORTSTEN5.in", "StarSports1.in", "StarSports2.in", "StarSportsSelect1.in", "StarSportsSelect2.in", "LaLiga.TV.Hypermotion.3.es", "Movistar.Deportes.es", "Movistar.Deportes.4.es", "Movistar.Deportes.5.es", "Movistar.Deportes.6.es", "Movistar.Liga.de.Campeones.14.es", "Movistar.Liga.de.Campeones.15.es", "Movistar.Liga.de.Campeones.16.es", "Movistar.Liga.de.Campeones.17.es", "Movistar.Liga.de.Campeones.18.es", "Movistar.Liga.de.Campeones.19.es", "Birmingham.City.club", "Blackburn.Rovers.club", "Bolton.Wanderers.club", "Bristol.City.club", "Burnley.club", "Cardiff.City.club", "Charlton.Athletic.club", "Derby.County.club", "Lincoln.City.club", "Middlesbrough.club", "Millwall.club", "Norwich.City.club", "Portsmouth.club", "Preston.North.End.club", "Queens.Park.Rangers.club", "Sheffield.United.club", "Southampton.club", "Stoke.City.club", "Swansea.City.club", "Watford.club", "West.Bromwich.Albion.club", "West.Ham.United.club", "Wolverhampton.Wanderers.club", "Wrexham.club", "St.Mirren.club", "St.Johnstone.club", "Rangers.club", "Motherwell.club", "Kilmarnock.club", "Hibernian.club", "Heart.of.Midlothian.club", "Falkirk.club", "Dundee.United.club", "Dundee.club", "Celtic.club", "Aberdeen.club", "Arena.PREMIUM.1.ba", "Arena.PREMIUM.2.ba", "Arena.PREMIUM.3.ba", "Arena.PREMIUM.4.ba", "Arena.PREMIUM.5.ba", "Arena.Sport.1.ba", "Arena.Sport.2.ba", "Arena.Sport.3.ba", "Arena.Sport.4.ba", "Arena.Sport.5.ba", "Arena.Sport.6.ba", "Arena.Sport.7.ba", "ArenaSport2.svn", "Astro.Bola.2.my", "Astro.Premier.League.4.my", "Astro.Premier.League.5.my", "Now.Sports.Premier.League.8.hk", "Now.Sports.Premier.League.9.hk", "NowSports2.hk", "NowSports3.hk", "beIN_SPORTS_XTRA3_Digital_Mono_AR.bein", "beIN_SPORTS_XTRA4_Digital_Mono_AR.bein", "beIN_SPORTS_XTRA5_Digital_Mono_AR.bein", "beIN_SPORTS_XTRA6_Digital_Mono_AR.bein", "beIN_SPORTS_XTRA7_Digital_Mono_AR.bein", "beIN_SPORTS_XTRA8_Digital_Mono_AR.bein", "beIN_SPORTS_XTRA9_Digital_Mono_AR.bein", "beIN_SPORTS_MAX1_Digital_Mono_AR.bein", "beIN_SPORTS_MAX2_Digital_Mono_AR.bein", "beIN_SPORTS_MAX3_Digital_Mono_AR.bein", "beIN_SPORTS_MAX4_Digital_Mono_AR.bein", "beIN_SPORTS_MAX5_Digital_Mono_AR.bein", "beIN_SPORTS_MAX6_Digital_Mono_AR.bein", "beIN_SPORTS_AFC_Digital_Mono_AR.bein", "beIN_SPORTS1_AFC_Digital_Mono_AR.bein", "beIN_SPORTS2_AFC_Digital_Mono_AR.bein", "beIN_SPORTS3_AFC_Digital_Mono_AR.bein", "beIN_SPORTS4_AFC_Digital_Mono_AR.bein", "beIN_SPORTS5_AFC_Digital_Mono_AR.bein", "beIN_SPORTS6_AFC_Digital_Mono_AR.bein", "beIN_SPORTS_NEWS_Digital_Mono_AR.bein", "beIN_SPORTS_NBA_Digital_Mono_AR.bein", "beIN_SPORTS_4K_HDR_Digital_Mono_AR.bein", "AFC.Wimbledon.club", "Barnsley.club", "Blackpool.club", "Bradford.City.club", "Bromley.club", "Burton.Albion.club", "Cambridge.United.club", "Doncaster.Rovers.club", "Huddersfield.Town.club", "Leicester.City.club", "Leyton.Orient.club", "Luton.Town.club", "Mansfield.Town.club", "Milton.Keynes.Dons.club", "Notts.County.club", "Oxford.United.club", "Peterborough.United.club", "Plymouth.Argyle.club", "Reading.club", "Sheffield.Wednesday.club", "Stevenage.club", "Stockport.County.club", "Wigan.Athletic.club", "Wycombe.Wanderers.club", "Accrington.Stanley.club", "Barnet.club", "Bristol.Rovers.club", "Cheltenham.Town.club", "Chesterfield.club", "Colchester.United.club", "Crawley.Town.club", "Crewe.Alexandra.club", "Exeter.City.club", "Fleetwood.Town.club", "Gillingham.club", "Grimsby.Town.club", "Newport.County.club", "Northampton.Town.club", "Oldham.Athletic.club", "Port.Vale.club", "Rochdale.club", "Rotherham.United.club", "Salford.City.club", "Shrewsbury.Town.club", "Swindon.Town.club", "Tranmere.Rovers.club", "Walsall.club", "York.City.club", "Atlanta.Hawks.club", "Boston.Celtics.club", "Brooklyn.Nets.club", "Charlotte.Hornets.club", "Chicago.Bulls.club", "Cleveland.Cavaliers.club", "Dallas.Mavericks.club", "Denver.Nuggets.club", "Detroit.Pistons.club", "Golden.State.Warriors.club", "Houston.Rockets.club", "Indiana.Pacers.club", "Los.Angeles.Clippers.club", "Los.Angeles.Lakers.club", "Memphis.Grizzlies.club", "Miami.Heat.club", "Milwaukee.Bucks.club", "Minnesota.Timberwolves.club", "New.Orleans.Pelicans.club", "New.York.Knicks.club", "Oklahoma.City.Thunder.club", "Orlando.Magic.club", "Philadelphia.76ers.club", "Phoenix.Suns.club", "Portland.Trail.Blazers.club", "Sacramento.Kings.club", "San.Antonio.Spurs.club", "Toronto.Raptors.club", "Utah.Jazz.club", "Washington.Wizards.club"]);

const SOURCES = [["dummy-clubs", "official:dummy-clubs"], ["official-arena-rs", "official:arena-rs"], ["official-arena-hr", "official:arena-hr"], ["official-arena-si", "official:arena-si"], ["official-arena-ba", "official:arena-ba"], ["official-golazo", "official:golazo"], ["official-ssport", "official:ssport"], ["official-astro", "official:astro"], ["official-bein-mena", "official:bein-mena"], ["official-now-hk", "official:now-hk"], ["official-bein-france", "official:bein-france"], ["official-movistar", "official:movistar"], ["official-spotv-id", "official:spotv-id"], ["official-bein-usa", "official:bein-usa"], ["official-cbs", "official:cbs"], ["official-premier-ph", "official:premier-ph"], ["teams-usa", "https://teams-usa.kamaldinhou.workers.dev/"], ["teams-ca-au", "https://teams-ca-au.kamaldinhou.workers.dev/"], ["morocco-epg", "https://morocco-epg.kamaldinhou.workers.dev/"], ["alkass-epg", "https://alkass-epg.kamaldinhou.workers.dev/"], ["epg.pw-480057", "https://epg.pw/api/epg.xml?channel_id=480057"], ["epg.pw-480054", "https://epg.pw/api/epg.xml?channel_id=480054"], ["free-epg-de", "https://www.free-epg.de/api/epg/de.xml.gz"], ["free-epg-at", "https://www.free-epg.de/api/epg/at.xml.gz"], ["free-epg-es", "https://www.free-epg.de/api/epg/es.xml.gz"], ["free-epg-fr", "https://www.free-epg.de/api/epg/fr.xml.gz"], ["free-epg-be", "https://www.free-epg.de/api/epg/be.xml.gz"], ["free-epg-ro", "https://www.free-epg.de/api/epg/ro.xml.gz"], ["free-epg-no", "https://www.free-epg.de/api/epg/no.xml.gz"], ["free-epg-hk", "https://www.free-epg.de/api/epg/hk.xml.gz"], ["free-epg-sg", "https://www.free-epg.de/api/epg/sg.xml.gz"], ["free-epg-in", "https://www.free-epg.de/api/epg/in.xml.gz"], ["JM1", "https://epgshare01.online/epgshare01/epg_ripper_JM1.xml.gz"], ["free-epg-dk", "https://www.free-epg.de/api/epg/dk.xml.gz"], ["free-epg-pl", "https://www.free-epg.de/api/epg/pl.xml.gz"], ["free-epg-hr", "https://www.free-epg.de/api/epg/hr.xml.gz"], ["free-epg-rs", "https://www.free-epg.de/api/epg/rs.xml.gz"], ["free-epg-cz", "https://www.free-epg.de/api/epg/cz.xml.gz"], ["free-epg-bg", "https://www.free-epg.de/api/epg/bg.xml.gz"], ["free-epg-al", "https://www.free-epg.de/api/epg/al.xml.gz"], ["free-epg-br", "https://www.free-epg.de/api/epg/br.xml.gz"], ["free-epg-cy", "https://www.free-epg.de/api/epg/cy.xml.gz"], ["rytec-svn", "http://www.xmltvepg.nl/rytecSVN_SportMovies.xz"], ["free-epg-tr", "https://www.free-epg.de/api/epg/tr.xml.gz"], ["free-epg-it", "https://www.free-epg.de/api/epg/it.xml.gz"], ["free-epg-mt", "https://www.free-epg.de/api/epg/mt.xml.gz"], ["free-epg-ca", "https://www.free-epg.de/api/epg/ca.xml.gz"], ["DE1", "https://epgshare01.online/epgshare01/epg_ripper_DE1.xml.gz"], ["ES1", "https://epgshare01.online/epgshare01/epg_ripper_ES1.xml.gz"], ["FR1", "https://epgshare01.online/epgshare01/epg_ripper_FR1.xml.gz"], ["UK1", "https://epgshare01.online/epgshare01/epg_ripper_UK1.xml.gz"], ["PL1", "https://epgshare01.online/epgshare01/epg_ripper_PL1.xml.gz"], ["SG1", "https://epgshare01.online/epgshare01/epg_ripper_SG1.xml.gz"], ["PT1", "https://epgshare01.online/epgshare01/epg_ripper_PT1.xml.gz"], ["NL1", "https://epgshare01.online/epgshare01/epg_ripper_NL1.xml.gz"], ["HK1", "https://epgshare01.online/epgshare01/epg_ripper_HK1.xml.gz"], ["CH1", "https://epgshare01.online/epgshare01/epg_ripper_CH1.xml.gz"], ["BE2", "https://epgshare01.online/epgshare01/epg_ripper_BE2.xml.gz"], ["SE1", "https://epgshare01.online/epgshare01/epg_ripper_SE1.xml.gz"], ["MY1", "https://epgshare01.online/epgshare01/epg_ripper_MY1.xml.gz"], ["RO1", "https://epgshare01.online/epgshare01/epg_ripper_RO1.xml.gz"], ["AU1", "https://epgshare01.online/epgshare01/epg_ripper_AU1.xml.gz"], ["DK1", "https://epgshare01.online/epgshare01/epg_ripper_DK1.xml.gz"], ["NZ1", "https://epgshare01.online/epgshare01/epg_ripper_NZ1.xml.gz"], ["TR1", "https://epgshare01.online/epgshare01/epg_ripper_TR1.xml.gz"], ["TR3", "https://epgshare01.online/epgshare01/epg_ripper_TR3.xml.gz"], ["CA2", "https://epgshare01.online/epgshare01/epg_ripper_CA2.xml.gz"], ["BR2", "https://epgshare01.online/epgshare01/epg_ripper_BR2.xml.gz"], ["LT1", "https://epgshare01.online/epgshare01/epg_ripper_LT1.xml.gz"], ["PH2", "https://epgshare01.online/epgshare01/epg_ripper_PH2.xml.gz"], ["IE1", "https://epgshare01.online/epgshare01/epg_ripper_IE1.xml.gz"], ["IT1", "https://epgshare01.online/epgshare01/epg_ripper_IT1.xml.gz"], ["US2", "https://epgshare01.online/epgshare01/epg_ripper_US2.xml.gz"], ["ID1", "https://epgshare01.online/epgshare01/epg_ripper_ID1.xml.gz"], ["BG1", "https://epgshare01.online/epgshare01/epg_ripper_BG1.xml.gz"], ["SK1", "https://epgshare01.online/epgshare01/epg_ripper_SK1.xml.gz"], ["ZA1", "https://epgshare01.online/epgshare01/epg_ripper_ZA1.xml.gz"], ["epg.pw-465006", "https://epg.pw/api/epg.xml?channel_id=465006"], ["IN1", "https://epgshare01.online/epgshare01/epg_ripper_IN1.xml.gz"], ["RS1", "https://epgshare01.online/epgshare01/epg_ripper_RS1.xml.gz"], ["HR1", "https://epgshare01.online/epgshare01/epg_ripper_HR1.xml.gz"], ["CZ1", "https://epgshare01.online/epgshare01/epg_ripper_CZ1.xml.gz"], ["AL1", "https://epgshare01.online/epgshare01/epg_ripper_AL1.xml.gz"], ["CY1", "https://epgshare01.online/epgshare01/epg_ripper_CY1.xml.gz"], ["MT1", "https://epgshare01.online/epgshare01/epg_ripper_MT1.xml.gz"], ["BEIN1", "https://epgshare01.online/epgshare01/epg_ripper_BEIN1.xml.gz"]];

// Playlist ID -> source ID (sources use different ID styles; audited 2026-12-31).
// Output is rewritten back to the playlist ID.
const ALIASES = {
  "canalplus360.pl": "CANAL+360.pl",
  "canalplusnow.pl": "CANAL+NOW.pl",
  "canalplussport.pl": "CANAL+Sport.pl",
  "tvpsport.pl": "TVPSport.pl",
  "Eleven.Sports.1.4K.pl": "ElevenSports14K.pl",
  "CANAL+.EXTRA.1.HD.pl": "CANAL+EXTRA1.pl",
  "canalplusextra1.pl": "CANAL+EXTRA1.pl",
  "canalplusextra2.pl": "CANAL+EXTRA2.pl",
  "canalplusextra3.pl": "CANAL+EXTRA3.pl",
  "canalplusextra4.pl": "CANAL+EXTRA4.pl",
  "canalplusextra5.pl": "CANAL+EXTRA5.pl",
  "canalplusextra6.pl": "CANAL+EXTRA6.pl",
  "canalplusextra7.pl": "CANAL+EXTRA7.pl",
  "canalpluslive1.pl": "CANAL+LIVE1.pl",
  "canalpluslive2.pl": "CANAL+LIVE2.pl",
  "canalpluslive3.pl": "CANAL+LIVE3.pl",
  "canalpluslive4.pl": "CANAL+LIVE4.pl",
  "canalplussport2.pl": "CANAL+Sport2.pl",
  "canalplussport3.pl": "CANAL+Sport3.pl",
  "canalplussport4.pl": "CANAL+Sport4.pl",
  "canalplussport5.pl": "CANAL+Sport5.pl",
  "elevensports1.pl": "ElevenSports1.pl",
  "polsatsportextra1.pl": "PolsatSportExtra1.pl",
  "elevensports2.pl": "ElevenSports2.pl",
  "polsatsportextra2.pl": "PolsatSportExtra2.pl",
  "elevensports3.pl": "ElevenSports3.pl",
  "polsatsportextra3.pl": "PolsatSportExtra3.pl",
  "elevensports4.pl": "ElevenSports4.pl",
  "polsatsportextra4.pl": "PolsatSportExtra4.pl",
  "polsatsport1.pl": "PolsatSport1.pl",
  "polsatsport2.pl": "PolsatSport2.pl",
  "polsatsport3.pl": "PolsatSport3.pl",
  "polsatsportpremium1.pl": "PolsatSportPremium1.pl",
  "polsatsportpremium2.pl": "PolsatSportPremium2.pl",
  "polsatsportfight.pl": "PolsatSportFight.pl",
  "DAZNLaLiga.2.es": "DAZNLaLiga2.es",
  "Diema.Sport.3.HD.bg": "Diema.Sport.3.bg",
  "Eurosport.1.fr": "EUROSPORT1.fr",
  "Eurosport.2.fr": "EUROSPORT2.fr",
  "Hub.Premier.7.sg": "HubPremier7.sg",
  "Hub.Premier.8.sg": "HubPremier8.sg",
  "Hub.Premier.9.sg": "HubPremier9.sg",
  "Hub.Premier.10.sg": "HubPremier10.sg",
  "Hub.Premier.11.sg": "HubPremier11.sg",
  "M+.LALIGA.TV.4.es": "M+LaLigaTV4.es",
  "RTL.9.fr": "RTL9.fr",
  "Servus.TV.at": "ServusTV.at",
  "Sky.Sport.Austria.HD.de": "Sky.Sport.Austria.de",
  "TSN.2.HD.ca2.teams": "TSN.2.ca2.teams",
  "TSN.3.HD.ca2.teams": "TSN.3.ca2.teams",
  "TSN.4.HD.ca2.teams": "TSN.4.ca2.teams",
  "Sportsnet.(Pacific).ca2.teams": "Sportsnet.(Pacific).HD.ca2.teams",
  "Sportsnet.World.ca2.teams": "Sportsnet.World.HD.ca2.teams",
  "VOOsport.World.3.be": "VOOSportWorld3.be",
  "beIN.SPORTS.4.(HD).sg": "beINSPORTS4.sg",
  "beIN.SPORTS.5.(HD).sg": "beINSPORTS5.sg",
  "sportdigitalfussball.de": "SPORTDIGITALFUSSBALL.de",
  "morethansports.de": "MoreThanSportsTV.de",
  "[TV4FOSV].TV4.Hickey.se": "[TV4HOSV].TV4.Hockey.se",
  "[VIASPHD].V.Sport.Golf.HD.se": "[VGOLFHD].V.Sport.Golf.HD.se",
  "[VSSPXHD].V.Sport.Premium.HD.se": "[VIASPOH].V.Sport.Premium.HD.se",
  "Arena.tenis.rs": "Arena.Tenis.rs",
  "beinsports1.fr": "beIN.SPORTS.1.fr",
  "beinsports2.fr": "beIN.SPORTS.2.fr",
  "beinsports3.fr": "beIN.SPORTS.3.fr",
  "beinsportsmax4.fr": "beIN.SPORTS.MAX.4.fr",
  "beinsportsmax5.fr": "beIN.SPORTS.MAX.5.fr",
  "beinsportsmax6.fr": "beIN.SPORTS.MAX.6.fr",
  "beinsportsmax7.fr": "beIN.SPORTS.MAX.7.fr",
  "beinsportsmax8.fr": "beIN.SPORTS.MAX.8.fr",
  "beinsportsmax9.fr": "beIN.SPORTS.MAX.9.fr",
  "beinsportsmax10.fr": "beIN.SPORTS.MAX.10.fr",
  "Movistar.Liga.de.Campeones.5.es": "M+LigadeCampeones5.es",
  "Movistar.Liga.de.Campeones.6.es": "M+LigadeCampeones6.es",
  "Movistar.Liga.de.Campeones.7.es": "M+LigadeCampeones7.es",
  "Movistar.Liga.de.Campeones.8.es": "M+LigadeCampeones8.es",
  "Movistar.Liga.de.Campeones.9.es": "M+LigadeCampeones9.es",
  "Movistar.Liga.de.Campeones.10.es": "M+LigadeCampeones10.es",
  "Movistar.Liga.de.Campeones.11.es": "M+LigadeCampeones11.es",
  "Movistar.Liga.de.Campeones.12.es": "M+LigadeCampeones12.es",
  "Movistar.Liga.de.Campeones.13.es": "M+LigadeCampeones13.es",
  "MaxSport1.hr": "MAXSport1.hr",
  "MaxSport2.hr": "MAXSport2.hr",
  "novasport.bg": "NOVASport.bg",
  "SKFight.sr": "SportKlubFight.rs",
  "Sky.Sport..257.it": "SkySport257.it",
  "Sky.Sport..258.it": "SkySport258.it",
  "SK4.hr": "SportKlub4.hr",
  "SK5.hr": "SportKlub5.hr",
  "SK6.hr": "SportKlub6.hr",
  "SK7.hr": "SportKlub7.hr",
  "SK8.hr": "SportKlub8.hr",
  "SK9.hr": "SportKlub9.hr",
  "SK10.hr": "SportKlub10.hr",
  "SK11.hr": "SportKlub11.hr",
  "SK12.hr": "SportKlub12.hr",
  "TRT.2.tr": "TRT2.tr",
  "Eurosport.4K.ro": "Eurosport4K.ro"
};

// Display names: Kamal's own playlist names (flag stripped), each with
// its country in parentheses (Kamal 2027-01-01), duplicate or not.
const NAMES = {
 "CANAL+.UHD.fr": "Canal+ UHD (France)",
 "TNT.Sports.Ultimate.HD.uk": "TNT Sports Ultimate UHD (United Kingdom)",
 "SkySpMainEvHD.uk": "Sky Sports Main Event UHD (United Kingdom)",
 "Sky.Sports.Ultra.HD.1.uk": "Sky Sports UHD (United Kingdom)",
 "Sky.Sports.Ultra.HD.2.uk": "Sky Sports 2 UHD (United Kingdom)",
 "SkySp.F1.HD.uk": "Sky Sports F1 UHD (United Kingdom)",
 "Astro.Sports.UHD.my": "Astro Sports UHD (Malaysia)",
 "Eleven.Sports.1.4K.pl": "Eleven Sports 4K (Poland)",
 "Digi.4K.ro": "Digi 4K (Romania)",
 "Diema.Sport.2.HD.bg": "Diema Sport 2 4K (Bulgaria)",
 "Diema.Sport.3.HD.bg": "Diema Sport 3 4K (Bulgaria)",
 "no-epg-dodge-04": "Solo Sport 4K (Iraq)",
 "[VIASPOH].V.Sport.Premium.HD.se": "V Sport ULTRAHD (Sweden)",
 "Sky.Sport.Bundesliga.UHD.de": "Sky Sport UHD (Germany)",
 "Eurosport.4K.ro": "Eurosport 4K (Romania)",
 "UHD1.de": "UHD 1 by Astra (Germany)",
 "La.1.es": "LA 1 UHD (Spain)",
 "RTLUHD.de": "RTL UHD (Germany)",
 "rai-4k": "Rai 4K (Italy)",
 "Now.Sports.4K.1.hk": "Now Sports 4K 1 (Hong Kong)",
 "Now.Sports.2.hk": "Now Sports 4K 2 (Hong Kong)",
 "Now.Sports.3.hk": "Now Sports 4K 3 (Hong Kong)",
 "4k_DIGITAL_Mono_AR.bein": "beIN 4K (MENA)",
 "TF1.fr": "TF1 4K (France)",
 "M6.fr": "M6 4K (France)",
 "France.2..fr": "France 2 UHD (France)",
 "Fox.Sports.4K.us2": "Fox Sports 4K (USA)",
 "CANAL+FOOT.fr": "Canal+ Foot UHD (France)",
 "CANAL+.fr": "Canal+ (France)",
 "CANAL+SPORT.fr": "Canal+ Sport (France)",
 "CANAL+SPORT360.fr": "Canal+Sport 360 (France)",
 "430106": "Canal+ Premier League (France)",
 "infosport+.ch": "Infosport+ (Switzerland)",
 "GOLF+.ch": "Canal+ Golf (Switzerland)",
 "CANAL+LIVE.1.fr": "Canal+ Live 1 (France)",
 "CANAL+LIVE.2.fr": "Canal+ Live 2 (France)",
 "CANAL+LIVE.3.fr": "Canal+ Live 3 (France)",
 "CANAL+LIVE.4.fr": "Canal+ Live 4 (France)",
 "CANAL+LIVE.5.fr": "Canal+ Live 5 (France)",
 "CANAL+LIVE.6.fr": "Canal+ Live 6 (France)",
 "CANAL+LIVE.7.fr": "Canal+ Live 7 (France)",
 "CANAL+LIVE.8.fr": "Canal+ Live 8 (France)",
 "CANAL+LIVE.9.fr": "Canal+ Live 9 (France)",
 "CANAL+LIVE.10.fr": "Canal+ Live 10 (France)",
 "CANAL+LIVE.11.fr": "Canal+ Live 11 (France)",
 "CANAL+LIVE.12.fr": "Canal+ Live 12 (France)",
 "CANAL+LIVE.13.fr": "Canal+ Live 13 (France)",
 "CANAL+LIVE.14.fr": "Canal+ Live 14 (France)",
 "CANAL+LIVE.15.fr": "Canal+ Live 15 (France)",
 "CANAL+LIVE.16.fr": "Canal+ Live 16 (France)",
 "CANAL+LIVE.17.fr": "Canal+ Live 17 (France)",
 "CANAL+LIVE.18.fr": "Canal+ Live 18 (France)",
 "CANAL+LIVE.19.fr": "Canal+ Live 19 (France)",
 "beinsports1.fr": "beIN Sports 1 France (France)",
 "beinsports2.fr": "beIN Sports 2 France (France)",
 "beinsports3.fr": "beIN Sports 3 France (France)",
 "beinsportsmax4.fr": "beIN Sports Max 4 France (France)",
 "beinsportsmax5.fr": "beIN Sports  Max 5 France (France)",
 "beinsportsmax6.fr": "beIN Sports Max 6 France (France)",
 "beinsportsmax7.fr": "beIN Sports Max 7 France (France)",
 "beinsportsmax8.fr": "beIN Sports Max 8 France (France)",
 "beinsportsmax9.fr": "beIN Sports Max 9 France (France)",
 "beinsportsmax10.fr": "beIN Sports Max 10 France (France)",
 "beIN_SPORTS1_DIGITAL_Mono_AR.bein": "beIN Sports 1 MENA (MENA)",
 "beIN_SPORTS2_DIGITAL_Mono_AR.bein": "beIN Sports 2 MENA (MENA)",
 "beIN_SPORTS3_DIGITAL_Mono_AR.bein": "beIN Sports 3 MENA (MENA)",
 "beIN_SPORTS4_DIGITAL_Mono_AR.bein": "beIN Sports 4 MENA (MENA)",
 "beIN_SPORTS5_DIGITAL_Mono_AR.bein": "beIN Sports 5 MENA (MENA)",
 "beIN_SPORTS6_DIGITAL_Mono-d-1_AR.bein": "beIN Sports 6 MENA (MENA)",
 "beIN_SPORTS7_DIGITAL_Mono_AR.bein": "beIN Sports 7 MENA (MENA)",
 "logos-_beINSPORTS8_AR.bein": "beIN Sports 8 MENA (MENA)",
 "logos-_beINSPORTS9_AR.bein": "beIN Sports 9 MENA (MENA)",
 "beIN_SPORTS1_FRENCH_Digital_Mono_AR.bein": "beIN Sports Frensh 1 (MENA)",
 "beIN_SPORTS2_FRENCH_Digital_Mono_AR.bein": "beIN Sports Frensh 2 (MENA)",
 "beIN_SPORTS1_ENGLISH_Digital_Mono_AR.bein": "beIN Sports English 1 (MENA)",
 "beIN_SPORTS2_ENGLISH_Digital_Mono_AR.bein": "beIN Sports English 2 (MENA)",
 "bein_SPORTS_FTA_DIGITAL_Mono_AR.bein": "beIN Sports Global (MENA)",
 "beIN_SPORTS_XTRA1_Digital_Mono_AR.bein": "beIN Sports Xtra 1 (MENA)",
 "beIN_SPORTS_XTRA2_Digital_Mono_AR.bein": "beIN Sports Xtra 2 (MENA)",
 "beIN.SPORTS.1.my": "beIN Sports Malaysia 1 (Malaysia)",
 "beIN.SPORTS.(HD).sg": "beIN Sports Singapore (Singapore)",
 "beIN.SPORTS.2.(HD).sg": "beIN Sports Singapore 2 (Singapore)",
 "beIN.SPORTS.3.(HD).sg": "beIN Sports Singapore 3 (Singapore)",
 "beIN.SPORTS.4.(HD).sg": "beIN Sports Singapore 4 (Singapore)",
 "beIN.SPORTS.5.(HD).sg": "beIN Sports Singapore 5 (Singapore)",
 "Bein.1.id": "beIN Sports Singapore 1 (Indonesia)",
 "Bein.2.id": "beIN Sports Singapore 2 (Indonesia)",
 "Bein.3.id": "beIN Sports Singapore 3 (Indonesia)",
 "beINSports1.au.teams": "beIN Sports Australia 1 (Australia)",
 "beINSports2.au.teams": "beIN Sports Australia 2 (Australia)",
 "beINSports3.au.teams": "beIN Sports Australia 3 (Australia)",
 "beIN.Sports.USA.HD.us2": "beIN Sports USA (USA)",
 "Beinsports.tr": "beIN Sports 1 Turkey (Turkey)",
 "Beinsports.2.tr": "beIN Sports 2 Turkey (Turkey)",
 "Beinsports.3.tr": "beIN Sports 3 Turkey (Turkey)",
 "Beinsports.4.tr": "beIN Sports 4 Turkey (Turkey)",
 "Beinsports.5.tr": "beIN Sports 5 Turkey (Turkey)",
 "SkySp.PL.HD.uk": "Sky Sports Premier League (United Kingdom)",
 "SkySp.Fball.HD.uk": "Sky Sports Football (United Kingdom)",
 "SkySp.ActionHD.uk": "Sky Sports Action (United Kingdom)",
 "SkySp+HD.uk": "Sky Sports+ (United Kingdom)",
 "SkySp.News.HD.uk": "Sky Sports News (United Kingdom)",
 "Sky.Sports.NFL.uk": "Sky Sports NFL (United Kingdom)",
 "SkySp.Golf.HD.uk": "Sky Sports Golf (United Kingdom)",
 "SkySpCricket.HD.uk": "Sky Sports Cricket (United Kingdom)",
 "SkySp.Racing.HD.uk": "Sky Sports Racing (United Kingdom)",
 "Sky.Sport.1.nz": "Sky Sport 1 NZ (New Zealand)",
 "Sky.Sport.2.nz": "Sky Sport 2 NZ (New Zealand)",
 "Sky.Sport.3.nz": "Sky Sport 3 NZ (New Zealand)",
 "Sky.Sport.4.nz": "Sky Sport 4 NZ (New Zealand)",
 "Sky.Sport.5.nz": "Sky Sport 5 NZ (New Zealand)",
 "Sky.Sport.6.nz": "Sky Sport 6 NZ (New Zealand)",
 "Sky.Sport.7.nz": "Sky Sport 7 NZ (New Zealand)",
 "Sky.Sport.8.nz": "Sky Sport 8 NZ (New Zealand)",
 "Sky.Sport.9.nz": "Sky Sport 9 NZ (New Zealand)",
 "Sky.Sport.Select.nz": "Sky Sport Select NZ (New Zealand)",
 "SkySportTopEvent.de": "Sky Sport Top Event (Germany)",
 "Sky.Sport.Premier.League.de": "Sky Sport Premier League (Germany)",
 "SkySportMix.de": "Sky Sport Mix (Germany)",
 "Sky.Sport.F1.de": "Sky Sport F1 (Germany)",
 "Sky.Sport.Golf.de": "Sky Sport Golf (Germany)",
 "Sky.Sport.News.de": "Sky Sport News (Germany)",
 "Sky.Sport.Bundesliga.de": "Sky Sport Bundesliga (Germany)",
 "Sky.Sport.Bundesliga.1.de": "Sky Sport Bundesliga 1 (Germany)",
 "Sky.Sport.Bundesliga.2.de": "Sky Sport Bundesliga 2 (Germany)",
 "Sky.Sport.Bundesliga.3.de": "Sky Sport Bundesliga 3 (Germany)",
 "Sky.Sport.Bundesliga.4.de": "Sky Sport Bundesliga 4 (Germany)",
 "Sky.Sport.Bundesliga.5.de": "Sky Sport Bundesliga 5 (Germany)",
 "Sky.Sport.Bundesliga.6.de": "Sky Sport Bundesliga 6 (Germany)",
 "Sky.Sport.Bundesliga.7.de": "Sky Sport Bundesliga 7 (Germany)",
 "Sky.Sport.Bundesliga.8.de": "Sky Sport Bundesliga 8 (Germany)",
 "Sky.Sport.Bundesliga.9.de": "Sky Sport Bundesliga 9 (Germany)",
 "Sky.Sport.Bundesliga.10.de": "Sky Sport Bundesliga 10 (Germany)",
 "Sky.Sport.1.de": "Sky Sport Deutschland 1 (Germany)",
 "Sky.Sport.2.de": "Sky Sport Deutschland 2 (Germany)",
 "Sky.Sport.3.de": "Sky Sport Deutschland 3 (Germany)",
 "Sky.Sport.4.de": "Sky Sport Deutschland 4 (Germany)",
 "Sky.Sport.5.de": "Sky Sport Deutschland 5 (Germany)",
 "Sky.Sport.6.de": "Sky Sport Deutschland 6 (Germany)",
 "Sky.Sport.7.de": "Sky Sport Germany 7 (Germany)",
 "Sky.Sport.8.de": "Sky Sport Germany 8 (Germany)",
 "Sky.Sport.9.de": "Sky Sport Germany 9 (Germany)",
 "Sky.Sport.10.de": "Sky Sport Germany 10 (Germany)",
 "canalplussport.pl": "Canal+ Sport Poland (Poland)",
 "canalplussport2.pl": "Canal+ Sport 2 Poland (Poland)",
 "canalplussport3.pl": "Canal+ Sport 3 Poland (Poland)",
 "canalplussport4.pl": "Canal+ Sport 4 Poland (Poland)",
 "canalplussport5.pl": "Canal+ Sport 5 Poland (Poland)",
 "canalplus360.pl": "Canal+ 360 Poland (Poland)",
 "canalplusnow.pl": "Canal+ Now (Poland)",
 "canalplusextra1.pl": "Canal+ Extra 1 (Poland)",
 "canalplusextra2.pl": "Canal+ Extra 2 (Poland)",
 "canalplusextra3.pl": "Canal+ Extra 3 (Poland)",
 "canalplusextra4.pl": "Canal+ Extra 4 (Poland)",
 "canalplusextra5.pl": "Canal+ Extra 5 (Poland)",
 "canalplusextra6.pl": "Canal+ Extra 6 (Poland)",
 "canalplusextra7.pl": "Canal+ Extra 7 (Poland)",
 "CANAL+.EXTRA.8.HD.pl": "Canal+ Extra 8 (Poland)",
 "CANAL+.EXTRA.1.HD.pl": "Canal+ Extra 9 (Poland)",
 "canalpluslive1.pl": "Canal+ Live 1 (Poland)",
 "canalpluslive2.pl": "Canal+ Live 2 (Poland)",
 "canalpluslive3.pl": "Canal+ Live 3 (Poland)",
 "canalpluslive4.pl": "Canal+ Live 4 (Poland)",
 "canalpluslive5.pl": "Canal+ Live 5 (Poland)",
 "canalpluslive6.pl": "Canal+ Live 6 (Poland)",
 "DAZN.1.fr": "DAZN 1 France (France)",
 "DAZN.1.de": "DAZN 1 Germany (Germany)",
 "DAZN.2.de": "DAZN 2 Germany (Germany)",
 "DAZN.1.pt": "DAZN 1 Portugal (Portugal)",
 "DAZN.2.pt": "DAZN 2 Portugal (Portugal)",
 "DAZN.3.pt": "DAZN 3 Portugal (Portugal)",
 "DAZN.4.pt": "DAZN 4 Portugal (Portugal)",
 "DAZN.5.pt": "DAZN 5 Portugal (Portugal)",
 "DAZN1.es": "DAZN 1 Spain (Spain)",
 "DAZN2.es": "DAZN 2 Spain (Spain)",
 "DAZN3.es": "DAZN 3 Spain (Spain)",
 "DAZN4.es": "DAZN 4 Spain (Spain)",
 "DAZNF1.es": "DAZN F1 Spain (Spain)",
 "DAZNLaLiga.es": "DAZN LaLiga (Spain)",
 "DAZNLaLiga.2.es": "DAZN LaLiga 2 (Spain)",
 "DAZNProLeague1NL.be": "DAZN Pro League 1 (Belgium)",
 "DAZNProLeague2NL.be": "DAZN Pro League 2 (Belgium)",
 "DAZNProLeague1FR.be": "DAZN Pro League 1 FR (Belgium)",
 "DAZNProLeague2FR.be": "DAZN Pro League 2 FR (Belgium)",
 "Now.Sports.1.hk": "Now Sports 1 (Hong Kong)",
 "Now.Sports.4.hk": "Now Sports 4 (Hong Kong)",
 "Now.Sports.5.hk": "Now Sports 5 (Hong Kong)",
 "Now.Sports.6.hk": "Now Sports 6 (Hong Kong)",
 "Now.Sports.7.hk": "Now Sports 7 (Hong Kong)",
 "Now.Sports.Prime.hk": "Now Sports Prime (Hong Kong)",
 "NowSportsPremierLeagueTV.hk": "Now Sports Premier League TV (Hong Kong)",
 "NowSportsPremierLeague1.hk": "Now Sports Premier League 1 (Hong Kong)",
 "NowSportsPremierLeague2.hk": "Now Sports Premier League 2 (Hong Kong)",
 "Now.Sports.Premier.League.3.hk": "Now Sports Premier League 3 (Hong Kong)",
 "NowSportsPremierLeague4.hk": "Now Sports Premier League 4 (Hong Kong)",
 "Now.Sports.Premier.League.5.hk": "Now Sports Premier League 5 (Hong Kong)",
 "Now.Sports.Premier.League.6.hk": "Now Sports Premier League 6 (Hong Kong)",
 "Now.Sports.Premier.League.7.hk": "Now Sports Premier League 7 (Hong Kong)",
 "Hub.Sports.1.HD.sg": "Hub Sports 1 (Singapore)",
 "Hub.Sports.2.HD.sg": "Hub Sports 2 (Singapore)",
 "Hub.Sports.3.HD.sg": "Hub Sports 3 (Singapore)",
 "Hub.Sports.4.HD.sg": "Hub Sports 4 (Singapore)",
 "Hub.Sports.6.HD.sg": "Hub Sports 6 (Singapore)",
 "Hub.Sports.7.HD.sg": "Hub Sports 7 (Singapore)",
 "Hub.Sports.8.HD.sg": "Hub Sports 8 (Singapore)",
 "Hub.Sports.5.HD.sg": "Hub Sports 5 (Singapore)",
 "Hub.Premier.1.sg": "Hub Premier 1 (Singapore)",
 "Hub.Premier.2.sg": "Hub Premier 2 (Singapore)",
 "Hub.Premier.3.sg": "Hub Premier 3 (Singapore)",
 "Hub.Premier.4.sg": "Hub Premier 4 (Singapore)",
 "Hub.Premier.5.sg": "Hub Premier 5 (Singapore)",
 "Hub.Premier.6.sg": "Hub Premier 6 (Singapore)",
 "Hub.Premier.7.sg": "Hub Premier 7 (Singapore)",
 "Hub.Premier.8.sg": "Hub Premier 8 (Singapore)",
 "Hub.Premier.9.sg": "Hub Premier 9 (Singapore)",
 "Hub.Premier.10.sg": "Hub Premier 10 (Singapore)",
 "Hub.Premier.11.sg": "Hub Premier 11 (Singapore)",
 "Astro.Football.my": "Astro Football (Malaysia)",
 "Astro.Grandstand.my": "Astro Grandstand (Malaysia)",
 "Astro.Sports.Plus.my": "Astro Sports Plus (Malaysia)",
 "Astro.Premier.League.my": "Astro Premier League (Malaysia)",
 "Astro.Premier.League.2.my": "Astro Premier League 2 (Malaysia)",
 "Astro.Premier.League.3.my": "Astro Premier League 3 (Malaysia)",
 "Astro.Arena.my": "Astro Arena (Malaysia)",
 "Astro.Arena.2.my": "Astro Stadium (Malaysia)",
 "Astro.Bola.my": "Astro Bola (Malaysia)",
 "Astro.Cricket.my": "Astro Cricket (Malaysia)",
 "Movistar.Plus+.es": "Movistar+ (Spain)",
 "M+.LALIGA.TV.es": "LaLiga TV por M+ (Spain)",
 "M+.LALIGA.TV.2.es": "LaLiga TV 2 por M+ (Spain)",
 "M+.LALIGA.TV.3.es": "LaLiga TV 3 por M+ (Spain)",
 "M+.LALIGA.TV.4.es": "LaLiga TV 4 por M+ (Spain)",
 "LaLiga.TV.Hypermotion.es": "LaLiga TV Hypermotion (Spain)",
 "LaLiga.TV.Hypermotion.2.es": "LaLiga TV Hypermotion 2 (Spain)",
 "Movistar.Deportes.2.es": "Deportes 2 por M+ (Spain)",
 "Movistar.Deportes.3.es": "Deportes 3 por M+ (Spain)",
 "Movistar.Liga.de.Campeones.es": "Liga de Campeones (Spain)",
 "Movistar.Liga.de.Campeones.2.es": "Liga de Campeones 2 por M+ (Spain)",
 "Movistar.Liga.de.Campeones.3.es": "Liga de Campeones 3 por M+ (Spain)",
 "Movistar.Liga.de.Campeones.4.es": "Liga de Campeones 4 por M+ (Spain)",
 "Movistar.Liga.de.Campeones.5.es": "Liga de Campeones 5 por M+ (Spain)",
 "Movistar.Liga.de.Campeones.6.es": "Liga de Campeones 6 por M+ (Spain)",
 "Movistar.Liga.de.Campeones.7.es": "Liga de Campeones 7 por M+ (Spain)",
 "Movistar.Liga.de.Campeones.8.es": "Liga de Campeones 8 por M+ (Spain)",
 "Movistar.Liga.de.Campeones.9.es": "Liga de Campeones 9 por M+ (Spain)",
 "Movistar.Liga.de.Campeones.10.es": "Liga de Campeones 10 por M+ (Spain)",
 "Movistar.Liga.de.Campeones.11.es": "Liga de Campeones 11 por M+ (Spain)",
 "Movistar.Liga.de.Campeones.12.es": "Liga de Campeones 12 por M+ (Spain)",
 "Movistar.Liga.de.Campeones.13.es": "Liga de Campeones 13 por M+ (Spain)",
 "#Vamos.es": "Vamos por M+ (Spain)",
 "M+.Vamos.2.es": "Vamos 2 por M+ (Spain)",
 "M+.Vamos.3.es": "Vamos 3 por M+ (Spain)",
 "Movistar.Golf.es": "M+ Glof (Spain)",
 "Movistar.Golf.2.es": "M+ Glof 2 (Spain)",
 "M+Baloncesto.es": "Baloncesto Por M+ (Spain)",
 "M+Baloncesto2.es": "Baloncesto 2 Por M+ (Spain)",
 "M+Baloncesto3.es": "Baloncesto 3 Por M+ (Spain)",
 "LaLiga.TV.Hypermotion.3.es": "LaLiga TV Hypermotion 3 (Spain)",
 "Movistar.Deportes.es": "Deportes por M+ (Spain)",
 "Movistar.Deportes.4.es": "Deportes 4 por M+ (Spain)",
 "Movistar.Deportes.5.es": "Deportes 5 por M+ (Spain)",
 "Movistar.Deportes.6.es": "Deportes 6 por M+ (Spain)",
 "Movistar.Liga.de.Campeones.14.es": "Liga de Campeones 14 por M+ (Spain)",
 "Movistar.Liga.de.Campeones.15.es": "Liga de Campeones 15 por M+ (Spain)",
 "Movistar.Liga.de.Campeones.16.es": "Liga de Campeones 16 por M+ (Spain)",
 "Movistar.Liga.de.Campeones.17.es": "Liga de Campeones 17 por M+ (Spain)",
 "Movistar.Liga.de.Campeones.18.es": "Liga de Campeones 18 por M+ (Spain)",
 "Movistar.Liga.de.Campeones.19.es": "Liga de Campeones 19 por M+ (Spain)",
 "Viasport1.no": "V Sport 1 (Norway)",
 "Viasport2.no": "V Sport 2 (Norway)",
 "Viasport3.no": "V Sport 3 (Norway)",
 "Viasport+.no": "V Sport+ (Norway)",
 "VsportPremierLeague.no": "V Sport Premier League (Norway)",
 "VsportPremierLeague1.no": "V Sport Premier League 1 (Norway)",
 "VsportPremierLeague2.no": "V Sport Premier League 2 (Norway)",
 "VsportPremierLeague3.no": "V Sport Premier League 3 (Norway)",
 "VsportPremierLeague4.no": "V Sport Premier League 4 (Norway)",
 "[VIASPHD].V.Sport.1.HD.se": "V Sport 1 (Sweden)",
 "[VIAFOHD].V.Sport.Fotboll.HD.se": "V Sport Football (Sweden)",
 "[VSSPXHD].V.Sport.Premium.HD.se": "V Sport Premium (Sweden)",
 "[VSSPXHD].V.Sport.Extra.HD.se": "V Sport Extra (Sweden)",
 "[VSPOVIS].V.Sport.Vinter.se": "V Sport Vinter (Sweden)",
 "[VIASPHD].V.Sport.Golf.HD.se": "V Sport Golf (Sweden)",
 "France.3.fr": "France 3 (France)",
 "France.4..fr": "France 4 (France)",
 "France.5..fr": "France 5 (France)",
 "W9.fr": "W9 (France)",
 "W-Sport.pt": "W-Sport | FR (Portugal)",
 "RTL.9.fr": "RTL 9 (France)",
 "OLPLAY.fr": "OL Play (France)",
 "TFX.fr": "TFX (France)",
 "TMC.fr": "TMC (France)",
 "La.chaine.l’Équipe.fr": "La chaîne L'Équipe (France)",
 "480057": "Play Sports 1 (Belgium)",
 "480054": "Play Sports 2 (Belgium)",
 "VOOsport.World.1.be": "Voo Sport World 1 (Belgium)",
 "VOOsport.World.2.be": "Voo Sport World 2 (Belgium)",
 "VOOsport.World.3.be": "Voo Sport World 3 (Belgium)",
 "LA.UNE.be": "La Une (Belgium)",
 "TIPIK.be": "Tippik (Belgium)",
 "La.trois.be": "La Trois (Belgium)",
 "VRT.1.nl": "VRT 1 (Netherlands)",
 "VRT.CANVAS.nl": "Canvas (Netherlands)",
 "RTL.Club.be": "RTL Club (Belgium)",
 "RTL.TVI.be": "RTL Club tvi (Belgium)",
 "PLUG.RTL.be": "RTL Club Plug (Belgium)",
 "RTS.1.ch": "RTS 1 (Switzerland)",
 "RTS.2.ch": "RTS 2 (Switzerland)",
 "RSI.La.1.ch": "RSI LA 1 (Switzerland)",
 "RSI.LA.2.ch": "RSI LA 2 (Switzerland)",
 "SRF.1.ch": "SRF 1 (Switzerland)",
 "SRF.zwei.ch": "SRF Zwei (Switzerland)",
 "SRF.info.ch": "SRF Info (Switzerland)",
 "blue.Sport.D.1.ch": "Blue Sport D1 (Switzerland)",
 "blue.Sport.D.2.ch": "Blue Sport D2 (Switzerland)",
 "blue.Zoom.D.ch": "Blue Sport Zoom D (Switzerland)",
 "blue.Zoom.F.ch": "Blue Sport Zoom F (Switzerland)",
 "blue.Sport.1.Live.ch": "Blue Sport 1 Live (Switzerland)",
 "blue.Sport.2.Live.ch": "Blue Sport 2 Live (Switzerland)",
 "blue.Sport.3.Live.ch": "Blue Sport 3 Live (Switzerland)",
 "blue.Sport.5.Live.ch": "Blue Sport 4 Live (Switzerland)",
 "TNT.Sports.1.HD.uk": "TNT Sports 1 (United Kingdom)",
 "TNT.Sports.2.HD.uk": "TNT Sports 2 (United Kingdom)",
 "TNT.Sports.3.HD.uk": "TNT Sports 3 (United Kingdom)",
 "TNT.Sports.4.HD.uk": "TNT Sports 4 (United Kingdom)",
 "TNT.Sports.5.HD.uk": "TNT Sports 5 (United Kingdom)",
 "Premier.Sports.1.HD.uk": "Premier Sports 1 (United Kingdom)",
 "Premier.Sports.2.HD.uk": "Premier Sports 2 (United Kingdom)",
 "Premier.Sports.1.HD.ie": "Premier Sports 1 (Ireland)",
 "Premier.Sports.2.HD.ie": "Premier Sports 2 (Ireland)",
 "LFCTV.HD.uk": "Liverpool (United Kingdom)",
 "MUTV.HD.uk": "MUTV (United Kingdom)",
 "BBC.One.Lon.HD.uk": "BBC One (United Kingdom)",
 "BBC.Two.HD.uk": "BBC Two (United Kingdom)",
 "BBC.Three.HD.uk": "BBC Three (United Kingdom)",
 "ITV.Quiz.uk": "ITV Quiz (United Kingdom)",
 "U.and.alibi.HD.uk": "U&ALIBI (United Kingdom)",
 "UTV.uk": "UTV (United Kingdom)",
 "BBCScotlandHD.uk": "BBC Scotland (United Kingdom)",
 "BBC.ALBA.HD.uk": "BBC Alba (United Kingdom)",
 "BBC.One.NI.HD.uk": "BBC One Northern Ireland (United Kingdom)",
 "BBC.Two.NI.HD.uk": "BBC Two Northern Ireland (United Kingdom)",
 "ITV1.HD.uk": "itv 1 (United Kingdom)",
 "ITV2.HD.uk": "itv 2 (United Kingdom)",
 "ITV3.HD.uk": "itv 3 (United Kingdom)",
 "ITV4.HD.uk": "itv 4 (United Kingdom)",
 "E4.HD.uk": "E4 (United Kingdom)",
 "4seven.uk": "4 Seven (United Kingdom)",
 "More4.HD.uk": "More 4 (United Kingdom)",
 "Channel.4.HD.uk": "Channel 4 (United Kingdom)",
 "Channel.5.HD.uk": "Channel 5 (United Kingdom)",
 "Virgin.Media.One.HD.uk": "Virgin Media One (United Kingdom)",
 "Virgin.Media.Two.HD.uk": "Virgin Media Tow (United Kingdom)",
 "Virgin.Media.Three.uk": "Virgin Media Three (United Kingdom)",
 "RTE.One.HD.ie": "RTE ONE (Ireland)",
 "RTE.Two.HD.ie": "RTE 2 (Ireland)",
 "STV.HD.uk": "STV (United Kingdom)",
 "S4C.HD.uk": "S4C (United Kingdom)",
 "TUDN.us2.teams": "TUDN (USA)",
 "465006": "USA Network (USA)",
 "NBC.East.Stream.us2.teams": "NBC East (USA)",
 "UNIVERSO.HD.us2.teams": "NBC Universo (USA)",
 "NBC.Sports.Now.us2.teams": "NBC Sports Now (USA)",
 "NBC.Sports.California.SAT.us2.teams": "NBC Sports California (USA)",
 "NBC.Sports.Boston.HD.us2.teams": "NBC Sports Boston (USA)",
 "NBC.Sports.Bay.Area.HD.us2.teams": "NBC Sports Bay Area (USA)",
 "Telemundo.Satellite.Feed.Pacific.us2.teams": "Telemundo (USA)",
 "15dfb8d87e3ee7ebe4d4476d1d19eaae.teams": "Telemundo Deportes Ahora (USA)",
 "e6f5a623c45d5757a50e602eb0591f62": "Noticias Telemundo Ahora (USA)",
 "8e0bb4b7ca7c5ea1af52427462297f38": "Telemundo Al Día (USA)",
 "Univision.Network.HD.us2.teams": "Univision (USA)",
 "CHSN.Chicago.Sports.Network.us2.teams": "Chicago Sports Network (USA)",
 "TyC.Sports.Internacional.USA.us2.teams": "TyC Sports International (USA)",
 "CBS.Sports.Network.HD.us2.teams": "CBS Sports Network (USA)",
 "CBS.Sports.Golazo.Network.us2.teams": "CBS Sports Golazo Network (USA)",
 "ESPN.HD.us2.teams": "ESPN (USA)",
 "ESPN2.HD.us2.teams": "ESPN 2 (USA)",
 "ESPN.Deportes.HD.us2.teams": "ESPN Deportes (USA)",
 "ESPNU.HD.us2.teams": "ESPNU (USA)",
 "ESPNEWS.HD.us2.teams": "ESPNews (USA)",
 "SEC.Network.HD.us2.teams": "SEC Network (USA)",
 "ACC.Network.us2.teams": "ESPN ACCN (USA)",
 "ACC.Digital.Network.us2.teams": "ACC Digital Network (USA)",
 "FS1.Fox.Sports.1.HD.us2.teams": "Fox Sports 1 (USA)",
 "FS2.Fox.Sports.2.HD.us2.teams": "Fox Sports 2 (USA)",
 "Fox.Deportes.HD.us2.teams": "Fox Deportes (USA)",
 "Fox.Soccer.Plus.HD.us2.teams": "Fox Soccer Plus (USA)",
 "SNY.SportsNet.New.York.HD.us2.teams": "SNY (USA)",
 "New.England.Sports.Network.HD.us2.teams": "NESN (USA)",
 "NESN+.New.England.Sports.Network.Plus.us2.teams": "NESN+ (USA)",
 "Yes.Network.us2.teams": "Yes Network (USA)",
 "UniMas.us2.teams": "Unimas (USA)",
 "NBA.TV.HD.us2.teams": "NBA TV (USA)",
 "Marquee.Sports.Network.HD.us2.teams": "Marquee Sports Network (USA)",
 "b4273871759a5631bd536d2214f175e5.teams": "Fubo Sports Network (USA)",
 "Golf.Channel.HD.us2.teams": "Golf Channel (USA)",
 "SportsGrid.us2.teams": "SportsGrid (USA)",
 "Altitude.Sports.us2.teams": "Altitude Network (USA)",
 "Sportsman.Channel.us2.teams": "Sportsman Channel (USA)",
 "Monumental.Sports.Network.HD.us2.teams": "Monumental Sports Network (USA)",
 "TNT.HD.us2": "TNT East (USA)",
 "TNT.HD.(Pacific).us2": "TNT West (USA)",
 "MSG.SportsZone.us2.teams": "MSG (USA)",
 "TSN.1.ca2.teams": "TSN 1 (Canada)",
 "TSN.2.HD.ca2.teams": "TSN 2 (Canada)",
 "TSN.3.HD.ca2.teams": "TSN 3 (Canada)",
 "TSN.4.HD.ca2.teams": "TSN 4 (Canada)",
 "TSN.5.ca2.teams": "TSN 5 (Canada)",
 "TSNTheOcho.ca": "TSN The Ocho (Canada)",
 "Sportsnet.World.ca2.teams": "Sportsnet World (Canada)",
 "Sportsnet.One.ca2.teams": "Sportsnet One (Canada)",
 "Sportsnet.360.HD.ca2.teams": "Sportsnet 360 (Canada)",
 "Sportsnet.Ontario.HD.ca2.teams": "Sportsnet Ontario (Canada)",
 "Sportsnet.East.HD.ca2.teams": "Sportsnet East (Canada)",
 "Sportsnet.West.HD.ca2.teams": "Sportsnet West (Canada)",
 "Sportsnet.(Pacific).ca2.teams": "Sportsnet Pacific (Canada)",
 "TVA.Sports.HD.ca2": "TVA Sports (Canada)",
 "TVA.Sports.2.HD.ca2": "TVA Sports 2 (Canada)",
 "Réseau.des.Sports.(RDS).HD.ca2": "RDS (Canada)",
 "RDS2.ca2": "RDS 2 (Canada)",
 "One.Soccer.ca2": "One Soccer (Canada)",
 "Fox.Sports.Racing.HD.ca2": "Fox Racing (Canada)",
 "FoxCricket.au": "Fox Sports 501 (Australia)",
 "FoxLeague.au": "Fox Sports 502 (Australia)",
 "FoxSports503.au": "Fox Sports 503 (Australia)",
 "FoxFooty.au": "Fox Sports 504 (Australia)",
 "FoxSports505.au": "Fox Sports 505 (Australia)",
 "FoxSports506.au": "Fox Sports 506 (Australia)",
 "FoxSportsMore.au": "Fox Sports 507 (Australia)",
 "FoxSportsNews.au": "Fox Sports News (Australia)",
 "SBSSydney.au": "SBS Sydney (Australia)",
 "SBSMelbourne.au": "SBS Melbourne (Australia)",
 "SBSVicelandSydney.au": "SBS2 National (Australia)",
 "La.2.es": "La 2 (Spain)",
 "Teledeporte.es": "Teledeporte (Spain)",
 "Antena.3.es": "Antena 3 (Spain)",
 "Cuatro.es": "Cuatro (Spain)",
 "Telecinco.es": "Telecinco (Spain)",
 "laSexta.es": "La Sexta (Spain)",
 "Real.Madrid.TV.es": "Real Madrid TV (Spain)",
 "BetisTV.es": "Betis TV (Spain)",
 "SPORT.TV1.HD.pt": "Sport TV 1 (Portugal)",
 "SPORT.TV2.HD.pt": "Sport TV 2 (Portugal)",
 "SPORT.TV3.HD.pt": "Sport TV 3 (Portugal)",
 "SPORT.TV4.HD.pt": "Sport TV 4 (Portugal)",
 "SPORT.TV5.HD.pt": "Sport TV 5 (Portugal)",
 "Sport.TV.6.HD.pt": "Sport TV 6 (Portugal)",
 "Sport.TV.7.HD.pt": "Sport TV 7 (Portugal)",
 "SPORT.TV+.HD.pt": "Sport TV+ (Portugal)",
 "Canal.11.HD.pt": "Canal 11 (Portugal)",
 "BTV1.HD.pt": "BTV (Portugal)",
 "Sporting.TV.HD.pt": "Sporting TV (Portugal)",
 "RTP.1.HD.pt": "RTP 1 (Portugal)",
 "TVI.HD.pt": "tvi (Portugal)",
 "sportdigitalfussball.de": "Sportdigital FUSSBALL (Germany)",
 "SportDigital1+.de": "Sportdigital1+ (Germany)",
 "DF1.de": "DF1 (Germany)",
 "SPORT1.de": "Sport1 | DE (Germany)",
 "eSportsONE.de": "ESport1 (Germany)",
 "DFB.Play.de": "BDF.TV (Germany)",
 "MS.Sport.de": "MS Sport (Germany)",
 "MSGOLF1.de": "MS Golf 1 (Germany)",
 "MSGOLF2.de": "MS Golf 2 (Germany)",
 "morethansports.de": "More Than Sports TV (Germany)",
 "Das.Erste.de": "Das Erste (Germany)",
 "ZDF.de": "ZDF (Germany)",
 "RTL.de": "RTL Germany (Germany)",
 "SAT.1.de": "Sat.1 (Germany)",
 "ProSieben.de": "ProSieben (Germany)",
 "Sky.Sport.Austria.HD.de": "Sky Sport Austria 1 (Germany)",
 "Sky.Sport.Austria.2.HD.de": "Sky Sport Austria 2 (Germany)",
 "Sky.Sport.Austria.3.HD.de": "Sky Sport Austria 3 (Germany)",
 "Sky.Sport.Austria.4.HD.de": "Sky Sport Austria 4 (Germany)",
 "Sky.Sport.Austria.5.HD.de": "Sky Sport Austria 5 (Germany)",
 "Sky.Sport.Austria.6.HD.de": "Sky Sport Austria 6 (Germany)",
 "Sky.Sport.Austria.7.HD.de": "Sky Sport Austria 7 (Germany)",
 "Servus.TV.at": "Servus TV (Austria)",
 "ORF.SPORT.+.de": "ORF Sport + (Germany)",
 "ORF.1.de": "ORF 1 (Germany)",
 "Laola1TV.at": "Laola1 (Austria)",
 "Ziggo.Sport.1.nl": "Ziggo Sport (Netherlands)",
 "Ziggo.Sport.2.nl": "Ziggo Sport 2 (Netherlands)",
 "Ziggo.Sport.3.nl": "Ziggo Sport 3 (Netherlands)",
 "Ziggo.Sport.4.nl": "Ziggo Sport 4 (Netherlands)",
 "Ziggo.Sport.5.nl": "Ziggo Sport 5 (Netherlands)",
 "Ziggo.Sport.6.nl": "Ziggo Sport 6 (Netherlands)",
 "ESPN.nl": "ESPN (Netherlands)",
 "ESPN.2.nl": "ESPN 2 (Netherlands)",
 "ESPN.3.nl": "ESPN 3 (Netherlands)",
 "ESPN.4.nl": "ESPN 4 (Netherlands)",
 "Viaplay.TV.nl": "Viaplay TV (Netherlands)",
 "Viaplay.TV+.nl": "Viaplay TV+ (Netherlands)",
 "NPO.1.nl": "NPO 1 (Netherlands)",
 "NPO.2.nl": "NPO 2 (Netherlands)",
 "NPO.3.nl": "NPO 3 (Netherlands)",
 "NPO.1.Extra.nl": "NPO 1 Extra (Netherlands)",
 "NPO.2.Extra.nl": "NPO 2 Extra (Netherlands)",
 "polsatsport1.pl": "Polsat Sport 1 (Poland)",
 "polsatsport2.pl": "Polsat Sport 2 (Poland)",
 "polsatsport3.pl": "Polsat Sport 3 (Poland)",
 "polsatsportpremium1.pl": "Polsat Sport Premium 1 (Poland)",
 "polsatsportpremium2.pl": "Polsat Sport Premium 2 (Poland)",
 "polsatsportextra1.pl": "Polsat Sport Extra 1 (Poland)",
 "polsatsportextra2.pl": "Polsat Sport Extra 2 (Poland)",
 "polsatsportextra3.pl": "Polsat Sport Extra 3 (Poland)",
 "polsatsportextra4.pl": "Polsat Sport Extra 4 (Poland)",
 "polsatsportfight.pl": "Polsat Sport Fight (Poland)",
 "elevensports1.pl": "Eleven Sports 1 (Poland)",
 "elevensports2.pl": "Eleven Sports 2 (Poland)",
 "elevensports3.pl": "Eleven Sports 3 (Poland)",
 "elevensports4.pl": "Eleven Sports 4 (Poland)",
 "tvpsport.pl": "TVP Sport (Poland)",
 "Digi.Sport.1.HD.ro": "Digi Sport 1 (Romania)",
 "Digi.Sport.2.ro": "Digi Sport 2 (Romania)",
 "Digi.Sport.3.HD.ro": "Digi Sport 3 (Romania)",
 "Digi.Sport.4.HD.ro": "Digi Sport 4 (Romania)",
 "PrimaSport1.ro": "Prima Sport 1 (Romania)",
 "PrimaSport2.ro": "Prima Sport 2 (Romania)",
 "PrimaSport3.ro": "Prima Sport 3 (Romania)",
 "PrimaSport4.ro": "Prima Sport 4 (Romania)",
 "PrimaSport5.ro": "Prima Sport 5 (Romania)",
 "TVR.1.ro": "TVR 1 (Romania)",
 "Eurosport.1.F.ch": "Eurosport 1 (Switzerland)",
 "Eurosport.2.F.ch": "Eurosport 2 (Switzerland)",
 "Eurosport.1.fr": "Eurosport 1 (France)",
 "Eurosport.2.fr": "Eurosport 2 (France)",
 "EUROSPORT.1.HD.tr": "Eurosport 1 (Turkey)",
 "EUROSPORT.2.TR.HD.tr": "Eurosport 2 (Turkey)",
 "Eurosport.1.HD.sk": "Eurosport 1 (Slovakia)",
 "Eurosport.2.HD.sk": "Eurosport 2 (Slovakia)",
 "Eurosport.Italia.it": "Eurosport 1 (Italy)",
 "Eurosport.2.Italia.it": "Eurosport 2 (Italy)",
 "Eurosport.1.de": "Eurosport 1 (Germany)",
 "Eurosport.2.de": "Eurosport 2 (Germany)",
 "Eurosport.1.es": "Eurosport 1 (Spain)",
 "Eurosport.2.es": "Eurosport 2 (Spain)",
 "Eurosport.1.nl": "Eurosport 1 (Netherlands)",
 "Eurosport.2.nl": "Eurosport 2 (Netherlands)",
 "Eurosport.1.HD.pt": "Eurosport 1 (Portugal)",
 "Eurosport.2.HD.pt": "Eurosport 2 (Portugal)",
 "TV2Sport1.no": "TV2 Sport 1 (Norway)",
 "TV2Sport2.no": "TV2 Sport 2 (Norway)",
 "TV2SportPremium.no": "TV2 Sport Premium (Norway)",
 "TV2SportPremium2.no": "TV2 Sport Premium 2 (Norway)",
 "[TV4FOSV].TV4.Fotboll.se": "TV4 Fotbol (Sweden)",
 "[SPORTK].TV4.Sportkanalen.se": "TV4 Sportkanalen (Sweden)",
 "[TV4FOSV].TV4.Hickey.se": "TV4 Hockey (Sweden)",
 "[ATGLIVE].ATG.Live.se": "ATG Live (Sweden)",
 "[KANAL9H].Kanal.9.HD.se": "Kanal 9 (Sweden)",
 "TV.2.Sport.dk": "TV2 Sport (Denmark)",
 "TV.2.Sport.X.dk": "TV2 Sport X (Denmark)",
 "TV3.dk": "TV3 (Denmark)",
 "TV3+.dk": "TV3+ (Denmark)",
 "TV3.MAX.dk": "TV3 Max (Denmark)",
 "TV3.SPORT.dk": "TV3 Sport (Denmark)",
 "SPORT.LIVE.dk": "Sport Live (Denmark)",
 "DR1.dk": "DR 1 (Denmark)",
 "DR2.dk": "DR 2 (Denmark)",
 "Canal.9.dk": "Canal 9 (Denmark)",
 "Sky.Sports.Tennis.HD.ie": "Sky Sports Tennis (Ireland)",
 "Sky.Sport.Tennis.de": "Sky Sport Tennis | DE (Germany)",
 "Sky.Sport.Tennis.it": "Sky Sport Tennis | IT (Italy)",
 "SuperTennis.HD.it": "Super Tennis (Italy)",
 "[TV4TESV].TV4.Tennis.se": "TV4 Tennis (Sweden)",
 "Arena.tenis.rs": "Arena Sport Tenis (Serbia)",
 "Tennis.Channel.HD.us2.teams": "Tennis Channel (USA)",
 "a0b7c0bc09955942866e7072266483c8.teams": "Tennis Channel 2 (USA)",
 "9e545e4543ef52bda9d68842fb583f19": "Pickleball (USA)",
 "TENNIS.za": "SuperSport Tennis (South Africa)",
 "Futbol.tj@SD": "Futbol (Tajikistan)",
 "Go3.Sport.1.lt": "Go3 Sport 1 (Lithuania)",
 "Go3.Sport.2.lt": "Go3 Sport 2 (Lithuania)",
 "Go3.Sport.3.lt": "Go3 Sport 3 (Lithuania)",
 "Go3.Sport.Open.lt": "Go3 Sport Open (Lithuania)",
 "Sport.1.lt": "Sport 1 (Lithuania)",
 "Belarus1.by": "Belarus 1 (Belarus)",
 "Belarus5.by": "Belarus 5 (Belarus)",
 "RussianExtremeUltra.ru@SD": "Russian Extreme Ultra (Russia)",
 "QazSport.kz@SD": "QazSport (Kazakhstan)",
 "SportPlusQazaqstan.kz@SD": "Sport+ Qazaqstan (Kazakhstan)",
 "watford": "Watford (United Kingdom)",
 "SporTV.br": "Sportv (Brazil)",
 "SporTV.2.br": "Sportv 2 (Brazil)",
 "SporTV.3.br": "Sportv 3 (Brazil)",
 "Premiere.Clubes.br": "Premiere Clubes (Brazil)",
 "Band.Sports.br": "Band Sports (Brazil)",
 "AlAoula.ma": "Al Aoula (Morocco)",
 "445700": "2M Maroc (Morocco)",
 "Arryadia.ma": "Arryadia HD (Morocco)",
 "Arryadia.fr": "Arryadia HD 1 (France)",
 "Athaqafia.ma": "Athaqafia (Morocco)",
 "AlMaghribia.ma": "Al Maghribia (Morocco)",
 "Assadissa.ma": "Assadisa (Morocco)",
 "AflamTV.ma": "Aflam (Morocco)",
 "TamazightTV.ma": "Tamazight (Morocco)",
 "Medi1TVMaghreb.ma": "Medi1 Maghreb (Morocco)",
 "Medi1TVArabic.ma": "Medi1 Arabic (Morocco)",
 "Medi1TVAfrique.ma": "Medi1 Afrique (Morocco)",
 "Alkass_1_AR.bein": "Al Kass 1 (MENA)",
 "Alkass_2_AR.bein": "Al Kass 2 (MENA)",
 "Alkass_3_AR.bein": "Al Kass 3 (MENA)",
 "Alkass_4_AR.bein": "Al Kass 4 (MENA)",
 "Alkass_5_AR.bein": "Al Kass 5 (MENA)",
 "Alkass_6_AR.bein": "Al Kass 6 (MENA)",
 "Alkass_7_AR.bein": "Al Kass 7 (MENA)",
 "Alkass_8_AR.bein": "Al Kass 8 (MENA)",
 "Alkass_9_AR.bein": "Al Kass 9 (MENA)",
 "Alkass_10_AR.bein": "Al Kass 10 (MENA)",
 "A.SPOR.tr": "aSpor (Turkey)",
 "SSport.tr": "S Sport (Turkey)",
 "SSport.2.tr": "S Sport 2 (Turkey)",
 "TİVİBU.SPOR.1.tr": "Tivibu Spor 1 (Turkey)",
 "TİVİBU.SPOR.2.tr": "Tivibu Spor 2 (Turkey)",
 "TİVİBU.SPOR.3.tr": "Tivibu Spor 3 (Turkey)",
 "TİVİBU.SPOR.4.tr": "Tivibu Spor 4 (Turkey)",
 "tabii.spor.tr": "Tabii Spor (Turkey)",
 "TRT.1.tr": "TRT 1 (Turkey)",
 "TRT.2.tr": "TRT 2 (Turkey)",
 "TRT.SPOR.tr": "TRT Spor (Turkey)",
 "TRT.SPOR.YILDIZ.tr": "TRT Spor Yildiz (Turkey)",
 "TRT.3.SPOR.tr": "TRT 3 Spor (Turkey)",
 "TRT.HABER.tr": "TRT Haber (Turkey)",
 "HABERTÜRK.tr": "Haber Turk (Turkey)",
 "HT.Spor.tr": "HTSpor TV (Turkey)",
 "ATV.tr": "atv (Turkey)",
 "A2.tr": "a2 (Turkey)",
 "A.HABER.tr": "a Haber (Turkey)",
 "TV4.tr": "TV4 (Turkey)",
 "TV8.tr": "TV8 (Turkey)",
 "TV.8,5.tr": "TV8,5 (Turkey) 2",
 "360.tr": "360 (Turkey)",
 "Sky.Sport.Uno.it": "Sky Sport Uno (Italy)",
 "Sky.Sport.Calcio.it": "Sky Sport Calcio (Italy)",
 "Sky.Sport.Arena.it": "Sky Sport Arena (Italy)",
 "Sky.Sport.Max.it": "Sky Sport Max (Italy)",
 "Sky.Sport.Legend.it": "Sky Sport Legend (Italy)",
 "Sky.Sport.F1.it": "Sky Sport F1 (Italy)",
 "Sky.Sport.NBA.it": "Sky Sport NBA (Italy)",
 "Sky.Sport.MotoGP.it": "Sky Sport Moto GP (Italy)",
 "Sky.Sport.Golf.it": "Sky Sport Golf (Italy)",
 "Sky.Sport.24.it": "Sky Sport 24 (Italy)",
 "Sky.Sport..251.it": "Sky Sport 251 (Italy)",
 "Sky.Sport..252.it": "Sky Sport 252 (Italy)",
 "Sky.Sport..253.it": "Sky Sport 253 (Italy)",
 "Sky.Sport..254.it": "Sky Sport 254 (Italy)",
 "Sky.Sport..255.it": "Sky Sport 255 (Italy)",
 "Sky.Sport..256.it": "Sky Sport 256 (Italy)",
 "Sky.Sport..257.it": "Sky Sport 257 (Italy)",
 "Sky.Sport..258.it": "Sky Sport 258 (Italy)",
 "Sportitalia.HD.it": "Sport Italia (Italy)",
 "Solocalcio.it.it": "Sportitalia Solocalcio (Italy)",
 "Inter.TV.it": "Inter TV (Italy)",
 "Milan.TV.it": "Milan TV (Italy)",
 "Rai1.it": "Rai 1 (Italy)",
 "Rai2.it": "Rai 2 (Italy)",
 "Rai3.it": "Rai 3 (Italy)",
 "Rai4.it": "Rai 4 (Italy)",
 "Rai5.it": "Rai 5 (Italy)",
 "RaiNews24.it": "Rai News 24 (Italy)",
 "RaiSport.it": "Rai Sport (Italy)",
 "RaiMovie.it": "Rai Movie (Italy)",
 "RaiPremium.it": "Rai Premium (Italy)",
 "RaiStoria.it": "Rai Storia (Italy)",
 "RaiYoyo.it": "Rai Yoyo (Italy)",
 "Rai.Gulp..5042.it": "Rai Glup (Italy)",
 "Italia.1.it": "Italia 1 (Italy)",
 "Canale.5.it": "Canale 5 (Italy)",
 "LA7.HD.it": "La7 (Italy)",
 "20.it": "20 Mediaset (Italy)",
 "TSN1.mt": "TSN 1 Malta (Malta)",
 "TSN2.mt": "TSN 2 Malta (Malta)",
 "TSN3.mt": "TSN 3 Malta (Malta)",
 "TSN4.mt": "TSN 4 Malta (Malta)",
 "TSN5.mt": "TSN 5 Malta (Malta)",
 "TSN6.mt": "TSN 6 Malta (Malta)",
 "TSN7.mt": "TSN 7 Malta (Malta)",
 "TSN8.mt": "TSN 8 Malta (Malta)",
 "SportKlub1.hr": "SportKlub 1 (Croatia)",
 "SportKlub2.hr": "SportKlub 2 (Croatia)",
 "SportKlub3.hr": "SportKlub 3 (Croatia)",
 "SK4.hr": "SportKlub 4 (Croatia)",
 "SK5.hr": "SportKlub 5 (Croatia)",
 "SK6.hr": "SportKlub 6 (Croatia)",
 "SK7.hr": "SportKlub 7 (Croatia)",
 "SK8.hr": "SportKlub 8 (Croatia)",
 "SK9.hr": "SportKlub 9 (Croatia)",
 "SK10.hr": "SportKlub 10 (Croatia)",
 "SK11.hr": "SportKlub 11 (Croatia)",
 "SK12.hr": "SportKlub 12 (Croatia)",
 "SKFight.sr": "SportKlub Fight (Serbia)",
 "SportKlubGolf.hr": "SportKlub Golf (Croatia)",
 "Arena.Sport.1.HD.hr": "Arena Sport 1 (Croatia)",
 "Arena.Sport.2.HD.hr": "Arena Sport 2 (Croatia)",
 "Arena.Sport.3.HD.hr": "Arena Sport 3 (Croatia)",
 "Arena.Sport.4.HD.hr": "Arena Sport 4 (Croatia)",
 "Arena.Sport.5.HD.hr": "Arena Sport 5 (Croatia)",
 "Arena.Sport.6.HD.hr": "Arena Sport 6 (Croatia)",
 "Arena.Sport.7.HD.hr": "Arena Sport 7 (Croatia)",
 "Arena.Sport.8.HD.hr": "Arena Sport 8 (Croatia)",
 "Arena.Sport.9.HD.hr": "Arena Sport 9 (Croatia)",
 "Arena.Sport.10.HD.hr": "Arena Sport 10 (Croatia)",
 "MaxSport1.hr": "Max Sport 1 (Croatia)",
 "MaxSport2.hr": "Max Sport 2 (Croatia)",
 "HTV1.HD.hr": "HRT 1 (Croatia)",
 "HTV2.HD.hr": "HRT 2 (Croatia)",
 "Arena.PREMIUM.1.rs": "Arena Sport Premium 1 (Serbia)",
 "Arena.PREMIUM.2.rs": "Arena Sport Premium 2 (Serbia)",
 "Arena.PREMIUM.3.rs": "Arena Sport Premium 3 (Serbia)",
 "Arena.PREMIUM.4.rs": "Arena Sport Premium 4 (Serbia)",
 "Arena.PREMIUM.5.rs": "Arena Sport Premium 5 (Serbia)",
 "Arena.Sport.1.rs": "Arena Sport 1 (Serbia)",
 "Arena.Sport.2.rs": "Arena Sport 2 (Serbia)",
 "Arena.Sport.3.rs": "Arena Sport 3 (Serbia)",
 "Arena.Sport.4.rs": "Arena Sport 4 (Serbia)",
 "Arena.Sport.5.rs": "Arena Sport 5 (Serbia)",
 "Arena.Sport.6.rs": "Arena Sport 6 (Serbia)",
 "Arena.Sport.7.rs": "Arena Sport 7 (Serbia)",
 "Arena.Sport.8.rs": "Arena Sport 8 (Serbia)",
 "Arena.Sport.9.rs": "Arena Sport 9 (Serbia)",
 "Arena.Sport.10.rs": "Arena Sport 10 (Serbia)",
 "Arena.Sport.1x2..rs": "Arena Sport 1X2 (Serbia)",
 "Arena.Esport.HD.(RS).rs": "Arena Sport Esport (Serbia)",
 "Arena.Fight.HD.(RS).rs": "Arena Sport Fight (Serbia)",
 "Arena.Adrenalin.rs": "Arena Sport Adrenalin (Serbia)",
 "Nova.Sport.1.cz": "Nova Sport 1 (Czechia)",
 "Nova.Sport.2.cz": "Nova Sport 2 (Czechia)",
 "Nova.Sport.3.cz": "Nova Sport 3 (Czechia)",
 "Nova.Sport.4.cz": "Nova Sport 4 (Czechia)",
 "Nova.Sport.5.cz": "Nova Sport 5 (Czechia)",
 "CanalplusSportCZ.cz": "Canal+ Sport (Czechia)",
 "CanalplusSport2.cz": "Canal+ Sport 2 (Czechia)",
 "CanalplusSport3.cz": "Canal+ Sport 3 (Czechia)",
 "CanalplusSport4.cz": "Canal+ Sport 4 (Czechia)",
 "CanalplusSport5.cz": "Canal+ Sport 5 (Czechia)",
 "CanalplusSport6.cz": "Canal+ Sport 6 (Czechia)",
 "CanalplusSport7.cz": "Canal+ Sport 7 (Czechia)",
 "CanalplusSport8.cz": "Canal+ Sport 8 (Czechia)",
 "Sport1.cz": "Sport1 (Czechia)",
 "Sport2.HD.sk": "Sport2 (Slovakia)",
 "ČT.sport.cz": "CT Sport (Czechia)",
 "JOJ.ŠPORT.cz": "JOJ Šport (Czechia)",
 ":ŠPORT.HD.sk": "Sport (Slovakia)",
 "ArenaSport1Premium.svn": "Arena Sport Premium 1 (Slovenia)",
 "ArenaSport1.svn": "Arena Sport 1 (Slovenia)",
 "ArenaSport3.svn": "Arena Sport 3 (Slovenia)",
 "ArenaSport4.svn": "Arena Sport 4 (Slovenia)",
 "Sportklub1.svn": "SportKlub 1 (Slovenia)",
 "Sportklub2.svn": "SportKlub 2 (Slovenia)",
 "Sportklub3.svn": "SportKlub 3 (Slovenia)",
 "SportTV1.svn": "Sportv 1 (Slovenia)",
 "SportTV2.svn": "Sportv 2 (Slovenia)",
 "SportTV3.svn": "Sportv 3 (Slovenia)",
 "MAX.Sport.1.bg": "Max Sport 1 Bulgaria (Bulgaria)",
 "MAX.Sport.2.bg": "Max Sport 2 Bulgaria (Bulgaria)",
 "MAX.Sport.3.bg": "Max Sport 3 Bulgaria (Bulgaria)",
 "MAX.Sport.4.bg": "Max Sport 4 Bulgaria (Bulgaria)",
 "Diema.Sport.HD.bg": "Diema Sport (Bulgaria)",
 "Diema.Sport.3.bg": "Diema Sport 3 (Bulgaria)",
 "bTV.bg": "bTV Bulgaria (Bulgaria)",
 "bTV.Action.bg": "bTV Action (Bulgaria)",
 "RING.BG.bg": "Ring (Bulgaria)",
 "novasport.bg": "Nova Sport Bulgaria (Bulgaria)",
 "БНТ1.bg": "BNT 1 (Bulgaria)",
 "БНТ2.bg": "BNT 2 (Bulgaria)",
 "БНТ3.bg": "BNT 3 (Bulgaria)",
 "БНТ4.bg": "BNT 4 (Bulgaria)",
 "Cablenet.Sports.1HD.cy": "Cabelnet Sports 1 (Cyprus)",
 "Cablenet.Sports.2HD.cy": "Cabelnet Sports 2 (Cyprus)",
 "CablenetSports.3HD.cy": "Cabelnet Sports 3 (Cyprus)",
 "SuperSport.1.al": "SuperSport 1 (Albania)",
 "SuperSport.2.al": "SuperSport 2 (Albania)",
 "SuperSport.3.al": "SuperSport 3 (Albania)",
 "SuperSport.4.al": "SuperSport 4 (Albania)",
 "SuperSport.5.al": "SuperSport 5 (Albania)",
 "SuperSport.7.al": "SuperSport 7 (Albania)",
 "RTSH.1.al": "RTSH 1 (Albania)",
 "Sport.1.al": "ART Sport 1 (Albania)",
 "Sport.2.al": "ART Sport 2 (Albania)",
 "Sport.3.al": "ART Sport 3 (Albania)",
 "Sport.4.al": "ART Sport 4 (Albania)",
 "Sport.5.al": "ART Sport 5 (Albania)",
 "Sport.6.al": "ART Sport 6 (Albania)",
 "RTK.1.al": "RTK 1 (Albania)",
 "RTK.2.al": "RTK 2 (Albania)",
 "RTK.3.al": "RTK 3 (Albania)",
 "RTK.4.al": "RTK 4 (Albania)",
 "Premiere2.br": "Premiere 2 (Brazil)",
 "Premiere3.br": "Premiere 3 (Brazil)",
 "Premiere4.br": "Premiere 4 (Brazil)",
 "Premiere5.br": "Premiere 5 (Brazil)",
 "Premiere6.br": "Premiere 6 (Brazil)",
 "Premiere7.br": "Premiere 7 (Brazil)",
 "GloboSP.br": "Globo SP (Brazil)",
 "TV8,5.tr": "TV8,5 (Turkey)",
 "Klan.al": "Klan (Albania)",
 "TRINGSPORT1.al": "Tring Sport 1 (Albania)",
 "TRINGSPORT2.al": "Tring Sport 2 (Albania)",
 "TRINGSPORT3.al": "Tring Sport 3 (Albania)",
 "TRINGSPORT4.al": "Tring Sport 4 (Albania)",
 "TRINGSPORT5.al": "Tring Sport 5 (Albania)",
 "TRINGSPORTNEWS.al": "Tring Sport News (Albania)",
 "TV5.Monde.fr": "TV5 Monde Europe (France)",
 "SuperSport.6.al": "SuperSport 6 (Albania)",
 "Cytavision.Sports.Premier.League.cy": "Cytavision Sports Premier League (Cyprus)",
 "Cytavision.Sports.1HD.cy": "Cytavision Sports 1 (Cyprus)",
 "Cytavision.Sports.2HD.cy": "Cytavision Sports 2 (Cyprus)",
 "Cytavision.Sports.3HD.cy": "Cytavision Sports 3 (Cyprus)",
 "Cytavision.Sports.4HD.cy": "Cytavision Sports 4 (Cyprus)",
 "Cytavision.Sports.5HD.cy": "Cytavision Sports 5 (Cyprus)",
 "Cytavision.Sports.6HD.cy": "Cytavision Sports 6 (Cyprus)",
 "Cytavision.Sports.7HD.cy": "Cytavision Sports 7 (Cyprus)",
 "Cytavision.Sports.8HD.cy": "Cytavision Sports 8 (Cyprus)",
 "SkySp.Mix.HD.uk": "Sky Sports Mix (United Kingdom)",
 "beIN.Sports.En.Español.HD.us2": "beIN Sports En Español (USA)",
 "beIN.Sports.XTRA.us2": "beIN Sports XTRA (USA)",
 "beIN.Sports.XTRA.Enye.us2": "beIN Sports XTRA ñ (USA)",
 "Premier.Sports.HD.ph": "Premier Sports (Philippines)",
 "Premier.Sports.2.ph": "Premier Sports 2 (Philippines)",
 "PREMIERTENNIS.ph": "Premier Tennis (Philippines)",
 "Flow.Sports.jm": "Flow Sports (Jamaica)",
 "TVJ.Sports.jm": "TVJ Sports (Jamaica)",
 "SPOTV.sg": "SPOTV (Indonesia)",
 "SPOTV2.sg": "SPOTV2 (Indonesia)",
 "RPTV.HD.ph": "RP TV (Philippines)",
 "One.Sports.HD.ph": "One Sports (Philippines)",
 "One.Sports+.ph": "One Sports + (Philippines)",
 "NCAA.NXT.ph": "NCAA NXT (Philippines)",
 "NBA.TV.Philippines.ph": "NBA TV (Philippines)",
 "SonySportsTEN1.in": "Sony Sports Ten 1 (India)",
 "SonySportsTEN2.in": "Sony Sports Ten 2 (India)",
 "SonySportsTEN3.in": "Sony Sports Ten 3 (India)",
 "SonySportsTEN4.in": "Sony Sports Ten 4 (India)",
 "SONYSPORTSTEN5.in": "Sony Sports Ten 5 (India)",
 "StarSports1.in": "Star Sports 1 (India)",
 "StarSports2.in": "Star Sports 2 (India)",
 "StarSportsSelect1.in": "Star Sports Select 1 (India)",
 "StarSportsSelect2.in": "Star Sports Select 2 (India)",
 "beIN.Sports.3.USA.us2": "beIN Sports 3 (USA)",
 "beIN.Sports.4.USA.us2": "beIN Sports 4 (USA)",
 "beIN.Sports.5.USA.us2": "beIN Sports 5 (USA)",
 "beIN.Sports.6.USA.us2": "beIN Sports 6 (USA)",
 "beIN.Sports.7.USA.us2": "beIN Sports 7 (USA)",
 "beIN.Sports.8.USA.us2": "beIN Sports 8 (USA)",
 "Birmingham.City.club": "Birmingham City (England)",
 "Blackburn.Rovers.club": "Blackburn Rovers (England)",
 "Bolton.Wanderers.club": "Bolton Wanderers (England)",
 "Bristol.City.club": "Bristol City (England)",
 "Burnley.club": "Burnley (England)",
 "Cardiff.City.club": "Cardiff City (Wales)",
 "Charlton.Athletic.club": "Charlton Athletic (England)",
 "Derby.County.club": "Derby County (England)",
 "Lincoln.City.club": "Lincoln City (England)",
 "Middlesbrough.club": "Middlesbrough (England)",
 "Millwall.club": "Millwall (England)",
 "Norwich.City.club": "Norwich City (England)",
 "Portsmouth.club": "Portsmouth (England)",
 "Preston.North.End.club": "Preston North End (England)",
 "Queens.Park.Rangers.club": "Queens Park Rangers (England)",
 "Sheffield.United.club": "Sheffield United (England)",
 "Southampton.club": "Southampton (England)",
 "Stoke.City.club": "Stoke City (England)",
 "Swansea.City.club": "Swansea City (Wales)",
 "Watford.club": "Watford (England)",
 "West.Bromwich.Albion.club": "West Bromwich Albion (England)",
 "West.Ham.United.club": "West Ham United (England)",
 "Wolverhampton.Wanderers.club": "Wolverhampton Wanderers (England)",
 "Wrexham.club": "Wrexham (Wales)",
 "St.Mirren.club": "St Mirren (Scotland)",
 "St.Johnstone.club": "St Johnstone (Scotland)",
 "Rangers.club": "Rangers (Scotland)",
 "Motherwell.club": "Motherwell (Scotland)",
 "Kilmarnock.club": "Kilmarnock (Scotland)",
 "Hibernian.club": "Hibernian (Scotland)",
 "Heart.of.Midlothian.club": "Heart of Midlothian (Scotland)",
 "Falkirk.club": "Falkirk (Scotland)",
 "Dundee.United.club": "Dundee United (Scotland)",
 "Dundee.club": "Dundee (Scotland)",
 "Celtic.club": "Celtic (Scotland)",
 "Aberdeen.club": "Aberdeen (Scotland)",
 "AFC.Wimbledon.club": "AFC Wimbledon (England)",
 "Barnsley.club": "Barnsley (England)",
 "Blackpool.club": "Blackpool (England)",
 "Bradford.City.club": "Bradford City (England)",
 "Bromley.club": "Bromley (England)",
 "Burton.Albion.club": "Burton Albion (England)",
 "Cambridge.United.club": "Cambridge United (England)",
 "Doncaster.Rovers.club": "Doncaster Rovers (England)",
 "Huddersfield.Town.club": "Huddersfield Town (England)",
 "Leicester.City.club": "Leicester City (England)",
 "Leyton.Orient.club": "Leyton Orient (England)",
 "Luton.Town.club": "Luton Town (England)",
 "Mansfield.Town.club": "Mansfield Town (England)",
 "Milton.Keynes.Dons.club": "Milton Keynes Dons (England)",
 "Notts.County.club": "Notts County (England)",
 "Oxford.United.club": "Oxford United (England)",
 "Peterborough.United.club": "Peterborough United (England)",
 "Plymouth.Argyle.club": "Plymouth Argyle (England)",
 "Reading.club": "Reading (England)",
 "Sheffield.Wednesday.club": "Sheffield Wednesday (England)",
 "Stevenage.club": "Stevenage (England)",
 "Stockport.County.club": "Stockport County (England)",
 "Wigan.Athletic.club": "Wigan Athletic (England)",
 "Wycombe.Wanderers.club": "Wycombe Wanderers (England)",
 "Accrington.Stanley.club": "Accrington Stanley (England)",
 "Barnet.club": "Barnet (England)",
 "Bristol.Rovers.club": "Bristol Rovers (England)",
 "Cheltenham.Town.club": "Cheltenham Town (England)",
 "Chesterfield.club": "Chesterfield (England)",
 "Colchester.United.club": "Colchester United (England)",
 "Crawley.Town.club": "Crawley Town (England)",
 "Crewe.Alexandra.club": "Crewe Alexandra (England)",
 "Exeter.City.club": "Exeter City (England)",
 "Fleetwood.Town.club": "Fleetwood Town (England)",
 "Gillingham.club": "Gillingham (England)",
 "Grimsby.Town.club": "Grimsby Town (England)",
 "Newport.County.club": "Newport County (Wales)",
 "Northampton.Town.club": "Northampton Town (England)",
 "Oldham.Athletic.club": "Oldham Athletic (England)",
 "Port.Vale.club": "Port Vale (England)",
 "Rochdale.club": "Rochdale (England)",
 "Rotherham.United.club": "Rotherham United (England)",
 "Salford.City.club": "Salford City (England)",
 "Shrewsbury.Town.club": "Shrewsbury Town (England)",
 "Swindon.Town.club": "Swindon Town (England)",
 "Tranmere.Rovers.club": "Tranmere Rovers (England)",
 "Walsall.club": "Walsall (England)",
 "York.City.club": "York City (England)",
 "Atlanta.Hawks.club": "Atlanta Hawks (USA)",
 "Boston.Celtics.club": "Boston Celtics (USA)",
 "Brooklyn.Nets.club": "Brooklyn Nets (USA)",
 "Charlotte.Hornets.club": "Charlotte Hornets (USA)",
 "Chicago.Bulls.club": "Chicago Bulls (USA)",
 "Cleveland.Cavaliers.club": "Cleveland Cavaliers (USA)",
 "Dallas.Mavericks.club": "Dallas Mavericks (USA)",
 "Denver.Nuggets.club": "Denver Nuggets (USA)",
 "Detroit.Pistons.club": "Detroit Pistons (USA)",
 "Golden.State.Warriors.club": "Golden State Warriors (USA)",
 "Houston.Rockets.club": "Houston Rockets (USA)",
 "Indiana.Pacers.club": "Indiana Pacers (USA)",
 "Los.Angeles.Clippers.club": "Los Angeles Clippers (USA)",
 "Los.Angeles.Lakers.club": "Los Angeles Lakers (USA)",
 "Memphis.Grizzlies.club": "Memphis Grizzlies (USA)",
 "Miami.Heat.club": "Miami Heat (USA)",
 "Milwaukee.Bucks.club": "Milwaukee Bucks (USA)",
 "Minnesota.Timberwolves.club": "Minnesota Timberwolves (USA)",
 "New.Orleans.Pelicans.club": "New Orleans Pelicans (USA)",
 "New.York.Knicks.club": "New York Knicks (USA)",
 "Oklahoma.City.Thunder.club": "Oklahoma City Thunder (USA)",
 "Orlando.Magic.club": "Orlando Magic (USA)",
 "Philadelphia.76ers.club": "Philadelphia 76ers (USA)",
 "Phoenix.Suns.club": "Phoenix Suns (USA)",
 "Portland.Trail.Blazers.club": "Portland Trail Blazers (USA)",
 "Sacramento.Kings.club": "Sacramento Kings (USA)",
 "San.Antonio.Spurs.club": "San Antonio Spurs (USA)",
 "Toronto.Raptors.club": "Toronto Raptors (Canada)",
 "Utah.Jazz.club": "Utah Jazz (USA)",
 "Washington.Wizards.club": "Washington Wizards (USA)",
 "Arena.PREMIUM.1.ba": "Arena Sport Premium 1 (Bosnia)",
 "Arena.PREMIUM.2.ba": "Arena Sport Premium 2 (Bosnia)",
 "Arena.PREMIUM.3.ba": "Arena Sport Premium 3 (Bosnia)",
 "Arena.PREMIUM.4.ba": "Arena Sport Premium 4 (Bosnia)",
 "Arena.PREMIUM.5.ba": "Arena Sport Premium 5 (Bosnia)",
 "Arena.Sport.1.ba": "Arena Sport 1 (Bosnia)",
 "Arena.Sport.2.ba": "Arena Sport 2 (Bosnia)",
 "Arena.Sport.3.ba": "Arena Sport 3 (Bosnia)",
 "Arena.Sport.4.ba": "Arena Sport 4 (Bosnia)",
 "Arena.Sport.5.ba": "Arena Sport 5 (Bosnia)",
 "Arena.Sport.6.ba": "Arena Sport 6 (Bosnia)",
 "Arena.Sport.7.ba": "Arena Sport 7 (Bosnia)",
 "ArenaSport2.svn": "Arena Sport 2 (Slovenia)",
 "Astro.Bola.2.my": "Astro Bola 2 (Malaysia)",
 "Astro.Premier.League.4.my": "Astro Premier League 4 (Malaysia)",
 "Astro.Premier.League.5.my": "Astro Premier League 5 (Malaysia)",
 "Now.Sports.Premier.League.8.hk": "Now Sports Premier League 8 (Hong Kong)",
 "Now.Sports.Premier.League.9.hk": "Now Sports Premier League 9 (Hong Kong)",
 "NowSports2.hk": "Now Sports 2 (Hong Kong)",
 "NowSports3.hk": "Now Sports 3 (Hong Kong)",
 "beIN_SPORTS_XTRA3_Digital_Mono_AR.bein": "beIN Sports Xtra 3 (MENA)",
 "beIN_SPORTS_XTRA4_Digital_Mono_AR.bein": "beIN Sports Xtra 4 (MENA)",
 "beIN_SPORTS_XTRA5_Digital_Mono_AR.bein": "beIN Sports Xtra 5 (MENA)",
 "beIN_SPORTS_XTRA6_Digital_Mono_AR.bein": "beIN Sports Xtra 6 (MENA)",
 "beIN_SPORTS_XTRA7_Digital_Mono_AR.bein": "beIN Sports Xtra 7 (MENA)",
 "beIN_SPORTS_XTRA8_Digital_Mono_AR.bein": "beIN Sports Xtra 8 (MENA)",
 "beIN_SPORTS_XTRA9_Digital_Mono_AR.bein": "beIN Sports Xtra 9 (MENA)",
 "beIN_SPORTS_MAX1_Digital_Mono_AR.bein": "beIN Sports Max 1 MENA (MENA)",
 "beIN_SPORTS_MAX2_Digital_Mono_AR.bein": "beIN Sports Max 2 MENA (MENA)",
 "beIN_SPORTS_MAX3_Digital_Mono_AR.bein": "beIN Sports Max 3 MENA (MENA)",
 "beIN_SPORTS_MAX4_Digital_Mono_AR.bein": "beIN Sports Max 4 MENA (MENA)",
 "beIN_SPORTS_MAX5_Digital_Mono_AR.bein": "beIN Sports Max 5 MENA (MENA)",
 "beIN_SPORTS_MAX6_Digital_Mono_AR.bein": "beIN Sports Max 6 MENA (MENA)",
 "beIN_SPORTS_AFC_Digital_Mono_AR.bein": "beIN Sports AFC (MENA)",
 "beIN_SPORTS1_AFC_Digital_Mono_AR.bein": "beIN Sports 1 AFC (MENA)",
 "beIN_SPORTS2_AFC_Digital_Mono_AR.bein": "beIN Sports 2 AFC (MENA)",
 "beIN_SPORTS3_AFC_Digital_Mono_AR.bein": "beIN Sports 3 AFC (MENA)",
 "beIN_SPORTS4_AFC_Digital_Mono_AR.bein": "beIN Sports 4 AFC (MENA)",
 "beIN_SPORTS5_AFC_Digital_Mono_AR.bein": "beIN Sports 5 AFC (MENA)",
 "beIN_SPORTS6_AFC_Digital_Mono_AR.bein": "beIN Sports 6 AFC (MENA)",
 "beIN_SPORTS_NEWS_Digital_Mono_AR.bein": "beIN Sports News (MENA)",
 "beIN_SPORTS_NBA_Digital_Mono_AR.bein": "beIN Sports NBA (MENA)",
 "beIN_SPORTS_4K_HDR_Digital_Mono_AR.bein": "beIN Sports 4K HDR (MENA)"
};

// Reverse map: source ID -> [playlist IDs]
const REVERSE = new Map();
for (const [mine, src] of Object.entries(ALIASES)) {
  if (!REVERSE.has(src)) REVERSE.set(src, []);
  REVERSE.get(src).push(mine);
}

function targetsFor(sourceId) {
  const out = [];
  if (IDS.has(sourceId)) out.push(sourceId);
  if (REVERSE.has(sourceId)) out.push(...REVERSE.get(sourceId));
  return out;
}

// Kamal 2027-01-01 «دير ليا كلشي utc»: normalize every programme time to UTC
// (+0000) in final output, converting from source offset (not just relabelling).
function toUtc(block) {
  const fmtUtc = ms => {
    const d = new Date(ms), p = n => String(n).padStart(2, "0");
    return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}${p(d.getUTCHours())}${p(d.getUTCMinutes())}${p(d.getUTCSeconds())} +0000`;
  };
  return block
    .replace(/\b(start|stop)="(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})?\s*([+-])(\d{2})(\d{2})"/g,
      (m, attr, y, mo, da, h, mi, s, sign, oh, om) => {
        let ms = Date.UTC(+y, +mo - 1, +da, +h, +mi, +(s || 0));
        ms -= (sign === "+" ? 1 : -1) * ((+oh) * 60 + (+om)) * 60000;
        return `${attr}="${fmtUtc(ms)}"`;
      })
    .replace(/\b(start|stop)="(\d{12})(\d{2})?"/g,
      (m, attr, base, s) => `${attr}="${base}${s || "00"} +0000"`);
}

function stopMs(block) {
  const m = block.match(/stop="(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})(?:\s*([+-])(\d{2})(\d{2}))?"/);
  if (!m) return 0;
  let ms = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]);
  if (m[7]) ms -= (m[7] === "+" ? 1 : -1) * ((+m[8]) * 60 + (+m[9])) * 60000;
  return ms;
}

// ---- Official-source guides merged directly (Kamal 2027-01-01 «بدا خدمة») ----
// beIN Sports USA (beinsports.com API), CBS Sports Network (homepage SSR),
// Premier Sports Philippines (tapdmv.com tables), SPOTV Asia Indonesia (spotvasia.com),
// Movistar Plus Spain (movistarplus.es/programacion-tv), beIN Sports France
// (beinsports.com/fr-fr/tv-guide API, team names in main title). SuperSport Albania: no official
// guide page (supersport.al redirects to Top Channel news; digitalb.al has none) — AL1
// (SuperSport.1.al-7.al, to 2027-01-03+) is richer than free-epg al, kept as-is. These run first in SOURCES
// so the official guide wins per ID; later sources never duplicate it.
const escOff = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
function cleanOff(s) {
  let t = String(s || "").replace(/\s+/g, " ").trim();
  t = t.replace(/\s+vs\.?\s+/gi, " - ");
  t = t.replace(/\s*@\s*/g, " - ");
  t = t.replace(/\s*:\s*/g, " : ");
  t = t.replace(/\s+--\s+/g, " : ");
  return t;
}

async function officialBeinUsa() {
  const CHANNELS = [
    ["C244C48D-3B54-406A-94C9-D63B16318267", "beIN.Sports.USA.HD.us2"],
    ["4083661E-F588-4700-943C-8FDF65F1B5EB", "beIN.Sports.En.Español.HD.us2"],
    ["1ACADCF1-DFAC-480B-872C-53D51FE1B45D", "beIN.Sports.XTRA.us2"],
    ["5223E3D7-FB4E-4155-885A-9165996B22FA", "beIN.Sports.XTRA.Enye.us2"],
    ["90E69FC7-AA8C-40F2-B35F-EBD174495F76", "beIN.Sports.3.USA.us2"],
    ["D0546ED7-9DB2-4924-9E32-C4F077E7BFC7", "beIN.Sports.4.USA.us2"],
    ["A5A48DB1-C00B-4DB9-9FC6-5E5F25C18830", "beIN.Sports.5.USA.us2"],
    ["E56B0905-F99F-4DB1-931E-E6002B530867", "beIN.Sports.6.USA.us2"],
    ["831591C8-DA65-4528-B837-0E5A147887FB", "beIN.Sports.7.USA.us2"],
    ["9A424246-EC89-43C3-9239-AA3A40540F94", "beIN.Sports.8.USA.us2"],
  ];
  const now = Date.now();
  const params = new URLSearchParams({
    limit: "3000",
    startBefore: new Date(now + 7 * 86400000).toISOString(),
    endAfter: new Date(now - 86400000).toISOString(),
  });
  for (const [uuid] of CHANNELS) params.append("channelIds", uuid);
  const res = await fetch("https://www.beinsports.com/api/opta/tv-event?" + params, {
    headers: { "User-Agent": "Mozilla/5.0", Referer: "https://www.beinsports.com/en-us/tv-guide" },
    signal: AbortSignal.timeout(60000),
  });
  if (!res.ok) throw new Error("HTTP " + res.status);
  const data = await res.json();
  const byUuid = new Map(CHANNELS);
  const fmt = iso => iso.replace(/[-:T]/g, "").slice(0, 14) + " +0000";
  let xml = "<tv>\n";
  for (const [, id] of CHANNELS) xml += `<channel id="${escOff(id)}"><display-name>${escOff(NAMES[id] || id)}</display-name></channel>\n`;
  const rows = (data.rows || []).filter(r => byUuid.has(r.channelId) && r.endDate > r.startDate)
    .sort((a, b) => (a.startDate < b.startDate ? -1 : 1));
  const seen = new Set();
  for (const r of rows) {
    const id = byUuid.get(r.channelId);
    const title = cleanOff(r.title);
    const sub = cleanOff(r.data && r.data.subTitle);
    const key = id + r.startDate + title + sub;
    if (seen.has(key)) continue;
    seen.add(key);
    xml += `<programme start="${fmt(r.startDate)}" stop="${fmt(r.endDate)}" channel="${escOff(id)}"><title>${escOff(title)}</title>`;
    if (sub && sub.toLowerCase() !== title.toLowerCase()) xml += `<sub-title>${escOff(sub)}</sub-title>`;
    if (r.category) xml += `<category>${escOff(r.category)}</category>`;
    xml += `</programme>\n`;
  }
  return xml + "</tv>\n";
}

async function officialBeinFrance() {
  // beIN SPORTS France — same opta API as USA, region fr-fr; times UTC.
  // Team names in MAIN title ("Football : Ligue 1 - PSG / OM" -> "PSG - OM").
  const CHANNELS = [
    ["66265DD1-D2AA-4A89-9412-2455186E90ED", "beinsports1.fr"],
    ["1E886E98-3104-4D8E-A97F-734B23108E8A", "beinsports2.fr"],
    ["6DB008B8-66DA-423E-805D-616211D4B174", "beinsports3.fr"],
    ["EF7E0369-CFD9-4607-9238-EC483E6D58A3", "beinsportsmax4.fr"],
    ["A4425E44-B004-4137-ACB4-458BA4D710F8", "beinsportsmax5.fr"],
    ["BBD26D71-897D-4799-87A1-A87120130D48", "beinsportsmax6.fr"],
    ["9B4708C5-F5F0-452A-8157-4661C30FAE6A", "beinsportsmax7.fr"],
    ["76D2430C-8BCB-41BD-A1DE-FBA0D58C5E8A", "beinsportsmax8.fr"],
    ["FB208953-1C70-4D1E-B918-103AB02AB181", "beinsportsmax9.fr"],
    ["6F425028-14F0-4E38-B776-71A9DB3F3493", "beinsportsmax10.fr"],
  ];
  const cleanFr = t => cleanOff(String(t || "").replace(/\s+\/\s+/g, " - "));
  const now = Date.now();
  const params = new URLSearchParams({
    limit: "3000",
    startBefore: new Date(now + 7 * 86400000).toISOString(),
    endAfter: new Date(now - 86400000).toISOString(),
  });
  for (const [uuid] of CHANNELS) params.append("channelIds", uuid);
  const res = await fetch("https://www.beinsports.com/api/opta/tv-event?" + params, {
    headers: { "User-Agent": "Mozilla/5.0", Referer: "https://www.beinsports.com/fr-fr/tv-guide" },
    signal: AbortSignal.timeout(60000),
  });
  if (!res.ok) throw new Error("HTTP " + res.status);
  const data = await res.json();
  const byUuid = new Map(CHANNELS);
  const fmt = iso => iso.replace(/[-:T]/g, "").slice(0, 14) + " +0000";
  let xml = "<tv>\n";
  for (const [, id] of CHANNELS) xml += `<channel id="${escOff(id)}"><display-name>${escOff(NAMES[id] || id)}</display-name></channel>\n`;
  const rows = (data.rows || []).filter(r => byUuid.has(r.channelId) && r.endDate > r.startDate)
    .sort((a, b) => (a.startDate < b.startDate ? -1 : 1));
  const seen = new Set();
  for (const r of rows) {
    const id = byUuid.get(r.channelId);
    const title = cleanFr(r.title);
    const sub = cleanFr(r.data && r.data.subTitle);
    const key = id + r.startDate + title + sub;
    if (seen.has(key)) continue;
    seen.add(key);
    xml += `<programme start="${fmt(r.startDate)}" stop="${fmt(r.endDate)}" channel="${escOff(id)}"><title>${escOff(title)}</title>`;
    if (sub && sub.toLowerCase() !== title.toLowerCase()) xml += `<sub-title>${escOff(sub)}</sub-title>`;
    if (r.category) xml += `<category>${escOff(r.category)}</category>`;
    xml += `</programme>\n`;
  }
  return xml + "</tv>\n";
}

async function officialCbs() {
  const ID = "CBS.Sports.Network.HD.us2.teams";
  const res = await fetch("https://www.cbssportsnetwork.com/", {
    headers: { "User-Agent": "Mozilla/5.0" },
    signal: AbortSignal.timeout(60000),
  });
  if (!res.ok) throw new Error("HTTP " + res.status);
  const html = await res.text();
  const i = html.indexOf("scheduleByDay");
  if (i < 0) throw new Error("scheduleByDay not found");
  let s = html.slice(i + "scheduleByDay".length).replace(/^\\?":/, "");
  s = s.replace(/\\"/g, '"').replace(/\\\\/g, "\\");
  let depth = 0, end = -1, inStr = false;
  for (let j = 0; j < s.length; j++) {
    const c = s[j];
    if (inStr) { if (c === "\\") j++; else if (c === '"') inStr = false; }
    else if (c === '"') inStr = true;
    else if (c === "{") depth++;
    else if (c === "}") { depth--; if (depth === 0) { end = j + 1; break; } }
  }
  if (end < 0) throw new Error("scheduleByDay parse failed");
  const byDay = JSON.parse(s.slice(0, end));
  const progs = [];
  for (const day of Object.values(byDay))
    for (const p of day || [])
      if (p.SHOW_TITLE && p.START_TIME && p.END_TIME && p.END_TIME > p.START_TIME)
        progs.push({ title: p.SHOW_TITLE, start: p.START_TIME, stop: p.END_TIME });
  progs.sort((a, b) => (a.start < b.start ? -1 : 1));
  const etOffset = (y, mo, d, h) => {
    const nthSunday = (month, n) => 1 + ((7 - new Date(Date.UTC(y, month, 1)).getUTCDay()) % 7) + (n - 1) * 7;
    const startDay = nthSunday(2, 2), endDay = nthSunday(10, 1);
    let dst;
    if (mo > 3 && mo < 11) dst = true;
    else if (mo === 3) dst = d > startDay || (d === startDay && h >= 2);
    else if (mo === 11) dst = d < endDay || (d === endDay && h < 2);
    else dst = false;
    return dst ? "-0400" : "-0500";
  };
  const fmt = naive => {
    const [date, time] = naive.split("T");
    const [y, mo, d] = date.split("-").map(Number);
    return date.replace(/-/g, "") + time.replace(/:/g, "") + " " + etOffset(y, mo, d, Number(time.slice(0, 2)));
  };
  let xml = `<tv>\n<channel id="${ID}"><display-name>${escOff(NAMES[ID] || ID)}</display-name></channel>\n`;
  const seen = new Set();
  for (const p of progs) {
    const title = cleanOff(p.title);
    const key = p.start + title;
    if (seen.has(key)) continue;
    seen.add(key);
    xml += `<programme start="${fmt(p.start)}" stop="${fmt(p.stop)}" channel="${ID}"><title>${escOff(title)}</title></programme>\n`;
  }
  return xml + "</tv>\n";
}

async function officialPremierPh() {
  const CHANNELS = [
    ["https://tapdmv.com/premiersports/", "Premier.Sports.HD.ph"],
    ["https://tapdmv.com/premiersports2/", "Premier.Sports.2.ph"],
    ["https://tapdmv.com/premiertennis/", "PREMIERTENNIS.ph"],
  ];
  const MONTHS = { january:0, february:1, march:2, april:3, may:4, june:5, july:6, august:7, september:8, october:9, november:10, december:11 };
  const DAYS = { sunday:0, monday:1, tuesday:2, wednesday:3, thursday:4, friday:5, saturday:6 };
  const decode = s => s.replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ").trim();
  const resolveDate = (month, day, weekday) => {
    const nowManila = new Date(Date.now() + 8 * 3600e3);
    for (const y of [nowManila.getUTCFullYear() - 1, nowManila.getUTCFullYear(), nowManila.getUTCFullYear() + 1]) {
      const d = new Date(Date.UTC(y, month, day));
      if (d.getUTCMonth() === month && d.getUTCDate() === day && d.getUTCDay() === weekday) return d;
    }
    return new Date(Date.UTC(nowManila.getUTCFullYear(), month, day));
  };
  const parseSchedule = html => {
    const rows = [...html.replace(/<style[\s\S]*?<\/style>/gi, "").matchAll(/<tr>([\s\S]*?)<\/tr>/gi)];
    const events = [];
    let cur = null;
    for (const [, row] of rows) {
      const cells = [...row.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map(m => decode(m[1]));
      if (cells.length !== 2) continue;
      const dayM = cells[0].match(/^([A-Za-z]+)\s+(\d{1,2})$/);
      const timeM = cells[0].match(/^(\d{1,2}):(\d{2})\s*([AP])M$/i);
      if (dayM && DAYS[cells[1].toLowerCase()] !== undefined) {
        cur = resolveDate(MONTHS[dayM[1].toLowerCase()], +dayM[2], DAYS[cells[1].toLowerCase()]);
      } else if (timeM && cur && cells[1]) {
        let h = +timeM[1] % 12; if (/p/i.test(timeM[3])) h += 12;
        events.push({ start: new Date(cur.getTime() + (h * 60 + +timeM[2]) * 60e3), title: cleanOff(cells[1]) });
      }
    }
    events.sort((a, b) => a.start - b.start);
    for (let k = 0; k < events.length; k++)
      events[k].stop = events[k + 1] ? events[k + 1].start : new Date(events[k].start.getTime() + 3600e3);
    return events;
  };
  const fmt = d => {
    const p = n => String(n).padStart(2, "0");
    return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}${p(d.getUTCHours())}${p(d.getUTCMinutes())}00 +0800`;
  };
  let xml = "<tv>\n";
  const all = [];
  for (const [url, id] of CHANNELS) {
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(60000) });
    if (!res.ok) throw new Error(`${url} -> ${res.status}`);
    all.push([id, parseSchedule(await res.text())]);
    xml += `<channel id="${id}"><display-name>${escOff(NAMES[id] || id)}</display-name></channel>\n`;
  }
  for (const [id, events] of all)
    for (const e of events)
      xml += `<programme start="${fmt(e.start)}" stop="${fmt(e.stop)}" channel="${id}"><title>${escOff(e.title)}</title></programme>\n`;
  return xml + "</tv>\n";
}

async function officialSpotvId() {
  // SPOTV Asia Indonesia feed (country=16) — spotvasia.com/schedule SSR HTML,
  // Indonesia (WIB) local time +0700, team names in main title. IDs keep .sg
  // suffix so playlist untouched. Verified 2027-01-01: Ittihad-Taawoun 21:30 WIB
  // = 14:30 UTC matched broadcast; SPOTV2 Darts 19:30-23:30 WIB.
  const CHANNELS = [[1, "SPOTV.sg"], [2, "SPOTV2.sg"]];
  const DAYS = 9;
  const unesc = t => t.replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
  const fmt = (d, hm) => {
    const p = n => String(n).padStart(2, "0");
    return `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}${hm}00 +0700`;
  };
  async function fetchDay(channel, date) {
    const p = n => String(n).padStart(2, "0");
    const ymd = `${date.getUTCFullYear()}${p(date.getUTCMonth() + 1)}${p(date.getUTCDate())}`;
    const res = await fetch(`https://www.spotvasia.com/schedule?country=16&channel=${channel}&fromDt=${ymd}`, {
      headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(60000),
    });
    if (!res.ok) return [];
    const html = await res.text();
    const rows = [];
    const re = /<li>(\d\d):(\d\d)<\/li>\s*<li data-stime="(\d{4})" data-etime="([\d:]{4,5})"[^>]*>[\s\S]*?<\/li>\s*<li>([\s\S]*?)<\/li>/g;
    let m;
    while ((m = re.exec(html))) {
      const title = cleanOff(unesc(m[5].replace(/<[^>]+>/g, "")));
      if (!title) continue;
      const endDate = new Date(date);
      let etime = m[4].replace(":", "");
      if (etime === "2400") { etime = "0000"; endDate.setUTCDate(endDate.getUTCDate() + 1); }
      else if (etime <= m[3]) endDate.setUTCDate(endDate.getUTCDate() + 1);
      rows.push({ start: fmt(date, m[3]), stop: fmt(endDate, etime), title });
    }
    return rows;
  }
  const today = new Date(); today.setUTCHours(0, 0, 0, 0);
  let xml = "<tv>\n";
  for (const [, id] of CHANNELS) xml += `<channel id="${id}"><display-name>${escOff(NAMES[id] || id)}</display-name></channel>\n`;
  for (const [channel, id] of CHANNELS) {
    const dates = [];
    for (let i = -1; i < DAYS; i++) { const d = new Date(today); d.setUTCDate(d.getUTCDate() + i); dates.push(d); }
    const all = (await Promise.all(dates.map(d => fetchDay(channel, d)))).flat();
    const seen = new Set(); const progs = [];
    for (const pr of all) {
      const k = pr.start + pr.title;
      if (!seen.has(k) && pr.stop > pr.start) { seen.add(k); progs.push(pr); }
    }
    progs.sort((a, b) => a.start.localeCompare(b.start));
    for (const pr of progs)
      xml += `<programme start="${pr.start}" stop="${pr.stop}" channel="${id}"><title>${escOff(pr.title)}</title></programme>\n`;
  }
  return xml + "</tv>\n";
}

async function officialMovistar() {
  // Movistar Plus official guide — movistarplus.es/programacion-tv/<slug>/<date>
  // SSR HTML, Spain local time, team names in main title.
  // Deportes 7/8 have no official guide page — omitted (Kamal hides them).
  const CHANNELS = [
    ["mplus", "Movistar.Plus+.es"], ["mliga", "M+.LALIGA.TV.es"],
    ["mlig1", "M+.LALIGA.TV.2.es"], ["mlig2", "M+.LALIGA.TV.3.es"], ["mlig3", "M+.LALIGA.TV.4.es"],
    ["mligs", "LaLiga.TV.Hypermotion.es"], ["mligs2", "LaLiga.TV.Hypermotion.2.es"],
    ["mligs3", "LaLiga.TV.Hypermotion.3.es"],
    ["cpdep", "Movistar.Deportes.es"], ["arthur", "Movistar.Deportes.2.es"],
    ["usop2", "Movistar.Deportes.3.es"], ["usop3", "Movistar.Deportes.4.es"],
    ["usop11", "Movistar.Deportes.5.es"], ["multi8", "Movistar.Deportes.6.es"],
    ["chapio", "Movistar.Liga.de.Campeones.es"],
    ...Array.from({ length: 16 }, (_, i) => ["chap" + (i + 1), `Movistar.Liga.de.Campeones.${i + 2}.es`]),
    ["chap18", "Movistar.Liga.de.Campeones.18.es"], ["chap19", "Movistar.Liga.de.Campeones.19.es"],
    ["vamosd", "#Vamos.es"], ["vam2sd", "M+.Vamos.2.es"], ["mellav", "M+.Vamos.3.es"],
    ["golf%2b", "Movistar.Golf.es"], ["golf2", "Movistar.Golf.2.es"],
    ["mbalct", "M+Baloncesto.es"], ["mbalc2", "M+Baloncesto2.es"], ["mbalc3", "M+Baloncesto3.es"],
  ];
  const offset = (dateStr) => {
    const d = new Date(dateStr + "T12:00:00Z"), y = d.getUTCFullYear();
    const lastSun = (m) => { const x = new Date(Date.UTC(y, m + 1, 0)); x.setUTCDate(x.getUTCDate() - x.getUTCDay()); return x; };
    return d >= lastSun(2) && d < lastSun(9) ? "+0200" : "+0100";
  };
  async function fetchDay(slug, dateStr) {
    try {
      const res = await fetch(`https://www.movistarplus.es/programacion-tv/${slug}/${dateStr}`,
        { headers: { "User-Agent": "Mozilla/5.0" }, signal: AbortSignal.timeout(60000) });
      if (!res.ok) return [];
      const html = await res.text(), out = [];
      const re = /<li class="title">([\s\S]*?)<\/li>\s*<\/ul>\s*<\/li>\s*<li class="time">\s*(\d{2}):(\d{2})/g;
      let m;
      while ((m = re.exec(html))) {
        const title = cleanOff(m[1].replace(/<[^>]+>/g, " ")
          .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'"));
        if (title) out.push({ dateStr, hh: m[2], mm: m[3], title });
      }
      return out;
    } catch { return []; }
  }
  const days = [];
  for (let i = -1; i < 6; i++) days.push(new Date(Date.now() + i * 864e5).toISOString().slice(0, 10));
  // 41 channels x 7 days, fetched in parallel batches
  const jobs = [];
  for (const [slug, id] of CHANNELS) for (const day of days) jobs.push([slug, id, day]);
  const byId = new Map(CHANNELS.map(([, id]) => [id, []]));
  for (let i = 0; i < jobs.length; i += 24) {
    const batch = await Promise.all(jobs.slice(i, i + 24).map(([slug, id, day]) =>
      fetchDay(slug, day).then(rows => [id, rows])));
    for (const [id, rows] of batch) byId.get(id).push(...rows);
  }
  let xml = "<tv>\n";
  for (const [, id] of CHANNELS)
    xml += `<channel id="${escOff(id)}"><display-name>${escOff(NAMES[id] || id)}</display-name></channel>\n`;
  for (const [, id] of CHANNELS) {
    let progs = byId.get(id).sort((a, b) =>
      (a.dateStr + a.hh + a.mm).localeCompare(b.dateStr + b.hh + b.mm));
    progs = progs.filter((p, i) => i === 0 ||
      p.dateStr + p.hh + p.mm !== progs[i - 1].dateStr + progs[i - 1].hh + progs[i - 1].mm);
    for (let i = 0; i < progs.length; i++) {
      const pr = progs[i], n = progs[i + 1];
      const start = pr.dateStr.replace(/-/g, "") + pr.hh + pr.mm + "00 " + offset(pr.dateStr);
      const stop = n ? n.dateStr.replace(/-/g, "") + n.hh + n.mm + "00 " + offset(n.dateStr)
        : pr.dateStr.replace(/-/g, "") + "235900 " + offset(pr.dateStr);
      if (stop <= start) continue;
      xml += `<programme start="${start}" stop="${stop}" channel="${escOff(id)}"><title>${escOff(pr.title)}</title></programme>\n`;
    }
  }
  return xml + "</tv>\n";
}

// Dummy guide for club channels with no real EPG (Kamal 2027-01-01): Scotland
// Premiership (12) + Championship (24) + League One (24) + League Two (24) + NBA (30). Daily 00:00-23:59 UTC programme whose
// title is the channel name, so the player shows the name in the guide.
function dummyClubs() {
  const CLUBS = [["Birmingham.City.club", "Birmingham City"], ["Blackburn.Rovers.club", "Blackburn Rovers"], ["Bolton.Wanderers.club", "Bolton Wanderers"], ["Bristol.City.club", "Bristol City"], ["Burnley.club", "Burnley"], ["Cardiff.City.club", "Cardiff City"], ["Charlton.Athletic.club", "Charlton Athletic"], ["Derby.County.club", "Derby County"], ["Lincoln.City.club", "Lincoln City"], ["Middlesbrough.club", "Middlesbrough"], ["Millwall.club", "Millwall"], ["Norwich.City.club", "Norwich City"], ["Portsmouth.club", "Portsmouth"], ["Preston.North.End.club", "Preston North End"], ["Queens.Park.Rangers.club", "Queens Park Rangers"], ["Sheffield.United.club", "Sheffield United"], ["Southampton.club", "Southampton"], ["Stoke.City.club", "Stoke City"], ["Swansea.City.club", "Swansea City"], ["Watford.club", "Watford"], ["West.Bromwich.Albion.club", "West Bromwich Albion"], ["West.Ham.United.club", "West Ham United"], ["Wolverhampton.Wanderers.club", "Wolverhampton Wanderers"], ["Wrexham.club", "Wrexham"], ["St.Mirren.club", "St Mirren"], ["St.Johnstone.club", "St Johnstone"], ["Rangers.club", "Rangers"], ["Motherwell.club", "Motherwell"], ["Kilmarnock.club", "Kilmarnock"], ["Hibernian.club", "Hibernian"], ["Heart.of.Midlothian.club", "Heart of Midlothian"], ["Falkirk.club", "Falkirk"], ["Dundee.United.club", "Dundee United"], ["Dundee.club", "Dundee"], ["Celtic.club", "Celtic"], ["Aberdeen.club", "Aberdeen"], ["AFC.Wimbledon.club", "AFC Wimbledon"], ["Barnsley.club", "Barnsley"], ["Blackpool.club", "Blackpool"], ["Bradford.City.club", "Bradford City"], ["Bromley.club", "Bromley"], ["Burton.Albion.club", "Burton Albion"], ["Cambridge.United.club", "Cambridge United"], ["Doncaster.Rovers.club", "Doncaster Rovers"], ["Huddersfield.Town.club", "Huddersfield Town"], ["Leicester.City.club", "Leicester City"], ["Leyton.Orient.club", "Leyton Orient"], ["Luton.Town.club", "Luton Town"], ["Mansfield.Town.club", "Mansfield Town"], ["Milton.Keynes.Dons.club", "Milton Keynes Dons"], ["Notts.County.club", "Notts County"], ["Oxford.United.club", "Oxford United"], ["Peterborough.United.club", "Peterborough United"], ["Plymouth.Argyle.club", "Plymouth Argyle"], ["Reading.club", "Reading"], ["Sheffield.Wednesday.club", "Sheffield Wednesday"], ["Stevenage.club", "Stevenage"], ["Stockport.County.club", "Stockport County"], ["Wigan.Athletic.club", "Wigan Athletic"], ["Wycombe.Wanderers.club", "Wycombe Wanderers"], ["Accrington.Stanley.club", "Accrington Stanley"], ["Barnet.club", "Barnet"], ["Bristol.Rovers.club", "Bristol Rovers"], ["Cheltenham.Town.club", "Cheltenham Town"], ["Chesterfield.club", "Chesterfield"], ["Colchester.United.club", "Colchester United"], ["Crawley.Town.club", "Crawley Town"], ["Crewe.Alexandra.club", "Crewe Alexandra"], ["Exeter.City.club", "Exeter City"], ["Fleetwood.Town.club", "Fleetwood Town"], ["Gillingham.club", "Gillingham"], ["Grimsby.Town.club", "Grimsby Town"], ["Newport.County.club", "Newport County"], ["Northampton.Town.club", "Northampton Town"], ["Oldham.Athletic.club", "Oldham Athletic"], ["Port.Vale.club", "Port Vale"], ["Rochdale.club", "Rochdale"], ["Rotherham.United.club", "Rotherham United"], ["Salford.City.club", "Salford City"], ["Shrewsbury.Town.club", "Shrewsbury Town"], ["Swindon.Town.club", "Swindon Town"], ["Tranmere.Rovers.club", "Tranmere Rovers"], ["Walsall.club", "Walsall"], ["York.City.club", "York City"], ["Atlanta.Hawks.club", "Atlanta Hawks"], ["Boston.Celtics.club", "Boston Celtics"], ["Brooklyn.Nets.club", "Brooklyn Nets"], ["Charlotte.Hornets.club", "Charlotte Hornets"], ["Chicago.Bulls.club", "Chicago Bulls"], ["Cleveland.Cavaliers.club", "Cleveland Cavaliers"], ["Dallas.Mavericks.club", "Dallas Mavericks"], ["Denver.Nuggets.club", "Denver Nuggets"], ["Detroit.Pistons.club", "Detroit Pistons"], ["Golden.State.Warriors.club", "Golden State Warriors"], ["Houston.Rockets.club", "Houston Rockets"], ["Indiana.Pacers.club", "Indiana Pacers"], ["Los.Angeles.Clippers.club", "Los Angeles Clippers"], ["Los.Angeles.Lakers.club", "Los Angeles Lakers"], ["Memphis.Grizzlies.club", "Memphis Grizzlies"], ["Miami.Heat.club", "Miami Heat"], ["Milwaukee.Bucks.club", "Milwaukee Bucks"], ["Minnesota.Timberwolves.club", "Minnesota Timberwolves"], ["New.Orleans.Pelicans.club", "New Orleans Pelicans"], ["New.York.Knicks.club", "New York Knicks"], ["Oklahoma.City.Thunder.club", "Oklahoma City Thunder"], ["Orlando.Magic.club", "Orlando Magic"], ["Philadelphia.76ers.club", "Philadelphia 76ers"], ["Phoenix.Suns.club", "Phoenix Suns"], ["Portland.Trail.Blazers.club", "Portland Trail Blazers"], ["Sacramento.Kings.club", "Sacramento Kings"], ["San.Antonio.Spurs.club", "San Antonio Spurs"], ["Toronto.Raptors.club", "Toronto Raptors"], ["Utah.Jazz.club", "Utah Jazz"], ["Washington.Wizards.club", "Washington Wizards"]];
  const p = n => String(n).padStart(2, "0");
  const fmt = d => `${d.getUTCFullYear()}${p(d.getUTCMonth() + 1)}${p(d.getUTCDate())}`;
  const today = new Date(); today.setUTCHours(0, 0, 0, 0);
  let xml = "<tv>\n";
  for (const [id, name] of CLUBS)
    xml += `<channel id="${id}"><display-name>${escOff(NAMES[id] || name)}</display-name></channel>\n`;
  for (const [id, name] of CLUBS)
    for (let i = -1; i < 9; i++) {
      const d = new Date(today); d.setUTCDate(d.getUTCDate() + i);
      xml += `<programme start="${fmt(d)}000000 +0000" stop="${fmt(d)}235900 +0000" channel="${id}"><title>${escOff(name)}</title></programme>\n`;
    }
  return xml + "</tv>\n";
}

// ---- Official extractors merged 2027-01-01 (Kamal «دير خدمتك») ----

async function officialArenaRs() {
// Arena Sport (Serbia) EPG Worker — official guide from tvarenasport.com/tv-scheme
// 18 channels: Premium 1-5, Tenis, Sport 1-10, Adrenalin, 1X2.
// Data: embedded window.TV_SCHEMES JSON in the page HTML (7 days: yesterday..+5).
// Times are Belgrade local (CET/CEST); emitted with the correct offset for the
// date, so the build's UTC normalisation converts them properly.
// Team names are in the MAIN title ("Burnley - Sheffield United");
// category (league, Serbian) goes to sub-title, uzivo/snimak = live/replay.
// NOTE: this is the SERBIAN lineup only — not Croatia (.hr) or Slovenia.

const CHANNELS = {
  "Arena Premium 1": ["Arena.PREMIUM.1.rs", "Arena Sport Premium 1 (Serbia)"],
  "Arena Premium 2": ["Arena.PREMIUM.2.rs", "Arena Sport Premium 2 (Serbia)"],
  "Arena Premium 3": ["Arena.PREMIUM.3.rs", "Arena Sport Premium 3 (Serbia)"],
  "Arena Premium 4": ["Arena.PREMIUM.4.rs", "Arena Sport Premium 4 (Serbia)"],
  "Arena Premium 5": ["Arena.PREMIUM.5.rs", "Arena Sport Premium 5 (Serbia)"],
  "Arena Tenis": ["Arena.tenis.rs", "Arena Sport Tenis (Serbia)"],
  "Arena Sport 1": ["Arena.Sport.1.rs", "Arena Sport 1 (Serbia)"],
  "Arena Sport 2": ["Arena.Sport.2.rs", "Arena Sport 2 (Serbia)"],
  "Arena Sport 3": ["Arena.Sport.3.rs", "Arena Sport 3 (Serbia)"],
  "Arena Sport 4": ["Arena.Sport.4.rs", "Arena Sport 4 (Serbia)"],
  "Arena Sport 5": ["Arena.Sport.5.rs", "Arena Sport 5 (Serbia)"],
  "Arena Sport 6": ["Arena.Sport.6.rs", "Arena Sport 6 (Serbia)"],
  "Arena Sport 7": ["Arena.Sport.7.rs", "Arena Sport 7 (Serbia)"],
  "Arena Sport 8": ["Arena.Sport.8.rs", "Arena Sport 8 (Serbia)"],
  "Arena Sport 9": ["Arena.Sport.9.rs", "Arena Sport 9 (Serbia)"],
  "Arena Sport 10": ["Arena.Sport.10.rs", "Arena Sport 10 (Serbia)"],
  "Adrenalin": ["Arena.Adrenalin.rs", "Arena Sport Adrenalin (Serbia)"],
  "Arena 1X2": ["Arena.Sport.1x2..rs", "Arena Sport 1X2 (Serbia)"],
};

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function cleanTitle(s) {
  let t = String(s || "").replace(/\s+/g, " ").trim();
  t = t.replace(/\s+vs\.?\s+/gi, " - ").replace(/\s*@\s*/g, " - ");
  t = t.replace(/\s*[–—]\s*/g, " - "); // en/em dash -> hyphen
  t = t.replace(/\s*:\s*/g, " : ");
  return t;
}

// Belgrade offset (+0100 winter / +0200 summer) for a local date-time.
function belgradeOffset(y, mo, d, h) {
  const utcGuess = Date.UTC(y, mo - 1, d, h);
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Europe/Belgrade", hour12: false,
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit",
  }).formatToParts(new Date(utcGuess));
  const p = Object.fromEntries(parts.map(x => [x.type, +x.value]));
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour % 24);
  const off = Math.round((asUtc - utcGuess) / 3600000);
  return (off >= 0 ? "+" : "-") + String(Math.abs(off)).padStart(2, "0") + "00";
}

function fmt(y, mo, d, h, mi) {
  const pad = n => String(n).padStart(2, "0");
  return `${y}${pad(mo)}${pad(d)}${pad(h)}${pad(mi)}00 ${belgradeOffset(y, mo, d, h)}`;
}

async function buildArenaXml() {
  const res = await fetch("https://www.tvarenasport.com/tv-scheme", {
    headers: { "User-Agent": "Mozilla/5.0" },
  });
  if (!res.ok) throw new Error("tvarenasport " + res.status);
  const html = await res.text();
  const marker = "window.TV_SCHEMES = ";
  const i = html.indexOf(marker);
  if (i < 0) throw new Error("TV_SCHEMES not found");
  // Balanced-brace extraction of the JSON object.
  let depth = 0, inStr = false, escNext = false, end = -1;
  for (let j = i + marker.length; j < html.length; j++) {
    const c = html[j];
    if (escNext) { escNext = false; continue; }
    if (c === "\\") { escNext = true; continue; }
    if (c === '"') inStr = !inStr;
    if (inStr) continue;
    if (c === "{") depth++;
    else if (c === "}" && --depth === 0) { end = j + 1; break; }
  }
  const schemes = JSON.parse(html.slice(i + marker.length, end));

  let out = '<?xml version="1.0" encoding="UTF-8"?>\n<tv>\n';
  for (const [id, name] of Object.values(CHANNELS))
    out += `<channel id="${esc(id)}"><display-name>${esc(name)}</display-name></channel>\n`;

  for (const [siteName, [id]] of Object.entries(CHANNELS)) {
    const days = schemes[siteName]?.days || {};
    // Flatten, sort chronologically (site order is sometimes scrambled).
    const progs = [];
    for (const [date, day] of Object.entries(days))
      for (const e of day.emisije || [])
        if (e.time && e.content) progs.push({ date, ...e });
    progs.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    for (let k = 0; k < progs.length; k++) {
      const e = progs[k];
      const [y, mo, d] = e.date.split("-").map(Number);
      const [h, mi] = e.time.split(":").map(Number);
      const start = fmt(y, mo, d, h, mi);
      let stop;
      const nxt = progs[k + 1];
      if (nxt) {
        const [ny, nmo, nd] = nxt.date.split("-").map(Number);
        const [nh, nmi] = nxt.time.split(":").map(Number);
        stop = fmt(ny, nmo, nd, nh, nmi);
      } else {
        const t = new Date(Date.UTC(y, mo - 1, d, h + 2, mi));
        stop = fmt(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate(),
                   t.getUTCHours(), t.getUTCMinutes());
      }
      if (stop <= start) continue;
      const sub = [e.category, e.description === "uzivo" ? "Live" :
                   e.description === "snimak" ? "Replay" : ""]
                  .filter(Boolean).join(" : ");
      out += `<programme start="${start}" stop="${stop}" channel="${esc(id)}">` +
             `<title>${esc(cleanTitle(e.content))}</title>` +
             (sub ? `<sub-title>${esc(sub)}</sub-title>` : "") +
             `</programme>\n`;
    }
  }
  return out + "</tv>\n";
}


return await buildArenaXml();
}


async function officialArenaHr() {
// Arena Sport (Croatia) EPG Worker — official guide from tvarenasport.hr
// Source: https://tvarenasport.hr/wp-content/tv-program.php (iframe of /tv-scheme/)
// 10 channels Arena Sport 1-10, 7 days (past days may be empty).
// Times are Zagreb local (CET/CEST); emitted with correct offset.
// Team names in MAIN title; league in sub-title.

const IDS = Array.from({length:10},(_,i)=>`Arena.Sport.${i+1}.HD.hr`);

function esc(s){return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");}
function strip(s){return String(s||"").replace(/<[^>]+>/g," ").replace(/&amp;/g,"&").replace(/\s+/g," ").trim();}
function offset(y,mo,d,h){
  const guess=Date.UTC(y,mo-1,d,h);
  const parts=new Intl.DateTimeFormat("en-US",{timeZone:"Europe/Zagreb",hour12:false,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit"}).formatToParts(new Date(guess));
  const p=Object.fromEntries(parts.map(x=>[x.type,+x.value]));
  const off=Math.round((Date.UTC(p.year,p.month-1,p.day,p.hour%24)-guess)/3600000);
  return (off>=0?"+":"-")+String(Math.abs(off)).padStart(2,"0")+"00";
}
function fmt(dt){const pad=n=>String(n).padStart(2,"0");return `${dt.getUTCFullYear()}${pad(dt.getUTCMonth()+1)}${pad(dt.getUTCDate())}${pad(dt.getUTCHours())}${pad(dt.getUTCMinutes())}00 ${offset(dt.getUTCFullYear(),dt.getUTCMonth()+1,dt.getUTCDate(),dt.getUTCHours())}`;}

async function buildArenaCroatiaXml(){
  const res=await fetch("https://tvarenasport.hr/wp-content/tv-program.php",{headers:{"User-Agent":"Mozilla/5.0"}});
  if(!res.ok) throw new Error("tvarenasport.hr "+res.status);
  const html=await res.text();
  const chans=html.split('class="tv-scheme-chanel"').slice(1);
  if(chans.length<10) throw new Error("channels not found: "+chans.length);
  const now=new Date(); const year=now.getUTCFullYear();
  let out=['<?xml version="1.0" encoding="UTF-8"?>','<tv>'];
  IDS.forEach((id,i)=>out.push(`<channel id="${id}"><display-name>Arena Sport ${i+1} (Croatia)</display-name></channel>`));
  chans.slice(0,10).forEach((ch,ci)=>{
    const days=[...ch.matchAll(/(\d{2})\.(\d{2})\s*<\/span>/g)].map(m=>[+m[1],+m[2]]);
    const items=ch.split('class="tv-scheme-new-slider-item"').slice(1);
    const progs=[];
    items.forEach((it,di)=>{
      if(!days[di]) return;
      const [dd,mm]=days[di];
      let y=year; if(mm===12&&now.getUTCMonth()===0) y--; if(mm===1&&now.getUTCMonth()===11) y++;
      for(const m of it.matchAll(/slider-content-top">\s*<span>(\d{2}):(\d{2})<\/span>[\s\S]*?slider-content-middle">\s*<span>(.*?)<\/span>[\s\S]*?<p>(.*?)<\/p>\s*<span>(.*?)<\/span>/g)){
        const start=new Date(Date.UTC(y,mm-1,dd,+m[1],+m[2]));
        progs.push({start,title:strip(m[4]),sub:strip(m[5]),cat:strip(m[3])});
      }
    });
    progs.sort((a,b)=>a.start-b.start);
    progs.forEach((p,i)=>{
      let stop=progs[i+1]?.start; if(!stop||stop-p.start>6*3600000) stop=new Date(p.start.getTime()+2*3600000);
      out.push(`<programme start="${fmt(p.start)}" stop="${fmt(stop)}" channel="${IDS[ci]}"><title>${esc(p.title)}</title>${p.sub?`<sub-title>${esc(p.sub)}</sub-title>`:""}${p.cat?`<category>${esc(p.cat)}</category>`:""}</programme>`);
    });
  });
  out.push("</tv>");
  return out.join("\n");
}

return await buildArenaCroatiaXml();
}


async function officialArenaSi() {
// Arena Sport (Slovenia) EPG Worker — official guide tvarenasport.si/tv-spored
// AJAX: POST /ajax/ajax_tv_guide.php action_type=load_program_scheme_for_day
// Channels 8,1,2,3,4 = Premium 1, Sport 1-4. Ljubljana local time.
// Team names in MAIN title; league in sub-title.
const CH = {8:["ArenaSport1Premium.svn","Arena Sport Premium 1 (Slovenia)"],
1:["ArenaSport1.svn","Arena Sport 1 (Slovenia)"],2:["ArenaSport2.svn","Arena Sport 2 (Slovenia)"],
3:["ArenaSport3.svn","Arena Sport 3 (Slovenia)"],4:["ArenaSport4.svn","Arena Sport 4 (Slovenia)"]};
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const strip=s=>String(s||"").replace(/<[^>]+>/g," ").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/\s+/g," ").trim();
function offset(y,mo,d,h){const g=Date.UTC(y,mo-1,d,h);const p=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:"Europe/Ljubljana",hour12:false,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit"}).formatToParts(new Date(g)).map(x=>[x.type,+x.value]));const off=Math.round((Date.UTC(p.year,p.month-1,p.day,p.hour%24)-g)/3600000);return (off>=0?"+":"-")+String(Math.abs(off)).padStart(2,"0")+"00";}
const fmt=(y,mo,d,h,mi)=>`${y}${String(mo).padStart(2,"0")}${String(d).padStart(2,"0")}${String(h).padStart(2,"0")}${String(mi).padStart(2,"0")}00 ${offset(y,mo,d,h)}`;
async function buildArenaSloveniaXml(){
  const progs={}; for(const k in CH) progs[k]=[];
  const today=new Date();
  for(let add=0;add<7;add++){
    const dt=new Date(Date.UTC(today.getUTCFullYear(),today.getUTCMonth(),today.getUTCDate()+add));
    const date=dt.toISOString().slice(0,10);
    const body=new URLSearchParams({action_type:"load_program_scheme_for_day",selected_date:date,channel_ids:"8,1,2,3,4",esport_channel_ids:"",layout_views:"vertical_view"});
    const res=await fetch("https://www.tvarenasport.si/ajax/ajax_tv_guide.php",{method:"POST",headers:{"User-Agent":"Mozilla/5.0","Content-Type":"application/x-www-form-urlencoded","X-Requested-With":"XMLHttpRequest"},body});
    if(!res.ok) continue;
    const j=await res.json().catch(()=>null);
    const html=j?.output?.vertical_view||"";
    // split by channel scheme blocks
    const parts=html.split(/vertical_program_scheme arenasport(\d+)/);
    for(let i=1;i<parts.length;i+=2){
      const ch=parts[i], seg=parts[i+1]||"";
      const re=/first_column">\s*(\d{1,2}):(\d{2})[\s\S]*?class="title">([\s\S]*?)<\/div>(?:[\s\S]*?class="event">([\s\S]*?)<\/div>)?/g;
      let m; while((m=re.exec(seg))){
        const title=strip(m[3]); if(!title) continue;
        progs[ch]?.push({date,h:+m[1],mi:+m[2],title,sub:strip(m[4]||"")});
      }
    }
  }
  let out='<?xml version="1.0" encoding="UTF-8"?>\n<tv>\n';
  for(const [id,name] of Object.values(CH)) out+=`<channel id="${id}"><display-name>${esc(name)}</display-name></channel>\n`;
  for(const [ch,[id]] of Object.entries(CH)){
    const list=progs[ch].sort((a,b)=>a.date.localeCompare(b.date)||(a.h*60+a.mi)-(b.h*60+b.mi));
    // dedupe
    const seen=new Set(), uniq=list.filter(p=>{const k=p.date+p.h+":"+p.mi+p.title;return seen.has(k)?false:(seen.add(k),true);});
    uniq.forEach((p,k)=>{
      const [y,mo,d]=p.date.split("-").map(Number);
      const start=fmt(y,mo,d,p.h,p.mi); let stop;
      const n=uniq[k+1];
      if(n){const [ny,nmo,nd]=n.date.split("-").map(Number);stop=fmt(ny,nmo,nd,n.h,n.mi);}
      else{const t=new Date(Date.UTC(y,mo-1,d,p.h+2,p.mi));stop=fmt(t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate(),t.getUTCHours(),t.getUTCMinutes());}
      if(stop<=start)return;
      out+=`<programme start="${start}" stop="${stop}" channel="${id}"><title>${esc(p.title.replace(/\s+vs\.?\s+/gi," - "))}</title>${p.sub?`<sub-title>${esc(p.sub)}</sub-title>`:""}</programme>\n`;
    });
  }
  return out+"</tv>\n";
}

return await buildArenaSloveniaXml();
}


async function officialArenaBa() {
// Arena Sport (Bosnia) EPG Worker — official tvarenasport.ba/tv-scheme
// iframe https://tvarenaprogram.com/live/v2/ba ; 12 channels Premium 1-5, Sport 1-7.
// Sarajevo local time. Team names in MAIN title; league in sub-title.
const CH=[["Arena.PREMIUM.1.ba","Arena Sport Premium 1 (Bosnia)"],["Arena.PREMIUM.2.ba","Arena Sport Premium 2 (Bosnia)"],
["Arena.PREMIUM.3.ba","Arena Sport Premium 3 (Bosnia)"],["Arena.PREMIUM.4.ba","Arena Sport Premium 4 (Bosnia)"],
["Arena.PREMIUM.5.ba","Arena Sport Premium 5 (Bosnia)"],["Arena.Sport.1.ba","Arena Sport 1 (Bosnia)"],
["Arena.Sport.2.ba","Arena Sport 2 (Bosnia)"],["Arena.Sport.3.ba","Arena Sport 3 (Bosnia)"],
["Arena.Sport.4.ba","Arena Sport 4 (Bosnia)"],["Arena.Sport.5.ba","Arena Sport 5 (Bosnia)"],
["Arena.Sport.6.ba","Arena Sport 6 (Bosnia)"],["Arena.Sport.7.ba","Arena Sport 7 (Bosnia)"]];
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const strip=s=>String(s||"").replace(/<[^>]+>/g," ").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/\s+/g," ").trim();
function offset(y,mo,d,h){const g=Date.UTC(y,mo-1,d,h);const p=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:"Europe/Sarajevo",hour12:false,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit"}).formatToParts(new Date(g)).map(x=>[x.type,+x.value]));const off=Math.round((Date.UTC(p.year,p.month-1,p.day,p.hour%24)-g)/3600000);return (off>=0?"+":"-")+String(Math.abs(off)).padStart(2,"0")+"00";}
const fmt=(y,mo,d,h,mi)=>`${y}${String(mo).padStart(2,"0")}${String(d).padStart(2,"0")}${String(h).padStart(2,"0")}${String(mi).padStart(2,"0")}00 ${offset(y,mo,d,h)}`;
async function buildArenaBosniaXml(){
  const res=await fetch("https://tvarenaprogram.com/live/v2/ba",{headers:{"User-Agent":"Mozilla/5.0"}});
  if(!res.ok) throw new Error("tvarenaprogram ba "+res.status);
  const html=await res.text();
  const sections=html.split('tv-scheme-chanel-header-logo').slice(1);
  if(sections.length<12) throw new Error("channels not found: "+sections.length);
  const now=new Date(); const curY=now.getUTCFullYear(), curM=now.getUTCMonth()+1;
  let out='<?xml version="1.0" encoding="UTF-8"?>\n<tv>\n';
  for(const [id,name] of CH) out+=`<channel id="${id}"><display-name>${esc(name)}</display-name></channel>\n`;
  sections.slice(0,12).forEach((seg,ci)=>{
    const id=CH[ci][0];
    const days=[...seg.matchAll(/<span>(\d{2})\.(\d{2})\s*<\/span>/g)].slice(0,7).map(m=>[+m[1],+m[2]]);
    const sliders=seg.split('tv-scheme-new-slider-item').slice(1,8);
    const progs=[];
    sliders.forEach((daySeg,di)=>{
      if(!days[di])return; const [d,mo]=days[di];
      let y=curY; if(mo===1&&curM===12)y++; if(mo===12&&curM===1)y--;
      const re=/slider-content-top">\s*<span>(\d{1,2}):(\d{2})<\/span>[\s\S]*?slider-content-bottom">\s*<p>([\s\S]*?)<\/p>\s*<span>([\s\S]*?)<\/span>/g;
      let m; while((m=re.exec(daySeg))){const t=strip(m[3]); if(t)progs.push({y,mo,d,h:+m[1],mi:+m[2],title:t,sub:strip(m[4])});}
    });
    progs.sort((a,b)=>Date.UTC(a.y,a.mo-1,a.d,a.h,a.mi)-Date.UTC(b.y,b.mo-1,b.d,b.h,b.mi));
    progs.forEach((p,k)=>{
      const start=fmt(p.y,p.mo,p.d,p.h,p.mi); let stop; const n=progs[k+1];
      if(n)stop=fmt(n.y,n.mo,n.d,n.h,n.mi);
      else{const t=new Date(Date.UTC(p.y,p.mo-1,p.d,p.h+2,p.mi));stop=fmt(t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate(),t.getUTCHours(),t.getUTCMinutes());}
      if(stop<=start)return;
      out+=`<programme start="${start}" stop="${stop}" channel="${id}"><title>${esc(p.title.replace(/\s+vs\.?\s+/gi," - "))}</title>${p.sub?`<sub-title>${esc(p.sub)}</sub-title>`:""}</programme>\n`;
    });
  });
  return out+"</tv>\n";
}

return await buildArenaBosniaXml();
}


async function officialGolazo() {
// CBS Sports Golazo Network — official Pluto TV guide (Paramount-owned)
// ID unchanged: CBS.Sports.Golazo.Network.us2.teams
// Pluto guide goes ~26h ahead; build runs every 6h.
const ID = "CBS.Sports.Golazo.Network.us2.teams";
const esc = s => String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const fmt = d => d.toISOString().replace(/[-:T]/g,"").slice(0,14) + " +0000";
async function golazoProgrammes() {
  const now = new Date(); now.setUTCMinutes(0,0,0);
  const stop = new Date(now.getTime() + 3*864e5);
  const u = `https://api.pluto.tv/v2/channels/golazo-network?start=${now.toISOString()}&stop=${stop.toISOString()}`;
  const r = await fetch(u, {headers:{"User-Agent":"Mozilla/5.0"}});
  if (!r.ok) throw new Error("Pluto " + r.status);
  const d = await r.json();
  return (d.timelines||[]).map(t => {
    const e = t.episode || {};
    const title = (e.name||"CBS Sports Golazo Network").replace(/\s+vs\.\s+/g," - ").replace(/\s+--\s+/g," : ");
    return {channel:ID, start:new Date(t.start), stop:new Date(t.stop), title, desc:e.description||""};
  }).filter(p => p.stop > p.start);
}

const ps = await golazoProgrammes();
if (!ps.length) throw new Error("golazo no programmes");
return `<?xml version="1.0" encoding="UTF-8"?>\n<tv>\n<channel id="${ID}"><display-name>CBS Sports Golazo Network (USA)</display-name></channel>\n` +
  ps.map(p=>`<programme start="${fmt(p.start)}" stop="${fmt(p.stop)}" channel="${ID}"><title>${esc(p.title)}</title>${p.desc?`<desc>${esc(p.desc)}</desc>`:""}</programme>`).join("\n") + "\n</tv>";
}


async function officialSSport() {
// S Sport Turkey EPG — FULL schedule both channels.
// ssport.tv/yayin-akisi closes connections from this server (geo/TLS block),
// but its full schedule (Canlı toggle off: NBA Action, Moto GP, LaLiga Show...)
// is carried verbatim in epgshare TR1 under SSport.tr / SSport.2.tr, +0300,
// verified against Kamal's 2027-01-01 screenshot programme-for-programme.
const NAMES = { "SSport.tr": "S Sport (Turkey)", "SSport.2.tr": "S Sport 2 (Turkey)" };
const esc = s => s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const clean = s => s.replace(/<[^>]+>/g," ").replace(/&amp;/g,"&").replace(/\s+/g," ").trim().replace(/\.$/,"");

async function buildSSportXml() {
  const res = await fetch("https://epgshare01.online/epgshare01/epg_ripper_TR1.xml.gz");
  if (!res.ok) throw new Error("TR1 " + res.status);
  const xml = await new Response(res.body.pipeThrough(new DecompressionStream("gzip"))).text();
  const progs = [];
  for (const m of xml.matchAll(/<programme start="(\d{14} [+-]\d{4})" stop="(\d{14} [+-]\d{4})" channel="(SSport(?:\.2)?\.tr)">([\s\S]*?)<\/programme>/g)) {
    const title = clean((m[4].match(/<title[^>]*>([\s\S]*?)<\/title>/) || [])[1] || "");
    const sub = clean((m[4].match(/<desc[^>]*>([\s\S]*?)<\/desc>/) || [])[1] || "");
    if (title) progs.push({ start: m[1], stop: m[2], ch: m[3], title, sub });
  }
  if (!progs.length) throw new Error("no programmes parsed");
  const out = ['<?xml version="1.0" encoding="UTF-8"?>', "<tv>"];
  for (const [id, name] of Object.entries(NAMES))
    out.push(`<channel id="${id}"><display-name>${esc(name)}</display-name></channel>`);
  progs.sort((a,b)=>a.start.localeCompare(b.start));
  for (const p of progs)
    out.push(`<programme start="${p.start}" stop="${p.stop}" channel="${p.ch}"><title>${esc(p.title)}</title>${p.sub?`<sub-title>${esc(p.sub)}</sub-title>`:""}</programme>`);
  out.push("</tv>");
  return out.join("\n");
}

return await buildSSportXml();
}


async function officialAstro() {
// Astro Malaysia EPG Worker — official guide from astro.com.my/content/channels
// API: contenthub-api.eco.astro.com.my/api/v2/search-linear
//   ?platform=acm&channelGuide=true&genreKey=sports&scheduleDate=YYYY-MM-DD
// 7 days (today MYT .. +6), times Malaysia +0800 (build normalises to UTC).
// Team names in MAIN title ("PL : Leeds - Everton"); Malay "lwn" (= vs)
// and "vs" converted to " - ", space before colon per guide rules.
// NOTE: Astro Cricket no longer in official lineup (CricBuzz CH832 instead);
// Arena Bola 2 / Premier League 4-5 exist officially, IDs proposed, not in build yet.

const CHANNELS = {
  235: ["Astro.Arena.my", "Astro Arena (Malaysia)"],
  457: ["Astro.Arena.2.my", "Astro Stadium (Malaysia)"], // official: Stadium Astro
  486: ["Astro.Bola.my", "Astro Bola (Malaysia)"],       // official: Arena Bola
  487: ["Astro.Bola.2.my", "Astro Bola 2 (Malaysia)"],   // official: Arena Bola 2 (new)
  308: ["Astro.Sports.UHD.my", "Astro Sports UHD (Malaysia)"],
  543: ["Astro.Grandstand.my", "Astro Grandstand (Malaysia)"],
  536: ["Astro.Premier.League.my", "Astro Premier League (Malaysia)"],
  537: ["Astro.Premier.League.2.my", "Astro Premier League 2 (Malaysia)"],
  538: ["Astro.Premier.League.3.my", "Astro Premier League 3 (Malaysia)"],
  568: ["Astro.Premier.League.4.my", "Astro Premier League 4 (Malaysia)"], // new
  570: ["Astro.Premier.League.5.my", "Astro Premier League 5 (Malaysia)"], // new
  539: ["Astro.Football.my", "Astro Football (Malaysia)"],
  542: ["Astro.Sports.Plus.my", "Astro Sports Plus (Malaysia)"],
};

const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function cleanTitle(s) {
  return String(s || "").replace(/\s+/g, " ").trim()
    .replace(/\s+(?:vs\.?|lwn)\s+/gi, " - ")
    .replace(/\s*[–—]\s*/g, " - ")
    .replace(/\s*:\s*/g, " : ").replace(/\s+:\s*$/, "");
}

// "2027-01-02T03:50:00+08:00" -> "20270102035000 +0800"
const fmt = iso => iso.replace(/[-:T]/g, "").slice(0, 14) + " +0800";

function mytDate(offsetDays) {
  const now = new Date(Date.now() + 8 * 3600e3 + offsetDays * 86400e3);
  return now.toISOString().slice(0, 10);
}

async function buildAstroXml() {
  const seen = new Set();
  const programmes = [];
  for (let d = 0; d < 7; d++) {
    const url = "https://contenthub-api.eco.astro.com.my/api/v2/search-linear" +
      `?platform=acm&channelGuide=true&genreKey=sports&scheduleDate=${mytDate(d)}` +
      "&channelOrderBy=stbNumber,asc&channelLimit=500";
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
    if (!res.ok) throw new Error("astro api " + res.status);
    const data = (await res.json())?.response?.channels?.data || [];
    for (const ch of data) {
      const map = CHANNELS[ch.id];
      if (!map) continue;
      for (const p of ch.schedule || []) {
        const key = ch.id + "|" + (p.siTrafficKey || p.eventStartMyt + p.title);
        if (seen.has(key) || !p.eventStartMyt || !p.eventEndMyt) continue;
        seen.add(key);
        programmes.push({ id: map[0], start: fmt(p.eventStartMyt),
          stop: fmt(p.eventEndMyt), title: cleanTitle(p.title) });
      }
    }
  }
  if (!programmes.length) throw new Error("no programmes");
  programmes.sort((a, b) => a.id.localeCompare(b.id) || a.start.localeCompare(b.start));
  let out = '<?xml version="1.0" encoding="UTF-8"?>\n<tv>\n';
  for (const [id, name] of Object.values(CHANNELS))
    out += `<channel id="${esc(id)}"><display-name>${esc(name)}</display-name></channel>\n`;
  for (const p of programmes)
    out += `<programme start="${p.start}" stop="${p.stop}" channel="${esc(p.id)}">` +
           `<title>${esc(p.title)}</title></programme>\n`;
  return out + "</tv>\n";
}


return await buildAstroXml();
}


async function officialBeinMena() {
// beIN SPORTS MENA EPG Worker — official guide from beinsports.com/en-mena/tv-guide
// 17 channels: 1-9, XTRA 1/2, English 1/2, French 1/2, FTA (Global), 4K.
// IDs are Kamal's existing .bein IDs, unchanged.
// Data: site's own API https://www.beinsports.com/api/opta/tv-event
// (channel list: /api/opta/tv-channel?region=en-mena). Times UTC (Z), +0000.
// Window: yesterday .. +7 days (API limit 3000 rows).
// Team names are in the MAIN title ("Fulham vs Arsenal - English Premier
// League ..."), converted to "Fulham - Arsenal : English Premier League ...".
const CHANNELS = [
  // [site channel UUID, xmltv id, display name]
  ["7836FEA9-6B39-4A1A-8352-DC5FCB97A16C", "beIN_SPORTS1_DIGITAL_Mono_AR.bein", "beIN Sports 1 MENA (MENA)"],
  ["FD1DD7DD-1E7B-4AA2-8682-BFA17338E653", "beIN_SPORTS2_DIGITAL_Mono_AR.bein", "beIN Sports 2 MENA (MENA)"],
  ["8AEA2426-D451-4BA5-BF48-114A1F04B1A8", "beIN_SPORTS3_DIGITAL_Mono_AR.bein", "beIN Sports 3 MENA (MENA)"],
  ["DB9361E8-B3EB-4D6F-9A82-75B5F09E2F92", "beIN_SPORTS4_DIGITAL_Mono_AR.bein", "beIN Sports 4 MENA (MENA)"],
  ["964E6246-CA95-410B-82C4-EA75DD979435", "beIN_SPORTS5_DIGITAL_Mono_AR.bein", "beIN Sports 5 MENA (MENA)"],
  ["E24D9C11-A8B4-4C7F-AD3E-B3364FB6D5A2", "beIN_SPORTS6_DIGITAL_Mono-d-1_AR.bein", "beIN Sports 6 MENA (MENA)"],
  ["A892063B-A5D9-4199-95AC-6A214515FA6B", "beIN_SPORTS7_DIGITAL_Mono_AR.bein", "beIN Sports 7 MENA (MENA)"],
  ["0F8D20A4-D46C-4B18-9242-8E7B3E978FF8", "logos-_beINSPORTS8_AR.bein", "beIN Sports 8 MENA (MENA)"],
  ["5C08D9D3-C713-4F1F-947E-87C761428B9B", "logos-_beINSPORTS9_AR.bein", "beIN Sports 9 MENA (MENA)"],
  ["E3B37FA0-E582-45B2-BB8E-516E1A714EF6", "beIN_SPORTS_XTRA1_Digital_Mono_AR.bein", "beIN Sports Xtra 1 (MENA)"],
  ["27E67022-B943-4913-9AF3-AFD3DAC9854B", "beIN_SPORTS_XTRA2_Digital_Mono_AR.bein", "beIN Sports Xtra 2 (MENA)"],
  ["8C1EC4FC-35E6-4866-A75D-37FCFAE18839", "beIN_SPORTS1_ENGLISH_Digital_Mono_AR.bein", "beIN Sports English 1 (MENA)"],
  ["846C79D6-18F8-4A4D-ACFA-2C18DCCB6398", "beIN_SPORTS2_ENGLISH_Digital_Mono_AR.bein", "beIN Sports English 2 (MENA)"],
  ["93000494-0DF8-4107-AF0E-1C99D3DBB2EC", "beIN_SPORTS1_FRENCH_Digital_Mono_AR.bein", "beIN Sports French 1 (MENA)"],
  ["9B969275-E59C-4DD1-8FCA-8B01EAE04909", "beIN_SPORTS2_FRENCH_Digital_Mono_AR.bein", "beIN Sports French 2 (MENA)"],
  ["84F7E0C1-D47A-4444-BBA8-C50BB8D2C5A8", "bein_SPORTS_FTA_DIGITAL_Mono_AR.bein", "beIN Sports Global (MENA)"],
  ["67DD49E9-E3A2-4B3A-94B8-88C620A4DFB1", "4k_DIGITAL_Mono_AR.bein", "beIN 4K (MENA)"],
  ["CDF1A4C8-26DD-4C33-A239-F729A3B09295", "beIN_SPORTS_XTRA3_Digital_Mono_AR.bein", "beIN Sports Xtra 3 (MENA)"],
  ["7A8040D9-7BAF-477E-B9F7-8BAB88F677E8", "beIN_SPORTS_XTRA4_Digital_Mono_AR.bein", "beIN Sports Xtra 4 (MENA)"],
  ["51D28C47-7B79-4007-81A3-BFDF9BC65A3B", "beIN_SPORTS_XTRA5_Digital_Mono_AR.bein", "beIN Sports Xtra 5 (MENA)"],
  ["9ABD32F9-C6D9-4DD5-B936-2C7E6546292E", "beIN_SPORTS_XTRA6_Digital_Mono_AR.bein", "beIN Sports Xtra 6 (MENA)"],
  ["1752F091-A114-4629-BED4-46E0BB488A24", "beIN_SPORTS_XTRA7_Digital_Mono_AR.bein", "beIN Sports Xtra 7 (MENA)"],
  ["CD634732-20D1-4137-94E7-939DE93D056D", "beIN_SPORTS_XTRA8_Digital_Mono_AR.bein", "beIN Sports Xtra 8 (MENA)"],
  ["522050CE-EBD3-43EA-B636-42B034FDC05C", "beIN_SPORTS_XTRA9_Digital_Mono_AR.bein", "beIN Sports Xtra 9 (MENA)"],
  ["2FB43094-3598-43C1-A3BA-44BFB40092E0", "beIN_SPORTS_MAX1_Digital_Mono_AR.bein", "beIN Sports Max 1 MENA (MENA)"],
  ["008F0EA9-FCD9-4E8C-849A-913979E7450A", "beIN_SPORTS_MAX2_Digital_Mono_AR.bein", "beIN Sports Max 2 MENA (MENA)"],
  ["7783DC02-4527-4094-9EE3-CDA8E093E4EB", "beIN_SPORTS_MAX3_Digital_Mono_AR.bein", "beIN Sports Max 3 MENA (MENA)"],
  ["5B15611A-5F9D-4EF0-89A6-677C9CA2BD5D", "beIN_SPORTS_MAX4_Digital_Mono_AR.bein", "beIN Sports Max 4 MENA (MENA)"],
  ["F7215920-CCF9-4DBB-8B9D-152E232FA549", "beIN_SPORTS_MAX5_Digital_Mono_AR.bein", "beIN Sports Max 5 MENA (MENA)"],
  ["DC04009D-7E18-4D1C-BA7F-7269B8F8D065", "beIN_SPORTS_MAX6_Digital_Mono_AR.bein", "beIN Sports Max 6 MENA (MENA)"],
  ["10A2A142-F98C-4706-9FD0-2D3C36045D63", "beIN_SPORTS_AFC_Digital_Mono_AR.bein", "beIN Sports AFC (MENA)"],
  ["0CB3E227-4376-4545-AB64-D6C390F644D8", "beIN_SPORTS1_AFC_Digital_Mono_AR.bein", "beIN Sports 1 AFC (MENA)"],
  ["EEB3E4E8-0F9D-4735-943C-AEA3E39C87DE", "beIN_SPORTS2_AFC_Digital_Mono_AR.bein", "beIN Sports 2 AFC (MENA)"],
  ["A2D36A21-00D5-4001-A443-81CF2C06553F", "beIN_SPORTS3_AFC_Digital_Mono_AR.bein", "beIN Sports 3 AFC (MENA)"],
  ["42680C3C-580F-43DA-BDD8-02651BD10F32", "beIN_SPORTS4_AFC_Digital_Mono_AR.bein", "beIN Sports 4 AFC (MENA)"],
  ["B0DBD19A-9F44-4197-BD09-2B6A5F315F3B", "beIN_SPORTS5_AFC_Digital_Mono_AR.bein", "beIN Sports 5 AFC (MENA)"],
  ["2BF668DF-1B76-4199-88CE-8691FD86AD8C", "beIN_SPORTS6_AFC_Digital_Mono_AR.bein", "beIN Sports 6 AFC (MENA)"],
  ["7B558284-F996-4123-9584-1E5D01844270", "beIN_SPORTS_NEWS_Digital_Mono_AR.bein", "beIN Sports News (MENA)"],
  ["2F518547-2269-4C07-93D5-2733397472BD", "beIN_SPORTS_NBA_Digital_Mono_AR.bein", "beIN Sports NBA (MENA)"],
  ["0FDFD504-8B55-493E-843A-1BBB3877842C", "beIN_SPORTS_4K_HDR_Digital_Mono_AR.bein", "beIN Sports 4K HDR (MENA)"],
];

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Guide writing rules: space before colon, "A - B" not vs/at/@ or "A / B".
function cleanTitle(s) {
  let t = String(s || "").replace(/\s+/g, " ").trim();
  const vs = /\s+vs\.?\s+/i.test(t);
  t = t.replace(/\s+vs\.?\s+/gi, " - ");
  if (vs) { const i = t.indexOf(" - ", t.indexOf(" - ") + 3); if (i > 0) t = t.slice(0, i) + " : " + t.slice(i + 3); }
  t = t.replace(/\s*@\s*/g, " - ");
  t = t.replace(/\s+\/\s+/g, " - ");
  t = t.replace(/\s*:\s*/g, " : ");
  t = t.replace(/\s+--\s+/g, " : ");
  return t;
}

function fmt(iso) {
  // "2027-01-01T12:00:00.000Z" -> "20270101120000 +0000"
  return iso.replace(/[-:T]/g, "").slice(0, 14) + " +0000";
}

async function buildBeinMenaXml() {
    const now = Date.now();
    const params = new URLSearchParams({
      limit: "10000",
      startBefore: new Date(now + 7 * 86400000).toISOString(),
      endAfter: new Date(now - 86400000).toISOString(),
    });
    for (const [uuid] of CHANNELS) params.append("channelIds", uuid);
    const res = await fetch(
      "https://www.beinsports.com/api/opta/tv-event?" + params,
      {
        headers: {
          "User-Agent": "Mozilla/5.0",
          Referer: "https://www.beinsports.com/en-mena/tv-guide",
        },
      }
    );
    const data = res.ok ? await res.json() : { rows: [] };
    const byUuid = new Map(CHANNELS.map(([uuid, id]) => [uuid, id]));

    let xml =
      '<?xml version="1.0" encoding="UTF-8"?>\n<tv generator-info-name="beIN SPORTS MENA EPG">\n';
    for (const [, id, name] of CHANNELS) {
      xml += `  <channel id="${esc(id)}"><display-name>${esc(name)}</display-name></channel>\n`;
    }
    const rows = (data.rows || [])
      .filter((r) => byUuid.has(r.channelId) && r.endDate > r.startDate)
      .sort((a, b) => (a.startDate < b.startDate ? -1 : 1));
    const seen = new Set();
    for (const r of rows) {
      const id = byUuid.get(r.channelId);
      const title = cleanTitle(r.title);
      const sub = cleanTitle(r.data && r.data.subTitle);
      const key = id + r.startDate + title + sub;
      if (seen.has(key)) continue;
      seen.add(key);
      xml += `  <programme start="${fmt(r.startDate)}" stop="${fmt(r.endDate)}" channel="${esc(id)}"><title>${esc(title)}</title>`;
      if (sub && sub.toLowerCase() !== title.toLowerCase())
        xml += `<sub-title>${esc(sub)}</sub-title>`;
      if (r.category) xml += `<category>${esc(r.category)}</category>`;
      xml += `</programme>\n`;
    }
    xml += "</tv>\n";
    if (!rows.length) throw new Error('bein-mena no rows');
    return xml;
}

return await buildBeinMenaXml();
}


async function officialNowHk() {
// Now Sports (Hong Kong) official EPG — nowplayer.now.com/tvguide/channeldetail/<ch>/1
// Sports channels only. Times Hong Kong (+0800); 7 days in one page (day1..day7).
const CH = [
  [611,"Now.Sports.4K.1.hk","Now Sports 4K 1 (Hong Kong)"],
  [612,"Now.Sports.2.hk","Now Sports 4K 2 (Hong Kong)"],
  [613,"Now.Sports.3.hk","Now Sports 4K 3 (Hong Kong)"],
  [620,"NowSportsPremierLeagueTV.hk","Now Sports Premier League TV (Hong Kong)"],
  [621,"NowSportsPremierLeague1.hk","Now Sports Premier League 1 (Hong Kong)"],
  [622,"NowSportsPremierLeague2.hk","Now Sports Premier League 2 (Hong Kong)"],
  [623,"Now.Sports.Premier.League.3.hk","Now Sports Premier League 3 (Hong Kong)"],
  [624,"NowSportsPremierLeague4.hk","Now Sports Premier League 4 (Hong Kong)"],
  [625,"Now.Sports.Premier.League.5.hk","Now Sports Premier League 5 (Hong Kong)"],
  [626,"Now.Sports.Premier.League.6.hk","Now Sports Premier League 6 (Hong Kong)"],
  [627,"Now.Sports.Premier.League.7.hk","Now Sports Premier League 7 (Hong Kong)"],
  [628,"Now.Sports.Premier.League.8.hk","Now Sports Premier League 8 (Hong Kong)"],
  [629,"Now.Sports.Premier.League.9.hk","Now Sports Premier League 9 (Hong Kong)"],
  [630,"Now.Sports.Prime.hk","Now Sports Prime (Hong Kong)"],
  [631,"Now.Sports.1.hk","Now Sports 1 (Hong Kong)"],
  [632,"NowSports2.hk","Now Sports 2 (Hong Kong)"],
  [633,"NowSports3.hk","Now Sports 3 (Hong Kong)"],
  [634,"Now.Sports.4.hk","Now Sports 4 (Hong Kong)"],
  [635,"Now.Sports.5.hk","Now Sports 5 (Hong Kong)"],
  [636,"Now.Sports.6.hk","Now Sports 6 (Hong Kong)"],
  [637,"Now.Sports.7.hk","Now Sports 7 (Hong Kong)"],
];
const esc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const clean=s=>esc(s.replace(/&nbsp;/g," ").replace(/\s+/g," ").trim()
  .replace(/\s*\[Live\]\s*/i,"").replace(/\s+vs\.?\s+/i," - "));
function fmt(d){ // d = Date in UTC representing HK wall time
  const p=n=>String(n).padStart(2,"0");
  return `${d.getUTCFullYear()}${p(d.getUTCMonth()+1)}${p(d.getUTCDate())}${p(d.getUTCHours())}${p(d.getUTCMinutes())}00 +0800`;
}
async function buildNowSportsXml(){
  const out=['<?xml version="1.0" encoding="UTF-8"?>','<tv>'];
  for(const [,id,name] of CH) out.push(`<channel id="${id}"><display-name>${esc(name)}</display-name></channel>`);
  let total=0;
  for(const [num,id] of CH){
    const res=await fetch(`https://nowplayer.now.com/tvguide/channeldetail/${num}/1`,{headers:{"User-Agent":"Mozilla/5.0"}});
    if(!res.ok) continue;
    const html=await res.text();
    // day tabs: weekday + day-of-month, in order
    const tabs=[...html.matchAll(/showDay\((\d)\)[^>]*>.*?<[^>]*>\s*(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s*<[^>]*>\s*<[^>]*>\s*(\d{1,2})\s*</gs)];
    // HK today
    const hk=new Date(Date.now()+8*3600e3);
    const progs=[];
    for(let day=1;day<=7;day++){
      const sec=html.split(`id="day${day}"`)[1];
      if(!sec) continue;
      const body=sec.split(`id="day${day+1}"`)[0];
      const dom=tabs[day-1]?+tabs[day-1][2]:hk.getUTCDate()+day-1;
      const base=new Date(Date.UTC(hk.getUTCFullYear(),hk.getUTCMonth(),hk.getUTCDate()+day-1));
      if(base.getUTCDate()!==dom && day===1){ /* trust tab */ }
      const txt=body.replace(/<script.*?<\/script>/gs," ").replace(/<[^>]+>/g,"\n")
        .split("\n").map(s=>s.trim()).filter(Boolean);
      for(let i=0;i<txt.length;i++){
        const m=txt[i].match(/^(\d{1,2}):(\d{2})(AM|PM)$/);
        if(!m) continue;
        let title=txt[i+1]==="&nbsp;"?txt[i+2]:txt[i+1];
        if(!title||/^\d{1,2}:\d{2}[AP]M$/.test(title)) continue;
        let h=+m[1]%12; if(m[3]==="PM")h+=12;
        const start=new Date(base); start.setUTCHours(h,+m[2],0,0);
        progs.push({start,title:clean(title)});
      }
    }
    progs.sort((a,b)=>a.start-b.start);
    for(let i=0;i<progs.length;i++){
      const stop=progs[i+1]?progs[i+1].start:new Date(progs[i].start.getTime()+2*3600e3);
      if(stop<=progs[i].start) continue;
      out.push(`<programme start="${fmt(progs[i].start)}" stop="${fmt(stop)}" channel="${id}"><title>${progs[i].title}</title></programme>`);
      total++;
    }
  }
  out.push("</tv>");
  if(!total) throw new Error("now-hk no programmes");
  return out.join("\n");
}

return await buildNowSportsXml();
}


async function officialXml(url) {
  if (url === "official:dummy-clubs") return dummyClubs();
  if (url === "official:movistar") return officialMovistar();
  if (url === "official:spotv-id") return officialSpotvId();
  if (url === "official:bein-usa") return officialBeinUsa();
  if (url === "official:bein-france") return officialBeinFrance();
  if (url === "official:cbs") return officialCbs();
  if (url === "official:premier-ph") return officialPremierPh();
  if (url === "official:arena-rs") return officialArenaRs();
  if (url === "official:arena-hr") return officialArenaHr();
  if (url === "official:arena-si") return officialArenaSi();
  if (url === "official:arena-ba") return officialArenaBa();
  if (url === "official:golazo") return officialGolazo();
  if (url === "official:ssport") return officialSSport();
  if (url === "official:astro") return officialAstro();
  if (url === "official:bein-mena") return officialBeinMena();
  if (url === "official:now-hk") return officialNowHk();
  throw new Error("unknown official source " + url);
}

async function fetchSource([name, url]) {
  const channels = new Map();
  const programmes = new Map();
  const programmeMeta = new Map(); // id -> latest programme stop (epoch ms)
  let lastError = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      let text;
      if (url.startsWith("official:")) {
        text = await officialXml(url);
      } else {
        const res = await fetch(url, {
          headers: { "User-Agent": "Mozilla/5.0" },
          signal: AbortSignal.timeout(180000),
        });
        if (!res.ok) throw new Error("HTTP " + res.status);
        let buf = Buffer.from(await res.arrayBuffer());
        if (buf[0] === 0x1f && buf[1] === 0x8b) buf = gunzipSync(buf);
        else if (buf[0] === 0xfd && buf[1] === 0x37 && buf[2] === 0x7a) {
          // xz (Rytec); xz-utils is preinstalled on GitHub ubuntu runners
          buf = execFileSync("xz", ["-dc"], { input: buf, maxBuffer: 512 * 1024 * 1024 });
        }
        text = buf.toString("utf8");
      }
      for (const m of text.matchAll(/<channel id="([^"]+)"[\s\S]*?<\/channel>/g)) {
        for (const id of targetsFor(m[1])) {
          if (!channels.has(id)) channels.set(id, m[0].replace(`id="${m[1]}"`, `id="${id}"`));
        }
      }
      const cutoff = new Date(Date.now() - 86400000).toISOString().slice(0, 10).replace(/-/g, "");
      for (const m of text.matchAll(/<programme [^>]*channel="([^"]+)"[\s\S]*?<\/programme>/g)) {
        const start = (m[0].match(/start="(\d{8})/) || [])[1];
        if (start && start < cutoff) continue;
        const stop = stopMs(m[0]);
        for (const id of targetsFor(m[1])) {
          if (!programmes.has(id)) programmes.set(id, []);
          programmes.get(id).push(m[0].replace(`channel="${m[1]}"`, `channel="${id}"`));
          if (stop > (programmeMeta.get(id) || 0)) programmeMeta.set(id, stop);
        }
      }
      return { name, channels, programmes, programmeMeta };
    } catch (e) {
      lastError = String((e && e.message) || e);
    }
  }
  return { name, channels, programmes, programmeMeta, error: lastError };
}

const started = Date.now();
const results = [];
const BATCH = 6;
for (let i = 0; i < SOURCES.length; i += BATCH) {
  results.push(...await Promise.all(SOURCES.slice(i, i + BATCH).map(fetchSource)));
}

// Merge in source order: earlier (modified) sources win per ID, unless the
// claimed programmes all end before today (UTC) and a later source is fresh.
const channels = new Map();
const programmes = new Map();
const claimed = new Set();
const claimedStop = new Map(); // id -> latest programme stop (epoch ms)
const todayStart = Date.UTC(new Date().getUTCFullYear(), new Date().getUTCMonth(), new Date().getUTCDate());
for (const r of results) {
  let used = 0;
  for (const [id, block] of r.channels) if (!channels.has(id)) channels.set(id, block);
  for (const [id, blocks] of r.programmes) {
    const stop = r.programmeMeta.get(id) || 0;
    if (!claimed.has(id)) {
      claimed.add(id);
      claimedStop.set(id, stop);
      programmes.set(id, blocks);
      used++;
    } else if ((claimedStop.get(id) || 0) < todayStart && stop >= todayStart) {
      console.log(`Freshness override: ${id} replaced by ${r.name} (claimed ended ${new Date(claimedStop.get(id) || 0).toISOString()}, new ends ${new Date(stop).toISOString()})`);
      claimedStop.set(id, stop);
      programmes.set(id, blocks);
      if (r.channels.has(id)) channels.set(id, r.channels.get(id));
      used++;
    }
  }
  console.log(`${r.name}: ${used} ids${r.error ? " ERROR " + r.error : ""}`);
}
const staleClaimed = [...claimed].filter(id => (claimedStop.get(id) || 0) < todayStart);
console.log(`Stale claimed (all programmes end before today UTC): ${staleClaimed.length}` +
  (staleClaimed.length ? " " + staleClaimed.map(id => `${id} (ends ${new Date(claimedStop.get(id) || 0).toISOString()})`).join(", ") : ""));

let out = '<?xml version="1.0" encoding="UTF-8"?>\n<tv generator-info-name="Scorio EPG">\n';
const escXml = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
for (const id of IDS) {
  const label = escXml(NAMES[id] || id);
  if (channels.has(id)) {
    let block = channels.get(id);
    if (/<display-name[^>]*>[\s\S]*?<\/display-name>/.test(block))
      block = block.replace(/<display-name[^>]*>[\s\S]*?<\/display-name>/, `<display-name>${label}</display-name>`);
    else
      block = block.replace(/(<channel id="[^"]+">)/, `$1<display-name>${label}</display-name>`);
    out += block + "\n";
  } else if (programmes.has(id)) out += `<channel id="${id}"><display-name>${label}</display-name></channel>\n`;
}
let progCount = 0;
for (const blocks of programmes.values()) { out += blocks.map(toUtc).join("\n") + "\n"; progCount += blocks.length; }
out += "</tv>\n";

writeFileSync("guide.xml", out);
writeFileSync("guide.xml.gz", gzipSync(out, { level: 9 }));

const polish = [...IDS].filter(id => id.endsWith(".pl"));
const polishCovered = polish.filter(id => claimed.has(id));
console.log(`\nCovered: ${claimed.size}/${IDS.size} ids with programmes`);
console.log(`Channel entry only (no programmes): ${[...channels.keys()].filter(id => !claimed.has(id)).length}`);
console.log(`Polish: ${polishCovered.length}/${polish.length} covered`);
console.log(`Polish uncovered: ${polish.filter(id => !claimed.has(id)).join(", ") || "none"}`);
console.log(`Programmes: ${progCount}`);
console.log(`guide.xml: ${(Buffer.byteLength(out)/1048576).toFixed(1)} MB, guide.xml.gz: ${(gzipSync(out).length/1048576).toFixed(1)} MB`);
console.log(`Time: ${((Date.now()-started)/1000).toFixed(0)}s`);
const failed = results.filter(r => r.error);
console.log(`Failed sources: ${failed.length ? failed.map(r => r.name + " (" + r.error + ")").join(", ") : "none"}`);
