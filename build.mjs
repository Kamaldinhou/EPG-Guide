// Scorio TV combined EPG builder (GitHub Actions, Node 20, no dependencies)
// One XMLTV guide filtered to Kamal's Scorio TV playlist IDs only.
// Modified guides are fetched as-is from their live links (never rebuilt).
// German/Austrian (+ supplements, incl. Polish) from free-epg.de;
// other countries from EPGShare01. Polish source IDs are aliased back
// to the playlist IDs (see ALIASES).
import { writeFileSync } from "node:fs";
import { gzipSync, gunzipSync } from "node:zlib";

const IDS = new Set(["#Vamos.es", "15dfb8d87e3ee7ebe4d4476d1d19eaae.teams", "430106", "445700", "465006", "480054", "480057", "4k_DIGITAL_Mono_AR.bein", "4seven.uk", "8e0bb4b7ca7c5ea1af52427462297f38", "9e545e4543ef52bda9d68842fb583f19", "ACC.Digital.Network.us2.teams", "ACC.Network.us2.teams", "AflamTV.ma", "AlAoula.ma", "AlMaghribia.ma", "Alkass_10_AR.bein", "Alkass_1_AR.bein", "Alkass_2_AR.bein", "Alkass_3_AR.bein", "Alkass_4_AR.bein", "Alkass_5_AR.bein", "Alkass_6_AR.bein", "Alkass_7_AR.bein", "Alkass_8_AR.bein", "Alkass_9_AR.bein", "Altitude.Sports.us2.teams", "Antena.3.es", "Arena.tenis.rs", "Arryadia.fr", "Arryadia.ma", "Assadissa.ma", "Astro.Arena.2.my", "Astro.Arena.my", "Astro.Bola.my", "Astro.Cricket.my", "Astro.Football.my", "Astro.Grandstand.my", "Astro.Premier.League.2.my", "Astro.Premier.League.3.my", "Astro.Premier.League.my", "Astro.Sports.Plus.my", "Astro.Sports.UHD.my", "Athaqafia.ma", "BBC.ALBA.HD.uk", "BBC.One.Lon.HD.uk", "BBC.One.NI.HD.uk", "BBC.Three.HD.uk", "BBC.Two.HD.uk", "BBC.Two.NI.HD.uk", "BBCScotlandHD.uk", "BTV1.HD.pt", "Band.Sports.br", "Bein.1.id", "Bein.2.id", "Bein.3.id", "Beinsports.2.tr", "Beinsports.3.tr", "Beinsports.4.tr", "Beinsports.5.tr", "Beinsports.tr", "Belarus1.by", "Belarus5.by", "BetisTV.es", "CA1400003R3", "CANAL+.EXTRA.1.HD.pl", "CANAL+.EXTRA.8.HD.pl", "CANAL+.UHD.fr", "CANAL+.fr", "CANAL+FOOT.fr", "CANAL+LIVE.1.fr", "CANAL+LIVE.10.fr", "CANAL+LIVE.11.fr", "CANAL+LIVE.12.fr", "CANAL+LIVE.13.fr", "CANAL+LIVE.14.fr", "CANAL+LIVE.15.fr", "CANAL+LIVE.16.fr", "CANAL+LIVE.17.fr", "CANAL+LIVE.18.fr", "CANAL+LIVE.19.fr", "CANAL+LIVE.2.fr", "CANAL+LIVE.3.fr", "CANAL+LIVE.4.fr", "CANAL+LIVE.5.fr", "CANAL+LIVE.6.fr", "CANAL+LIVE.7.fr", "CANAL+LIVE.8.fr", "CANAL+LIVE.9.fr", "CANAL+SPORT.fr", "CANAL+SPORT360.fr", "CBS.Sports.Golazo.Network.us2.teams", "CBS.Sports.Network.HD.us2.teams", "CCTVBilliards.cn@HD", "CCTVGolfTennis.cn@HD", "CCTVStormFootball.cn@HD", "CHSN.Chicago.Sports.Network.us2.teams", "Canal.11.HD.pt", "Canal.9.dk", "Channel.4.HD.uk", "Channel.5.HD.uk", "Cuatro.es", "DAZN.1.de", "DAZN.1.fr", "DAZN.1.pt", "DAZN.2.de", "DAZN.2.pt", "DAZN.3.pt", "DAZN.4.pt", "DAZN.5.pt", "DAZN1.es", "DAZN2.es", "DAZN3.es", "DAZN4.es", "DAZNF1.es", "DAZNLaLiga.2.es", "DAZNLaLiga.es", "DAZNProLeague1FR.be", "DAZNProLeague1NL.be", "DAZNProLeague2FR.be", "DAZNProLeague2NL.be", "DDSports.in@HD", "DF1.de", "DFB.Play.de", "DR1.dk", "DR2.dk", "Das.Erste.de", "Diema.Sport.2.HD.bg", "Diema.Sport.3.HD.bg", "Digi.4K.ro", "Digi.Sport.1.HD.ro", "Digi.Sport.2.ro", "Digi.Sport.3.HD.ro", "Digi.Sport.4.HD.ro", "E4.HD.uk", "ESPN.2.nl", "ESPN.3.nl", "ESPN.4.nl", "ESPN.Deportes.HD.us2.teams", "ESPN.HD.us2.teams", "ESPN.nl", "ESPN2.HD.us2.teams", "ESPNEWS.HD.us2.teams", "ESPNU.HD.us2.teams", "EUROSPORT.1.HD.tr", "EUROSPORT.2.TR.HD.tr", "Eleven.Sports.1.4K.pl", "Eurosport.1.F.ch", "Eurosport.1.HD.pt", "Eurosport.1.HD.sk", "Eurosport.1.de", "Eurosport.1.es", "Eurosport.1.fr", "Eurosport.1.nl", "Eurosport.2.F.ch", "Eurosport.2.HD.pt", "Eurosport.2.HD.sk", "Eurosport.2.Italia.it", "Eurosport.2.de", "Eurosport.2.es", "Eurosport.2.fr", "Eurosport.2.nl", "Eurosport.4K.ro", "Eurosport.Italia.it", "FCBAYERNTVLIVE.de", "FS1.Fox.Sports.1.HD.us2.teams", "FS2.Fox.Sports.2.HD.us2.teams", "Fox.Deportes.HD.us2.teams", "Fox.Soccer.Plus.HD.us2.teams", "Fox.Sports.4K.us2", "Fox.Sports.Racing.HD.ca2", "FoxCricket.au", "FoxFooty.au", "FoxLeague.au", "FoxSports503.au", "FoxSports505.au", "FoxSports506.au", "FoxSportsMore.au", "FoxSportsNews.au", "France.2..fr", "France.3.fr", "France.4..fr", "France.5..fr", "Futbol.tj@SD", "GOLF+.ch", "Go3.Sport.1.lt", "Go3.Sport.2.lt", "Go3.Sport.3.lt", "Go3.Sport.Open.lt", "Golf.Channel.HD.us2.teams", "HTVSports.vn@SD", "Hub.Premier.1.sg", "Hub.Premier.10.sg", "Hub.Premier.11.sg", "Hub.Premier.2.sg", "Hub.Premier.3.sg", "Hub.Premier.4.sg", "Hub.Premier.5.sg", "Hub.Premier.6.sg", "Hub.Premier.7.sg", "Hub.Premier.8.sg", "Hub.Premier.9.sg", "Hub.Sports.1.HD.sg", "Hub.Sports.2.HD.sg", "Hub.Sports.3.HD.sg", "Hub.Sports.4.HD.sg", "Hub.Sports.5.HD.sg", "Hub.Sports.6.HD.sg", "Hub.Sports.7.HD.sg", "Hub.Sports.8.HD.sg", "ITV.Quiz.uk", "ITV1.HD.uk", "ITV2.HD.uk", "ITV3.HD.uk", "ITV4.HD.uk", "LA.UNE.be", "LFCTV.HD.uk", "La.1.es", "La.2.es", "La.chaine.l’Équipe.fr", "La.trois.be", "LaLiga.TV.Hypermotion.2.es", "LaLiga.TV.Hypermotion.es", "Laola1TV.at", "M+.LALIGA.TV.2.es", "M+.LALIGA.TV.3.es", "M+.LALIGA.TV.4.es", "M+.LALIGA.TV.es", "M+.Vamos.2.es", "M+.Vamos.3.es", "M6.fr", "MS.Sport.de", "MSG.SportsZone.us2.teams", "MSGOLF1.de", "MSGOLF2.de", "MUTV.HD.uk", "Marquee.Sports.Network.HD.us2.teams", "Medi1TVAfrique.ma", "Medi1TVArabic.ma", "Medi1TVMaghreb.ma", "Monumental.Sports.Network.HD.us2.teams", "More4.HD.uk", "Movistar.Deportes.2.es", "Movistar.Deportes.3.es", "Movistar.Deportes.4.es", "Movistar.Deportes.5.es", "Movistar.Deportes.6.es", "Movistar.Deportes.7.es", "Movistar.Deportes.8.es", "Movistar.Golf.2.es", "Movistar.Golf.es", "Movistar.Liga.de.Campeones.10.es", "Movistar.Liga.de.Campeones.11.es", "Movistar.Liga.de.Campeones.12.es", "Movistar.Liga.de.Campeones.13.es", "Movistar.Liga.de.Campeones.14.es", "Movistar.Liga.de.Campeones.15.es", "Movistar.Liga.de.Campeones.16.es", "Movistar.Liga.de.Campeones.17.es", "Movistar.Liga.de.Campeones.18.es", "Movistar.Liga.de.Campeones.19.es", "Movistar.Liga.de.Campeones.2.es", "Movistar.Liga.de.Campeones.3.es", "Movistar.Liga.de.Campeones.4.es", "Movistar.Liga.de.Campeones.5.es", "Movistar.Liga.de.Campeones.6.es", "Movistar.Liga.de.Campeones.7.es", "Movistar.Liga.de.Campeones.8.es", "Movistar.Liga.de.Campeones.9.es", "Movistar.Liga.de.Campeones.es", "Movistar.Plus+.es", "NBA.TV.HD.us2.teams", "NBA.TV.Philippines.ph", "NBC.East.Stream.us2.teams", "NBC.Sports.Bay.Area.HD.us2.teams", "NBC.Sports.Boston.HD.us2.teams", "NBC.Sports.California.SAT.us2.teams", "NBC.Sports.Now.us2.teams", "NCAA.NXT.ph", "NESN+.New.England.Sports.Network.Plus.us2.teams", "NPO.1.Extra.nl", "NPO.1.nl", "NPO.2.Extra.nl", "NPO.2.nl", "NPO.3.nl", "New.England.Sports.Network.HD.us2.teams", "Now.Sports.1.hk", "Now.Sports.2.hk", "Now.Sports.3.hk", "Now.Sports.4.hk", "Now.Sports.4K.1.hk", "Now.Sports.5.hk", "Now.Sports.6.hk", "Now.Sports.7.hk", "Now.Sports.Premier.League.3.hk", "Now.Sports.Premier.League.5.hk", "Now.Sports.Premier.League.6.hk", "Now.Sports.Premier.League.7.hk", "Now.Sports.Prime.hk", "NowSportsPremierLeague1.hk", "NowSportsPremierLeague2.hk", "NowSportsPremierLeague4.hk", "NowSportsPremierLeagueTV.hk", "OLPLAY.fr", "ORF.1.de", "ORF.SPORT.+.de", "One.Soccer.ca2", "One.Sports+.ph", "One.Sports.HD.ph", "PLUG.RTL.be", "Premier.Sports.1.HD.ie", "Premier.Sports.1.HD.uk", "Premier.Sports.2.HD.ie", "Premier.Sports.2.HD.uk", "Premiere.Clubes.br", "PrimaSport1.ro", "PrimaSport2.ro", "PrimaSport3.ro", "PrimaSport4.ro", "PrimaSport5.ro", "ProSieben.de", "QazSport.kz@SD", "RDS2.ca2", "RPTV.HD.ph", "RSI.LA.2.ch", "RSI.La.1.ch", "RTE.One.HD.ie", "RTE.Two.HD.ie", "RTL.9.fr", "RTL.Club.be", "RTL.TVI.be", "RTL.de", "RTLUHD.de", "RTP.1.HD.pt", "RTS.1.ch", "RTS.2.ch", "Real.Madrid.TV.es", "RedBullTV.de", "RussianExtremeUltra.ru@SD", "Réseau.des.Sports.(RDS).HD.ca2", "S4C.HD.uk", "SAT.1.de", "SBSMelbourne.au", "SBSSydney.au", "SBSVicelandSydney.au", "SEC.Network.HD.us2.teams", "SNY.SportsNet.New.York.HD.us2.teams", "SPORT.LIVE.dk", "SPORT.TV+.HD.pt", "SPORT.TV1.HD.pt", "SPORT.TV2.HD.pt", "SPORT.TV3.HD.pt", "SPORT.TV4.HD.pt", "SPORT.TV5.HD.pt", "SPORT1.de", "SPOTV.sg", "SPOTV2.sg", "SRF.1.ch", "SRF.info.ch", "SRF.zwei.ch", "STV.HD.uk", "Servus.TV.at", "ServusTVMotorsport.de", "Sky.Sport.1.de", "Sky.Sport.1.nz", "Sky.Sport.10.de", "Sky.Sport.2.de", "Sky.Sport.2.nz", "Sky.Sport.3.de", "Sky.Sport.3.nz", "Sky.Sport.4.de", "Sky.Sport.4.nz", "Sky.Sport.5.de", "Sky.Sport.5.nz", "Sky.Sport.6.de", "Sky.Sport.6.nz", "Sky.Sport.7.de", "Sky.Sport.7.nz", "Sky.Sport.8.de", "Sky.Sport.8.nz", "Sky.Sport.9.de", "Sky.Sport.9.nz", "Sky.Sport.Austria.2.HD.de", "Sky.Sport.Austria.3.HD.de", "Sky.Sport.Austria.4.HD.de", "Sky.Sport.Austria.5.HD.de", "Sky.Sport.Austria.6.HD.de", "Sky.Sport.Austria.7.HD.de", "Sky.Sport.Austria.HD.de", "Sky.Sport.Bundesliga.1.de", "Sky.Sport.Bundesliga.10.de", "Sky.Sport.Bundesliga.2.de", "Sky.Sport.Bundesliga.3.de", "Sky.Sport.Bundesliga.4.de", "Sky.Sport.Bundesliga.5.de", "Sky.Sport.Bundesliga.6.de", "Sky.Sport.Bundesliga.7.de", "Sky.Sport.Bundesliga.8.de", "Sky.Sport.Bundesliga.9.de", "Sky.Sport.Bundesliga.UHD.de", "Sky.Sport.Bundesliga.de", "Sky.Sport.F1.de", "Sky.Sport.Golf.de", "Sky.Sport.News.de", "Sky.Sport.Premier.League.de", "Sky.Sport.Select.nz", "Sky.Sport.Tennis.de", "Sky.Sport.Tennis.it", "Sky.Sports.NFL.uk", "Sky.Sports.Tennis.HD.ie", "Sky.Sports.Ultra.HD.1.uk", "Sky.Sports.Ultra.HD.2.uk", "SkySp+HD.uk", "SkySp.ActionHD.uk", "SkySp.F1.HD.uk", "SkySp.Fball.HD.uk", "SkySp.Golf.HD.uk", "SkySp.Mix.HD.uk", "SkySp.News.HD.uk", "SkySp.PL.HD.uk", "SkySp.Racing.HD.uk", "SkySpCricket.HD.uk", "SkySpMainEvHD.uk", "SkySportMix.de", "SkySportTopEvent.de", "SonySportsTen1.in@HD", "SonySportsTen2.in@HD", "SonySportsTen3Hindi.in@SD", "SporTV.2.br", "SporTV.3.br", "SporTV.br", "Sport.1.lt", "Sport.TV.6.HD.pt", "Sport.TV.7.HD.pt", "SportDigital1+.de", "SportPlusQazaqstan.kz@SD", "Sporting.TV.HD.pt", "SportsGrid.us2.teams", "Sportsman.Channel.us2.teams", "Sportsnet.(Pacific).ca2.teams", "Sportsnet.360.HD.ca2.teams", "Sportsnet.East.HD.ca2.teams", "Sportsnet.One.ca2.teams", "Sportsnet.Ontario.HD.ca2.teams", "Sportsnet.West.HD.ca2.teams", "Sportsnet.World.ca2.teams", "SuperTennis.HD.it", "TENNIS.za", "TF1.fr", "TFX.fr", "TIPIK.be", "TMC.fr", "TNT.HD.(Pacific).us2", "TNT.HD.us2", "TNT.Sports.1.HD.uk", "TNT.Sports.2.HD.uk", "TNT.Sports.3.HD.uk", "TNT.Sports.4.HD.uk", "TNT.Sports.5.HD.uk", "TNT.Sports.Ultimate.HD.uk", "TSN.1.ca2.teams", "TSN.2.HD.ca2.teams", "TSN.3.HD.ca2.teams", "TSN.4.HD.ca2.teams", "TSN.5.ca2.teams", "TUDN.us2.teams", "TV.2.Sport.X.dk", "TV.2.Sport.dk", "TV2Sport1.no", "TV2Sport2.no", "TV2SportPremium.no", "TV2SportPremium2.no", "TV3+.dk", "TV3.MAX.dk", "TV3.SPORT.dk", "TV3.dk", "TVA.Sports.2.HD.ca2", "TVA.Sports.HD.ca2", "TVI.HD.pt", "TVR.1.ro", "TamazightTV.ma", "Telecinco.es", "Teledeporte.es", "Telemundo.Satellite.Feed.Pacific.us2.teams", "Tennis.Channel.HD.us2.teams", "TyC.Sports.Internacional.USA.us2.teams", "U.and.alibi.HD.uk", "UHD1.de", "UNIVERSO.HD.us2.teams", "UTV.uk", "UniMas.us2.teams", "Unite8Sports1.in@HD", "Unite8Sports2.in@HD", "Univision.Network.HD.us2.teams", "VOOsport.World.1.be", "VOOsport.World.2.be", "VOOsport.World.3.be", "VRT.1.nl", "VRT.CANVAS.nl", "Viaplay.TV+.nl", "Viaplay.TV.nl", "Viasport+.no", "Viasport1.no", "Viasport2.no", "Viasport3.no", "Virgin.Media.One.HD.uk", "Virgin.Media.Three.uk", "Virgin.Media.Two.HD.uk", "VsportPremierLeague.no", "VsportPremierLeague1.no", "VsportPremierLeague2.no", "VsportPremierLeague3.no", "VsportPremierLeague4.no", "W-Sport.pt", "W9.fr", "Yes.Network.us2.teams", "ZDF.de", "Ziggo.Sport.1.nl", "Ziggo.Sport.2.nl", "Ziggo.Sport.3.nl", "Ziggo.Sport.4.nl", "Ziggo.Sport.5.nl", "Ziggo.Sport.6.nl", "[ATGLIVE].ATG.Live.se", "[KANAL9H].Kanal.9.HD.se", "[SPORTK].TV4.Sportkanalen.se", "[TV4FOSV].TV4.Fotboll.se", "[TV4FOSV].TV4.Hickey.se", "[TV4TESV].TV4.Tennis.se", "[VIAFOHD].V.Sport.Fotboll.HD.se", "[VIASPHD].V.Sport.1.HD.se", "[VIASPHD].V.Sport.Golf.HD.se", "[VIASPOH].V.Sport.Premium.HD.se", "[VSPOVIS].V.Sport.Vinter.se", "[VSSPXHD].V.Sport.Extra.HD.se", "[VSSPXHD].V.Sport.Premium.HD.se", "a0b7c0bc09955942866e7072266483c8.teams", "b4273871759a5631bd536d2214f175e5.teams", "beIN.SPORTS.(HD).sg", "beIN.SPORTS.1.my", "beIN.SPORTS.2.(HD).sg", "beIN.SPORTS.3.(HD).sg", "beIN.SPORTS.4.(HD).sg", "beIN.SPORTS.5.(HD).sg", "beIN.Sports.USA.HD.us2", "beINSports1.au.teams", "beINSports2.au.teams", "beINSports3.au.teams", "beIN_SPORTS1_DIGITAL_Mono_AR.bein", "beIN_SPORTS1_ENGLISH_Digital_Mono_AR.bein", "beIN_SPORTS1_FRENCH_Digital_Mono_AR.bein", "beIN_SPORTS2_DIGITAL_Mono_AR.bein", "beIN_SPORTS2_ENGLISH_Digital_Mono_AR.bein", "beIN_SPORTS2_FRENCH_Digital_Mono_AR.bein", "beIN_SPORTS3_DIGITAL_Mono_AR.bein", "beIN_SPORTS4_DIGITAL_Mono_AR.bein", "beIN_SPORTS5_DIGITAL_Mono_AR.bein", "beIN_SPORTS6_DIGITAL_Mono-d-1_AR.bein", "beIN_SPORTS7_DIGITAL_Mono_AR.bein", "beIN_SPORTS_XTRA1_Digital_Mono_AR.bein", "beIN_SPORTS_XTRA2_Digital_Mono_AR.bein", "bein_SPORTS_FTA_DIGITAL_Mono_AR.bein", "beinsports1.fr", "beinsports2.fr", "beinsports3.fr", "beinsportsmax10.fr", "beinsportsmax4.fr", "beinsportsmax5.fr", "beinsportsmax6.fr", "beinsportsmax7.fr", "beinsportsmax8.fr", "beinsportsmax9.fr", "blue.Sport.D.1.ch", "blue.Sport.D.2.ch", "blue.Zoom.D.ch", "blue.Zoom.F.ch", "canalplus360.pl", "canalplusextra1.pl", "canalplusextra2.pl", "canalplusextra3.pl", "canalplusextra4.pl", "canalplusextra5.pl", "canalplusextra6.pl", "canalplusextra7.pl", "canalpluslive1.pl", "canalpluslive2.pl", "canalpluslive3.pl", "canalpluslive4.pl", "canalpluslive5.pl", "canalpluslive6.pl", "canalplusnow.pl", "canalplussport.pl", "canalplussport2.pl", "canalplussport3.pl", "canalplussport4.pl", "canalplussport5.pl", "canalplussport6.pl", "canalplussport7.pl", "e6f5a623c45d5757a50e602eb0591f62", "eSportsONE.de", "elevensports1.pl", "elevensports2.pl", "elevensports3.pl", "elevensports4.pl", "infosport+.ch", "laSexta.es", "logos-_beINSPORTS8_AR.bein", "logos-_beINSPORTS9_AR.bein", "morethansports.de", "no-epg-dodge-04", "polsatsport1.pl", "polsatsport2.pl", "polsatsport3.pl", "polsatsportextra1.pl", "polsatsportextra2.pl", "polsatsportextra3.pl", "polsatsportextra4.pl", "polsatsportfight.pl", "polsatsportpremium1.pl", "polsatsportpremium2.pl", "rai-4k", "sportdigitaledge.de", "sportdigitalfussball.de", "tvpsport.pl", "watford"]);

const SOURCES = [["teams-usa", "https://teams-usa.kamaldinhou.workers.dev/"], ["teams-ca-au", "https://teams-ca-au.kamaldinhou.workers.dev/"], ["morocco-epg", "https://morocco-epg.kamaldinhou.workers.dev/"], ["alkass-epg", "https://alkass-epg.kamaldinhou.workers.dev/"], ["epg.pw-480057", "https://epg.pw/api/epg.xml?channel_id=480057"], ["epg.pw-480054", "https://epg.pw/api/epg.xml?channel_id=480054"], ["free-epg-de", "https://www.free-epg.de/api/epg/de.xml.gz"], ["free-epg-at", "https://www.free-epg.de/api/epg/at.xml.gz"], ["free-epg-es", "https://www.free-epg.de/api/epg/es.xml.gz"], ["free-epg-fr", "https://www.free-epg.de/api/epg/fr.xml.gz"], ["free-epg-be", "https://www.free-epg.de/api/epg/be.xml.gz"], ["free-epg-ro", "https://www.free-epg.de/api/epg/ro.xml.gz"], ["free-epg-no", "https://www.free-epg.de/api/epg/no.xml.gz"], ["free-epg-hk", "https://www.free-epg.de/api/epg/hk.xml.gz"], ["free-epg-sg", "https://www.free-epg.de/api/epg/sg.xml.gz"], ["free-epg-dk", "https://www.free-epg.de/api/epg/dk.xml.gz"], ["free-epg-pl", "https://www.free-epg.de/api/epg/pl.xml.gz"], ["DE1", "https://epgshare01.online/epgshare01/epg_ripper_DE1.xml.gz"], ["ES1", "https://epgshare01.online/epgshare01/epg_ripper_ES1.xml.gz"], ["FR1", "https://epgshare01.online/epgshare01/epg_ripper_FR1.xml.gz"], ["UK1", "https://epgshare01.online/epgshare01/epg_ripper_UK1.xml.gz"], ["PL1", "https://epgshare01.online/epgshare01/epg_ripper_PL1.xml.gz"], ["SG1", "https://epgshare01.online/epgshare01/epg_ripper_SG1.xml.gz"], ["PT1", "https://epgshare01.online/epgshare01/epg_ripper_PT1.xml.gz"], ["NL1", "https://epgshare01.online/epgshare01/epg_ripper_NL1.xml.gz"], ["HK1", "https://epgshare01.online/epgshare01/epg_ripper_HK1.xml.gz"], ["CH1", "https://epgshare01.online/epgshare01/epg_ripper_CH1.xml.gz"], ["BE2", "https://epgshare01.online/epgshare01/epg_ripper_BE2.xml.gz"], ["SE1", "https://epgshare01.online/epgshare01/epg_ripper_SE1.xml.gz"], ["MY1", "https://epgshare01.online/epgshare01/epg_ripper_MY1.xml.gz"], ["RO1", "https://epgshare01.online/epgshare01/epg_ripper_RO1.xml.gz"], ["AU1", "https://epgshare01.online/epgshare01/epg_ripper_AU1.xml.gz"], ["DK1", "https://epgshare01.online/epgshare01/epg_ripper_DK1.xml.gz"], ["NZ1", "https://epgshare01.online/epgshare01/epg_ripper_NZ1.xml.gz"], ["TR1", "https://epgshare01.online/epgshare01/epg_ripper_TR1.xml.gz"], ["TR3", "https://epgshare01.online/epgshare01/epg_ripper_TR3.xml.gz"], ["CA2", "https://epgshare01.online/epgshare01/epg_ripper_CA2.xml.gz"], ["BR2", "https://epgshare01.online/epgshare01/epg_ripper_BR2.xml.gz"], ["LT1", "https://epgshare01.online/epgshare01/epg_ripper_LT1.xml.gz"], ["PH2", "https://epgshare01.online/epgshare01/epg_ripper_PH2.xml.gz"], ["IE1", "https://epgshare01.online/epgshare01/epg_ripper_IE1.xml.gz"], ["IT1", "https://epgshare01.online/epgshare01/epg_ripper_IT1.xml.gz"], ["US2", "https://epgshare01.online/epgshare01/epg_ripper_US2.xml.gz"], ["ID1", "https://epgshare01.online/epgshare01/epg_ripper_ID1.xml.gz"], ["BG1", "https://epgshare01.online/epgshare01/epg_ripper_BG1.xml.gz"], ["SK1", "https://epgshare01.online/epgshare01/epg_ripper_SK1.xml.gz"], ["ZA1", "https://epgshare01.online/epgshare01/epg_ripper_ZA1.xml.gz"], ["epg.pw-465006", "https://epg.pw/api/epg.xml?channel_id=465006"], ["IN1", "https://epgshare01.online/epgshare01/epg_ripper_IN1.xml.gz"], ["RS1", "https://epgshare01.online/epgshare01/epg_ripper_RS1.xml.gz"], ["BEIN1", "https://epgshare01.online/epgshare01/epg_ripper_BEIN1.xml.gz"]];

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
  "SonySportsTen1.in@HD": "Sony.Ten.1.HD.in",
  "SonySportsTen2.in@HD": "Sony.Ten.2.HD.in",
  "SonySportsTen3Hindi.in@SD": "Sony.Ten.3.Hindi.in",
  "DDSports.in@HD": "DD.Sports.in",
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
  "Movistar.Liga.de.Campeones.13.es": "M+LigadeCampeones13.es"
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

async function fetchSource([name, url]) {
  const channels = new Map();
  const programmes = new Map();
  let lastError = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": "Mozilla/5.0" },
        signal: AbortSignal.timeout(180000),
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      let buf = Buffer.from(await res.arrayBuffer());
      if (buf[0] === 0x1f && buf[1] === 0x8b) buf = gunzipSync(buf);
      const text = buf.toString("utf8");
      for (const m of text.matchAll(/<channel id="([^"]+)"[\s\S]*?<\/channel>/g)) {
        for (const id of targetsFor(m[1])) {
          if (!channels.has(id)) channels.set(id, m[0].replace(`id="${m[1]}"`, `id="${id}"`));
        }
      }
      for (const m of text.matchAll(/<programme [^>]*channel="([^"]+)"[\s\S]*?<\/programme>/g)) {
        for (const id of targetsFor(m[1])) {
          if (!programmes.has(id)) programmes.set(id, []);
          programmes.get(id).push(m[0].replace(`channel="${m[1]}"`, `channel="${id}"`));
        }
      }
      return { name, channels, programmes };
    } catch (e) {
      lastError = String((e && e.message) || e);
    }
  }
  return { name, channels, programmes, error: lastError };
}

const started = Date.now();
const results = [];
const BATCH = 6;
for (let i = 0; i < SOURCES.length; i += BATCH) {
  results.push(...await Promise.all(SOURCES.slice(i, i + BATCH).map(fetchSource)));
}

// Merge in source order: earlier (modified) sources win per ID.
const channels = new Map();
const programmes = new Map();
const claimed = new Set();
for (const r of results) {
  let used = 0;
  for (const [id, block] of r.channels) if (!channels.has(id)) channels.set(id, block);
  for (const [id, blocks] of r.programmes) {
    if (claimed.has(id)) continue;
    claimed.add(id);
    programmes.set(id, blocks);
    used++;
  }
  console.log(`${r.name}: ${used} ids${r.error ? " ERROR " + r.error : ""}`);
}

let out = '<?xml version="1.0" encoding="UTF-8"?>\n<tv generator-info-name="Scorio EPG">\n';
for (const id of IDS) {
  if (channels.has(id)) out += channels.get(id) + "\n";
  else if (programmes.has(id)) out += `<channel id="${id}"><display-name>${id}</display-name></channel>\n`;
}
let progCount = 0;
for (const blocks of programmes.values()) { out += blocks.join("\n") + "\n"; progCount += blocks.length; }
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
