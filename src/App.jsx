import { useState, useEffect, useRef, useCallback } from "react";

// ── DATA ──────────────────────────────────────────────────────────────────────

const WBUC_RESULTS = [
  { phase: "Pool B",       opponent: "Venezuela",    us: 13, them: 3  },
  { phase: "Pool B",       opponent: "Lebanon",      us: 13, them: 3  },
  { phase: "Pool B",       opponent: "Spain",        us: 8,  them: 9  },
  { phase: "Pool B",       opponent: "Japan",        us: 13, them: 8  },
  { phase: "Pool B",       opponent: "Portugal",     us: 13, them: 9  },
  { phase: "Pool B",       opponent: "Australia",    us: 10, them: 9  },
  { phase: "Power Pool F", opponent: "Germany",      us: 6,  them: 13 },
  { phase: "Power Pool F", opponent: "India",        us: 8,  them: 9  },
  { phase: "Power Pool F", opponent: "Great Britain",us: 13, them: 7  },
  { phase: "Playoffs",     opponent: "Philippines",  us: 13, them: 11 },
  { phase: "Playoffs",     opponent: "Canada",       us: 12, them: 9  },
  { phase: "Playoffs",     opponent: "Australia",    us: 6,  them: 10 },
  { phase: "Bronze Medal", opponent: "Spain",        us: 12, them: 11, final: true },
];

// Point-by-point score progression
const CANADA_GAME = {
  czs: [0,1,1,2,2,3,3,4,4,5,5,6,7,8,8,9,9,10,10,11,11,12],
  ops: [0,0,1,1,2,2,3,3,4,4,5,5,5,5,6,6,7,7,8,8,9,9],
  opName: "Canada",
};

const BRONZE_GAME = {
  czs: [0,1,2,2,3,3,4,4,5,5,6,6,7,7,7,8,8,9,9,10,10,11,11,12],
  ops: [0,0,0,1,1,2,2,3,3,4,4,5,5,6,7,7,8,8,9,9,10,10,11,11],
  opName: "Spain",
};

const TOURNAMENT_NARRATIVE = [
  {
    phase: "Pool Play",
    label: "Sun\u2013Tue",
    score: "5W \u2013 1L",
    heading: "Building momentum.",
    body: "Czech Republic opened pool play with back-to-back demolitions \u2014 13\u20133 against Venezuela, 13\u20133 against Lebanon. Calm, structured, efficient. Then came Spain, the pool\u2019s top seed: an 8\u20139 loss that stung but also clarified the task ahead. The team responded with three straight wins, including a nervy 10\u20139 over Australia that went down to the wire. Portim\u00e3o\u2019s heat didn\u2019t slow anyone down.",
    canada: false, isBronze: false,
    cs: { phase: "Základní skupina", label: "Ne\u2013Út", score: "5 výher \u2013 1 prohra", heading: "Rozjezd ve skupině.", body: "Česko otevřelo základní skupinu dvěma jasnými výhrami, 13:3 nad Venezuelou a 13:3 nad Libanonem. Pak přišlo Španělsko, nejvýš nasazený tým skupiny, a prohra 8:9, která zabolela, ale ukázala, na čem zapracovat. Tým odpověděl třemi výhrami za sebou: 13:8 s Japonskem, 13:9 s Portugalskem a nervózních 10:9 s Austrálií, které se rozhodlo až v závěru." },
  },
  {
    phase: "Power Pool F",
    label: "Wed 19 Nov",
    score: "1W \u2013 2L",
    heading: "Two losses. One lesson.",
    body: "The power pool brought Germany and India \u2014 and two consecutive losses. 6\u201313, then 8\u20139. The India defeat, by a single point, was the kind of result that could unravel a team. It didn\u2019t. Czech Republic answered with a composed 13\u20137 win over Great Britain and moved into the playoff bracket carrying something more valuable than a perfect record: the knowledge they could absorb a punch and keep going.",
    canada: false, isBronze: false,
    cs: { phase: "Power Pool F", label: "St 19. 11.", score: "1 výhra \u2013 2 prohry", heading: "Dvě prohry a odpověď.", body: "V power poolu čekalo Německo a Indie a s nimi dvě prohry za sebou, 6:13 a 8:9. Prohra s Indií o jediný bod mohla tým rozhodit, ale nerozhodila. Česko pak v klidu porazilo Velkou Británii 13:7 a do play-off šlo s vědomím, že umí prohru ustát a hrát dál." },
  },
  {
    phase: "vs Canada",
    label: "Thu 20 Nov",
    score: "12 \u2013 9",
    heading: "Ahead from the first point.",
    body: "Canada came into the quarterfinal 9\u20130 and seeded 8th; Czechia were seeded 18th. Czechia broke on the very first point and never gave up the lead. Canada drew level five times, up to 5\u20135, before Czechia scored three in a row: a hold to 6\u20135, a break to 7\u20135 just before half and another hold to 8\u20135 after it. Czechia scored on all 10 of its offensive points and Canada did not get a single break. The last points took up to eight minutes each, and Czechia closed it out 12\u20139. It was Canada\u2019s only loss of the tournament.",
    canada: true, isBronze: false,
    cs: { phase: "Proti Kanadě", label: "Čt 20. 11.", score: "12 \u2013 9", heading: "Ve vedení od prvního bodu.", body: "Kanada šla do čtvrtfinále s bilancí 9:0 a nasazená jako osmá, Česko bylo nasazené jako osmnácté. Česko dalo hned první bod breakem a vedení už nepustilo. Kanada pětkrát vyrovnala, naposledy na 5:5, a pak Česko dalo tři body za sebou: z útoku na 6:5, breakem na 7:5 těsně před poločasem a po poločase z útoku na 8:5. Česko proměnilo všech 10 útočných bodů a Kanada nedala ani jeden break. Poslední body trvaly i osm minut a zápas skončil 12:9. Pro Kanadu to byla jediná prohra na turnaji.", stats: [["10 / 10", "proměněných útočných bodů"], ["2 \u2013 0", "breaky (CZE \u2013 CAN)"], ["12\u20139", "konečné skóre"]] },
    gameData: CANADA_GAME,
    stats: [["10 / 10", "offensive points scored"], ["2 \u2013 0", "breaks (CZE \u2013 CAN)"], ["12\u20139", "final score"]],
  },
  {
    phase: "Bronze Medal",
    label: "Fri 21 Nov \u00b7 Portim\u00e3o",
    score: "12 \u2013 11",
    heading: "The hardest game.",
    body: "After a 6\u201310 semifinal loss to Australia, Czechia met Spain in the bronze medal match: the second seed, and the team that had beaten them 8\u20139 in pool play. Czechia scored the first two points and led the whole game, but Spain kept coming back and tied it at 7\u20137, 8\u20138, 9\u20139, 10\u201310 and 11\u201311. With the score at 11\u201311, one point decided the medal, and Czechia scored it. 12\u201311. What the scoreboard couldn\u2019t tell you is what it felt like to stand on that sand with a bronze medal.",
    canada: false, isBronze: true,
    cs: { phase: "Zápas o bronz", label: "Pá 21. 11. \u00b7 Portimão", score: "12 \u2013 11", heading: "Nejtěžší zápas.", body: "Po semifinálové prohře 6:10 s Austrálií čekalo Česko v zápase o bronz Španělsko, druhý nasazený tým a soupeř, který ho porazil 8:9 už ve skupině. Česko dalo první dva body a vedlo celý zápas, ale Španělsko se pořád vracelo a vyrovnalo na 7:7, 8:8, 9:9, 10:10 i 11:11. Za stavu 11:11 rozhodoval o medaili jeden bod a ten dalo Česko. 12:11. Jaký to byl pocit stát s bronzovou medailí na tom písku, z výsledkové tabule nevyčteš." },
    gameData: BRONZE_GAME,
  },
];

const PLAYERS = [
  { name:"Tereza Mrazova", initials:"TM", photo:"_MG_3635.jpg", club:"BFD Shout (Bologna)", feelings:"",
    bio:"Club captain and elite-level handler. Named MVP of the 2024 Czech Final Four tournament, Tereza plays for BFD Shout (Bologna) in European competitions. She studies biology and physical education at Charles University’s Faculty of Education, and previously competed in volleyball before dedicating herself to ultimate.",
    photos:["_MG_3635.jpg","_MG_1459.jpg","_MG_1486.jpg","_MG_2592.jpg","_MG_2591.jpg","_MG_2681.jpg","_MG_3268.jpg","_MG_1488.jpg","_MG_1961.jpg","_MG_1903.jpg","_MG_1932.jpg","_MG_2559.jpg","_MG_2585.jpg","_MG_3321.jpg","_MG_3467.jpg","_MG_3469.jpg","_MG_3471.jpg","_MG_3470.jpg","_MG_3490.jpg","_MG_3634.jpg","_MG_3618.jpg","_MG_3480.jpg","_MG_2549.jpg","_MG_3527.jpg","_MG_3678.jpg","_MG_2103.jpg","_MG_2114.jpg","_MG_2115.jpg","_MG_2116.jpg","_MG_2141.jpg","_MG_2144.jpg","_MG_2160.jpg","_MG_2189.jpg","_MG_2190.jpg","_MG_2232.jpg","_MG_2239.jpg","_MG_3565.jpg","_MG_2113.jpg","_MG_2137.jpg","_MG_2154.jpg","_MG_2243.jpg","_MG_3544.jpg","_MG_2150.jpg","_MG_2474.jpg"] },
  { name:"Ondrej Rydlo", initials:"OR", photo:"_MG_3543.jpg", club:"Wall City Berlin", feelings:"",
    bio:"One of the most accomplished Czech ultimate players, with over 12 years dedicated to the sport. Nicknamed \"Čégo\", he emerged as a top European player by 2019 and has played for Wall City Berlin. Off the field, he holds two degrees from Charles University and is pursuing a doctorate in neuroscience while working as a clinical psychologist.",
    photos:["_MG_3543.jpg","_MG_2693.jpg","_MG_1503.jpg","_MG_1509.jpg","_MG_1522.jpg","_MG_1523.jpg","_MG_1524.jpg","_MG_1547.jpg","_MG_1963.jpg","_MG_1984.jpg","_MG_1985.jpg","_MG_2526.jpg","_MG_2531.jpg","_MG_2575.jpg","_MG_2589.jpg","_MG_2620.jpg","_MG_2621.jpg","_MG_3288.jpg","_MG_3291.jpg","_MG_3316.jpg","_MG_3317.jpg","_MG_3431.jpg","_MG_3433.jpg","_MG_3453.jpg","_MG_3483.jpg","_MG_3486.jpg","_MG_3506.jpg","_MG_1887.jpg","_MG_3303.jpg","_MG_3304.jpg","_MG_3450.jpg","_MG_3451.jpg","_MG_1462.jpg","_MG_3612.jpg","_MG_3670.jpg","_MG_2497.jpg","_MG_2177.jpg","_MG_2485.jpg"] },
  { name:"Sarah Nemeckova", initials:"SN", photo:"_MG_1928.jpg", club:"3SB", feelings:"",
    bio:"Czech national team mixed division player. Sarah is a dynamic presence on both sides of the disc, known for her cutting ability and competitive drive in big moments.",
    photos:["_MG_1928.jpg","_MG_1539.jpg","_MG_2516.jpg","_MG_2525.jpg","_MG_1500.jpg","_MG_2665.jpg","_MG_2667.jpg","_MG_2670.jpg","_MG_3334.jpg","_MG_3603.jpg","_MG_3571.jpg","_MG_1937.jpg","_MG_3521.jpg","_MG_3681.jpg","_MG_2124.jpg","_MG_2478.jpg","_MG_2476.jpg","_MG_2484.jpg"] },
  { name:"Jachym Hrusak", initials:"JH", photo:"_MG_3272.jpg", club:"FUJ Prague", feelings:"",
    bio:"Czech national team mixed division player competing at the highest international level. Jachym brings energy and athleticism to every point on the field.",
    photos:["_MG_3272.jpg","_MG_1502.jpg","_MG_1518.jpg","_MG_1561.jpg","_MG_1991.jpg","_MG_1921.jpg","_MG_3292.jpg","_MG_3463.jpg","_MG_3465.jpg","_MG_3539.jpg","_MG_3513.jpg","_MG_3531.jpg","_MG_3662.jpg","_MG_3668.jpg","_MG_2142.jpg","_MG_2172.jpg","_MG_2171.jpg","_MG_2170.jpg","_MG_2460.jpg"] },
  { name:"Maja Volkova", initials:"MV", photo:"_MG_3611.jpg", club:"3SB", feelings:"",
    bio:"Czech national team mixed division player. Maja brings an explosive playing style to the field — a dynamic athlete who can change the pace of a point in an instant.",
    photos:["_MG_3611.jpg","_MG_1495.jpg","_MG_1513.jpg","_MG_1516.jpg","_MG_3494.jpg","_MG_3566.jpg","_MG_2126.jpg","_MG_2443.jpg","_MG_2444.jpg","_MG_2492.jpg"] },
  { name:"David Novak", initials:"DN", photo:"_MG_2651.jpg", club:"FUJ Prague", feelings:"",
    bio:"Player-coach and co-leader of the Czech national ultimate program. David (number 50, Flying Ultimate Junta) served as head coach at the 2023 European Championships and continues to shape Czech ultimate both on and off the field.",
    photos:["_MG_2651.jpg","_MG_2544.jpg","_MG_2543.jpg","_MG_2545.jpg","_MG_2561.jpg","_MG_2598.jpg","_MG_2599.jpg","_MG_2644.jpg","_MG_2645.jpg","_MG_2646.jpg","_MG_2649.jpg","_MG_2650.jpg","_MG_2658.jpg","_MG_1997.jpg","_MG_2533.jpg","_MG_1506.jpg","_MG_2631.jpg","_MG_3294.jpg","_MG_3440.jpg","_MG_3475.jpg","_MG_2122.jpg","_MG_2180.jpg","_MG_2254.jpg","_MG_1938.jpg","_MG_1945.jpg"] },
  { name:"Klara Svecova", initials:"KS", photo:"_MG_3606.jpg", club:"Vychodni Blok", feelings:"",
    bio:"Czech national team mixed division player. Klara’s precision throwing and smart decision-making make her a reliable presence in the offensive system.",
    photos:["_MG_3606.jpg","_MG_1474.jpg","_MG_1550.jpg","_MG_3564.jpg","_MG_3522.jpg","_MG_3482.jpg","_MG_2494.jpg","_MG_3654.jpg"] },
  { name:"Vojtech Rybka", initials:"VR", photo:"_MG_2691.jpg", club:"Prague Devils", feelings:"",
    bio:"Czech national team mixed division player. Vojtech is a versatile athlete who contributes both on offense and defense, bringing composure and experience to the team.",
    photos:["_MG_2691.jpg","_MG_1471.jpg","_MG_1973.jpg","_MG_2001.jpg","_MG_2555.jpg","_MG_3610.jpg","_MG_3577.jpg","_MG_3500.jpg","_MG_3660.jpg","_MG_3546.jpg","_MG_3652.jpg","_MG_2128.jpg","_MG_2139.jpg","_MG_2168.jpg","_MG_2503.jpg","_MG_3497.jpg","_MG_2504.jpg","_MG_2505.jpg","_MG_2506.jpg","_MG_2509.jpg","_MG_2472.jpg","_MG_2469.jpg","_MG_2147.jpg"] },
  { name:"Anicka Dvorakova", initials:"AD", photo:"_MG_3601.jpg", club:"3SB", feelings:"",
    bio:"Czech national team mixed division player. Anicka is a composed and skilled cutter who thrives in high-pressure situations, consistently finding space against tight defensive coverage.",
    photos:["_MG_3601.jpg","_MG_3576.jpg","_MG_3569.jpg","_MG_2611.jpg","_MG_1489.jpg","_MG_1950.jpg","_MG_1904.jpg","_MG_1551.jpg","_MG_3520.jpg","_MG_3659.jpg","_MG_2167.jpg"] },
  { name:"Filip Halamka", initials:"FH", photo:"_MG_3663.jpg", club:"FUJ Prague", feelings:"",
    bio:"One of the key organizers and leaders of the Czech Open ultimate scene. Filip has been instrumental in building the competitive infrastructure for Czech frisbee, co-leading the national open program alongside teammates.",
    photos:["_MG_3663.jpg","_MG_2672.jpg","_MG_2613.jpg","_MG_1476.jpg","_MG_1496.jpg","_MG_1497.jpg","_MG_1940.jpg","_MG_1969.jpg","_MG_1970.jpg","_MG_1971.jpg","_MG_1533.jpg","_MG_1549.jpg","_MG_1901.jpg","_MG_2609.jpg","_MG_2120.jpg","_MG_2441.jpg","_MG_2445.jpg","_MG_2149.jpg"] },
  { name:"Bara Hrusakova", initials:"BH", photo:"_MG_3629.jpg", club:"FUJ Prague", feelings:"",
    bio:"Czech national team mixed division player. Bara’s athleticism and tenacity on the field make her one of the most impactful defenders in the lineup.",
    photos:["_MG_3629.jpg","_MG_1564.jpg","_MG_1975.jpg","_MG_2550.jpg","_MG_2635.jpg","_MG_2675.jpg","_MG_3344.jpg","_MG_3461.jpg","_MG_3609.jpg","_MG_3503.jpg","_MG_2112.jpg","_MG_3572.jpg"] },
  { name:"Patrik Novak", initials:"PN", photo:"_MG_2266.jpg", club:"Chlupatá Žaba", feelings:"",
    bio:"A long-standing member of the Czech ultimate community, Patrik competes at both club and national level. Known for his consistent play and commitment to the mixed division.",
    photos:["_MG_2266.jpg","_MG_2565.jpg","_MG_2580.jpg","_MG_1472.jpg","_MG_1955.jpg","_MG_1992.jpg","_MG_2004.jpg","_MG_2529.jpg","_MG_3537.jpg","_MG_2094.jpg","_MG_3559.jpg","_MG_1890.jpg","_MG_2194.jpg","_MG_2222.jpg","_MG_2264.jpg","_MG_2265.jpg","_MG_2475.jpg","_MG_2513.jpg","_MG_2487.jpg","_MG_2191.jpg","_MG_2192.jpg","_MG_2173.jpg","_MG_2174.jpg"] },
  { name:"Tereza Havelcova", initials:"TH", photo:"_MG_2685.jpg", club:"JinX Midnight (Berlin)", feelings:"",
    bio:"Plays for JinX Midnight, a Berlin-based club competing in the European League. One of the Czech players making their mark internationally, Tereza brings European-level club experience to the national team setup.",
    photos:["_MG_2685.jpg","_MG_2676.jpg","_MG_1958.jpg","_MG_1959.jpg","_MG_1986.jpg","_MG_1989.jpg","_MG_1510.jpg","_MG_1884.jpg","_MG_2623.jpg","_MG_2636.jpg","_MG_2637.jpg","_MG_3312.jpg","_MG_3323.jpg","_MG_3324.jpg","_MG_3326.jpg","_MG_3429.jpg","_MG_3442.jpg","_MG_3445.jpg","_MG_3447.jpg","_MG_3456.jpg","_MG_3477.jpg","_MG_3478.jpg","_MG_3632.jpg","_MG_3573.jpg","_MG_3534.jpg","_MG_3551.jpg","_MG_3553.jpg","_MG_3555.jpg","_MG_3561.jpg","_MG_2542.jpg","_MG_2108.jpg","_MG_2110.jpg","_MG_2219.jpg","_MG_2223.jpg","_MG_2200.jpg","_MG_2197.jpg","_MG_2196.jpg","_MG_2195.jpg"] },
  { name:"Michal Schvob", initials:"MS", photo:"_MG_1469.jpg", club:"Atruc", feelings:"",
    bio:"Czech national team mixed division player. Michal’s presence on the field is defined by his defensive intensity and ability to create turnovers at critical moments.",
    photos:["_MG_1469.jpg","_MG_1907.jpg","_MG_1908.jpg","_MG_1936.jpg","_MG_2552.jpg","_MG_3340.jpg","_MG_3436.jpg","_MG_3528.jpg","_MG_3656.jpg","_MG_3657.jpg","_MG_3607.jpg","_MG_2538.jpg","_MG_3562.jpg"] },
];

// Featured team photo shown full-width at top of gallery
const FEATURED_PHOTO = { file: "_MG_2659.jpg", caption: "Czech team — together · Portimão 2025" };
const TEAM_PHOTO_HERO = { file: "_MG_3674.jpg", caption: "Czech Mixed · Portimão 2025" };

// Gallery photos — hand-picked team shots from photo tagger
const ALL_PHOTOS = [
  { file: "_MG_1456.jpg", caption: "Portimão 2025" },
  { file: "_MG_1457.jpg", caption: "Portimão 2025" },
  { file: "_MG_1453.jpg", caption: "Portimão 2025" },
  { file: "_MG_1552.jpg", caption: "Portimão 2025" },
  { file: "_MG_1553.jpg", caption: "Portimão 2025" },
  { file: "_MG_1554.jpg", caption: "Portimão 2025" },
  { file: "_MG_1934.jpg", caption: "Portimão 2025" },
  { file: "_MG_1915.jpg", caption: "Portimão 2025" },
  { file: "_MG_2663.jpg", caption: "Portimão 2025" },
  { file: "_MG_2659.jpg", caption: "Portimão 2025" },
  { file: "_MG_3518.jpg", caption: "Portimão 2025" },
  { file: "_MG_3517.jpg", caption: "Portimão 2025" },
  { file: "_MG_3515.jpg", caption: "Portimão 2025" },
  { file: "_MG_3510.jpg", caption: "Portimão 2025" },
  { file: "_MG_3489.jpg", caption: "Portimão 2025" },
  { file: "_MG_3532.jpg", caption: "Portimão 2025" },
  { file: "_MG_3588.jpg", caption: "Portimão 2025" },
  { file: "_MG_3589.jpg", caption: "Portimão 2025" },
  { file: "_MG_3593.jpg", caption: "Portimão 2025" },
  { file: "_MG_3594.jpg", caption: "Portimão 2025" },
  { file: "_MG_3584.jpg", caption: "Portimão 2025" },
  { file: "_MG_3583.jpg", caption: "Portimão 2025" },
  { file: "_MG_3595.jpg", caption: "Portimão 2025" },
  { file: "_MG_3597.jpg", caption: "Portimão 2025" },
  { file: "_MG_3598.jpg", caption: "Portimão 2025" },
  { file: "_MG_3619.jpg", caption: "Portimão 2025" },
  { file: "_MG_3623.jpg", caption: "Portimão 2025" },
  { file: "_MG_3625.jpg", caption: "Portimão 2025" },
  { file: "_MG_3640.jpg", caption: "Portimão 2025" },
  { file: "_MG_3643.jpg", caption: "Portimão 2025" },
  { file: "_MG_3680.jpg", caption: "Portimão 2025" },
  { file: "_MG_3674.jpg", caption: "Portimão 2025" },
  { file: "_MG_3690.jpg", caption: "Portimão 2025" },
  { file: "_MG_3696.jpg", caption: "Portimão 2025" },
  { file: "_MG_3700.jpg", caption: "Portimão 2025" },
  { file: "_MG_3703.jpg", caption: "Portimão 2025" },
  { file: "_MG_3704.jpg", caption: "Portimão 2025" },
  { file: "_MG_3706.jpg", caption: "Portimão 2025" },
  { file: "_MG_3707.jpg", caption: "Portimão 2025" },
  { file: "_MG_3708.jpg", caption: "Portimão 2025" },
  { file: "_MG_3709.jpg", caption: "Portimão 2025" },
  { file: "_MG_3714.jpg", caption: "Portimão 2025" },
  { file: "_MG_3717.jpg", caption: "Portimão 2025" },
  { file: "_MG_1454.jpg", caption: "Portimão 2025" },
  { file: "_MG_1452.jpg", caption: "Portimão 2025" },
  { file: "_MG_2671.jpg", caption: "Portimão 2025" },
  { file: "_MG_2203.jpg", caption: "Portimão 2025" },
  { file: "_MG_2205.jpg", caption: "Portimão 2025" },
  { file: "_MG_2207.jpg", caption: "Portimão 2025" },
  { file: "_MG_2210.jpg", caption: "Portimão 2025" },
  { file: "_MG_2216.jpg", caption: "Portimão 2025" },
  { file: "_MG_3586.jpg", caption: "Portimão 2025" },
  { file: "_MG_3576.jpg", caption: "Portimão 2025" },
];

// Full gallery array for lightbox (featured first, then rest)
const GALLERY = [FEATURED_PHOTO, ...ALL_PHOTOS];

// After-party / celebration photos — add filenames here once uploaded
const AFTER_PHOTOS = [
  // e.g. { file: "after-photo-1.jpg", caption: "Portimão · Nov 2025" },
];

// Saddest moments — the semifinal loss and its aftermath
const SADDEST_PHOTOS = [
  { file: "_MG_3323.jpg", caption: "Australia celebrates · a Czech player falls to the sand" },
  { file: "_MG_3324.jpg", caption: "Head down · the weight of it" },
  { file: "_MG_3326.jpg", caption: "Two teammates · one moment · no words needed" },
  { file: "_MG_3334.jpg", caption: "Walking off together" },
  { file: "_MG_3565.jpg", caption: "Wiping tears" },
  { file: "_MG_2474.jpg", caption: "Head down · the disc drifting away" },
  { file: "_MG_3344.jpg", caption: "Alone with it" },
  { file: "_MG_3583.jpg", caption: "Walking off · surrounded by the other team" },
];

// Most joyful moments — the bronze win and its aftermath
const JOYFUL_PHOTOS = [
  { file: "_MG_3539.jpg", caption: "Pure joy · fists clenched" },
  { file: "_MG_2203.jpg", caption: "Group hug · the moment it hit" },
  { file: "_MG_2205.jpg", caption: "Screaming together" },
  { file: "_MG_2210.jpg", caption: "The embrace" },
  { file: "_MG_2216.jpg", caption: "Holding tight · bronze is ours" },
  { file: "_MG_3551.jpg", caption: "Overwhelmed" },
  { file: "_MG_3553.jpg", caption: "Not letting go" },
  { file: "_MG_3559.jpg", caption: "The quiet hug" },
  { file: "_MG_3593.jpg", caption: "Walking the spirit line · tears and smiles" },
  { file: "_MG_3696.jpg", caption: "Medals up · four women, one dream" },
  { file: "_MG_3706.jpg", caption: "Team selfie · bronze around every neck" },
  { file: "_MG_3625.jpg", caption: "Official · World Beach Ultimate Championship · Bronze" },
];

// ── TRANSLATIONS ──────────────────────────────────────────────────────────────

const T = {
  en: {
    canada_quote: "Every offensive point scored, against a team that had won all nine of its games.", final_point: "The final point \u00b7 two camera angles", op_canada: "Canada", op_spain: "Spain",
    nav_wbuc: "WBUC", nav_results: "Results", nav_bracket: "Bracket", nav_gallery: "Gallery", nav_after: "After", nav_team: "Team",
    bronze_btn: "🥉 Bronze",
    hero_event: "World Beach Ultimate Championship",
    hero_games: "games", hero_record: "record", hero_final: "bronze final", hero_scroll: "Scroll",
    s01: "Road to Bronze", s01sub: "Portimão, Portugal · November 2025",
    s02: "Match Results",  s02sub: "9 wins · 4 losses · Bronze medal",
    s03: "Bracket",        s03sub: "Playoff (1–16) · Mixed Division",
    s04: "Gallery",        s04sub: "Portimão 2025 · Czech Mixed 2026",
    s05: "After",          s05sub: "The week we won't forget",
    after_moment: "The Final Point",
    after_moment_sub: "Two cameras · one moment · 12–11",
    after_reels: "Highlights",
    after_more: "From the week",
    emotions_label: "Emotions",
    emotions_sad: "The hardest moments",
    emotions_sad_sub: "After the semifinal · 6–10 against Australia",
    emotions_sad_body: "Some things don't show up in the scoreline. The semifinal loss to Australia wasn't just a game — it was the end of a dream that had carried the team across an ocean. These are the moments right after the final point. Before the bronze. Before the medals. When it just hurt.",
    emotions_joy: "The sweetest moments",
    emotions_joy_sub: "After the bronze · 12–11 against Spain",
    emotions_joy_body: "Twenty minutes later, everything changed. The bronze medal game went to 12–11, and Czech Republic got the last point. What followed wasn't just celebration — it was release. A week of tension, three losses, and one final answer. These are the moments when it all came flooding out.",
    gallery_hint: "click to expand · ← → to navigate",
    team_label: "Team", team_section: "Czech Republic Mixed",
    team_sub: "WBUC Portimão 2025 · Bronze Medal · 14 players",
    team_hint: "Click a player · use ← → to browse",
    player_feelings: "Feelings from the week",
    player_coming: "Coming soon.",
    player_photos: "Photos",
    player_back: "Team",
    bracket_r1: "Round 1", bracket_qf: "Quarterfinals", bracket_sf: "Semifinals",
    bracket_f: "Finals", bracket_gold: "Gold", bracket_silver: "Silver", bracket_bronze: "Bronze",
    bracket_upset: "Upset", bracket_path: "Czech path highlighted",
  },
  cz: {
    canada_quote: "Všechny útočné body proměněné, proti týmu, který vyhrál všech devět předchozích zápasů.", final_point: "Poslední bod \u00b7 dva úhly kamery", op_canada: "Kanada", op_spain: "Španělsko",
    nav_wbuc: "WBUC", nav_results: "Výsledky", nav_bracket: "Pavouk", nav_gallery: "Fotky", nav_after: "Po turnaji", nav_team: "Tým",
    bronze_btn: "🥉 Bronz",
    hero_event: "Mistrovství světa v plážovém ultimate",
    hero_games: "zápasů", hero_record: "bilance", hero_final: "finále o bronz", hero_scroll: "Scroll",
    s01: "Cesta za bronzem", s01sub: "Portimão, Portugalsko · Listopad 2025",
    s02: "Výsledky zápasů",  s02sub: "9 výher · 4 porážky · Bronzová medaile",
    s03: "Pavouk turnaje",   s03sub: "Play-off (1–16) · Mixed divize",
    s04: "Fotky",            s04sub: "Portimão 2025 · Czech Mixed 2026",
    s05: "Po turnaji",     s05sub: "Týden, který nezapomeneme",
    after_moment: "Poslední bod",
    after_moment_sub: "Dvě kamery · jeden moment · 12–11",
    after_reels: "Sestřihy",
    after_more: "Z turnaje",
    emotions_label: "Emoce",
    emotions_sad: "Nejtěžší chvíle",
    emotions_sad_sub: "Po semifinále · 6–10 proti Austrálii",
    emotions_sad_body: "Některé věci se v skóre neobjeví. Prohra v semifinále s Austrálií nebyl jen zápas — byl to konec snu, který tým přenesl přes oceán. Tohle jsou chvíle hned po posledním bodu. Před bronzem. Před medailemi. Kdy to prostě bolelo.",
    emotions_joy: "Nejkrásnější chvíle",
    emotions_joy_sub: "Po bronzu · 12–11 proti Španělsku",
    emotions_joy_body: "O dvacet minut později se všechno změnilo. Zápas o bronz skončil 12–11 a Česko získalo poslední bod. To, co následovalo, nebyla jen oslava — bylo to uvolnění. Týden napětí, tři prohry a jedna finální odpověď. Tohle jsou chvíle, kdy to všechno vyplavalo na povrch.",
    gallery_hint: "klikni pro zvětšení · ← → pro procházení",
    team_label: "Tým", team_section: "Česká republika Mixed",
    team_sub: "WBUC Portimão 2025 · Bronzová medaile · 14 hráčů",
    team_hint: "Klikni na hráče · ← → pro procházení",
    player_feelings: "Pocity z turnaje",
    player_coming: "Přijde brzy.",
    player_photos: "Fotky",
    player_back: "Tým",
    bracket_r1: "1. kolo", bracket_qf: "Čtvrtfinále", bracket_sf: "Semifinále",
    bracket_f: "Finále", bracket_gold: "Zlato", bracket_silver: "Stříbro", bracket_bronze: "Bronz",
    bracket_upset: "Překvapení", bracket_path: "Cesta Česka zvýrazněna",
  },
};

// ── GLOBE ─────────────────────────────────────────────────────────────────────

function Globe() {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId, t = 0;
    const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
    resize();
    window.addEventListener("resize", resize);
    const R = () => Math.min(canvas.width, canvas.height) * 0.38;
    const LAT = 18, LON = 24;
    const meshLines = [];
    for (let i = 0; i <= LAT; i++) {
      const phi = (i / LAT) * Math.PI, pts = [];
      for (let j = 0; j <= LON * 2; j++) pts.push({ phi, theta: (j / (LON * 2)) * Math.PI * 2 });
      meshLines.push(pts);
    }
    for (let j = 0; j <= LON; j++) {
      const theta = (j / LON) * Math.PI * 2, pts = [];
      for (let i = 0; i <= LAT * 2; i++) pts.push({ phi: (i / (LAT * 2)) * Math.PI, theta });
      meshLines.push(pts);
    }
    const STARS = Array.from({ length: 200 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.2 + 0.2, a: Math.random() * 0.7 + 0.1 }));
    const PARTICLES = Array.from({ length: 60 }, () => ({ phi: Math.random() * Math.PI, theta: Math.random() * Math.PI * 2, r: Math.random() * 1.5 + 0.5 }));
    const project = (phi, theta, rot, cx, cy, radius) => {
      const x = Math.sin(phi) * Math.cos(theta + rot), y = Math.cos(phi), z = Math.sin(phi) * Math.sin(theta + rot);
      return { x: cx + x * radius, y: cy - y * radius, z };
    };
    const draw = () => {
      const w = canvas.width, h = canvas.height, cx = w / 2, cy = h / 2, radius = R();
      t += 0.003;
      ctx.clearRect(0, 0, w, h);
      STARS.forEach(s => { ctx.beginPath(); ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2); ctx.fillStyle = `rgba(255,255,255,${s.a})`; ctx.fill(); });
      meshLines.forEach(pts => {
        ctx.beginPath(); let started = false;
        pts.forEach(({ phi, theta }) => {
          const p = project(phi, theta, t, cx, cy, radius);
          if (p.z >= -0.1) { if (!started) { ctx.moveTo(p.x, p.y); started = true; } else ctx.lineTo(p.x, p.y); }
          else if (started) { ctx.strokeStyle = "rgba(180,200,255,0.15)"; ctx.lineWidth = 0.5; ctx.stroke(); ctx.beginPath(); started = false; }
        });
        if (started) { ctx.strokeStyle = "rgba(180,200,255,0.15)"; ctx.lineWidth = 0.5; ctx.stroke(); }
      });
      PARTICLES.forEach(p => {
        const proj = project(p.phi, p.theta, t, cx, cy, radius);
        if (proj.z > 0) { ctx.beginPath(); ctx.arc(proj.x, proj.y, p.r * proj.z, 0, Math.PI * 2); ctx.fillStyle = `rgba(255,255,255,${proj.z * 0.8})`; ctx.fill(); }
      });
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener("resize", resize); };
  }, []);
  return <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />;
}

// ── HOOKS ─────────────────────────────────────────────────────────────────────

function useInView(threshold = 0.1) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold });
    obs.observe(el); return () => obs.disconnect();
  }, []);
  return [ref, visible];
}

function Fade({ children, delay = 0, style = {} }) {
  const [ref, visible] = useInView();
  return (
    <div ref={ref} style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(24px)", transition: `opacity 0.8s ${delay}s ease, transform 0.8s ${delay}s ease`, ...style }}>
      {children}
    </div>
  );
}

function SectionHeader({ num, label, sub }) {
  return (
    <div style={{ marginBottom: "4.5rem" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: sub ? "0.6rem" : 0 }}>
        <span style={{ fontSize: "0.6rem", letterSpacing: "0.3em", textTransform: "uppercase", color: "rgba(100,150,255,0.6)", fontFamily: "monospace" }}>{num}</span>
        <span style={{ width: 28, height: 1, background: "rgba(100,150,255,0.35)", display: "block" }} />
        <span style={{ fontSize: "0.7rem", letterSpacing: "0.22em", textTransform: "uppercase", color: "rgba(10,10,10,0.35)" }}>{label}</span>
      </div>
      {sub && <p style={{ fontSize: "0.72rem", color: "rgba(10,10,10,0.2)", letterSpacing: "0.1em", paddingLeft: "3.5rem" }}>{sub}</p>}
    </div>
  );
}

// ── SCORE CHART ───────────────────────────────────────────────────────────────

function ScoreChart({ data, annotations = [] }) {
  const { czs, ops, opName } = data;
  const n = czs.length;
  const maxScore = Math.max(...czs, ...ops) + 1;
  const W = 580, H = 150;
  const pad = { l: 28, r: 16, t: 20, b: 32 };
  const pw = W - pad.l - pad.r, ph = H - pad.t - pad.b;

  // Animated reveal
  const [ref, visible] = useInView(0.15);
  const [started, setStarted] = useState(false);
  useEffect(() => { if (visible && !started) { setTimeout(() => setStarted(true), 120); } }, [visible]);
  const clipId = useRef("sc-" + Math.random().toString(36).slice(2)).current;

  const px = (i) => pad.l + (i / (n - 1)) * pw;
  const py = (s) => pad.t + ph - (s / maxScore) * ph;
  const toPath = (arr) => arr.map((s, i) => `${i === 0 ? "M" : "L"} ${px(i).toFixed(1)} ${py(s).toFixed(1)}`).join(" ");

  return (
    <svg ref={ref} viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: 150, display: "block", overflow: "visible" }}>
      <defs>
        <clipPath id={clipId}>
          <rect
            x={pad.l - 2} y={0}
            width={started ? pw + pad.r + 4 : 0}
            height={H}
            style={{ transition: started ? "width 2s cubic-bezier(0.16,1,0.3,1)" : "none" }}
          />
        </clipPath>
      </defs>
      {/* Grid — always visible */}
      {[0, 3, 6, 9, 12].filter(s => s <= maxScore).map(s => (
        <line key={s} x1={pad.l} y1={py(s)} x2={W - pad.r} y2={py(s)} stroke="rgba(0,0,0,0.1)" strokeWidth={1} />
      ))}
      {[0, 6, 12].filter(s => s <= maxScore).map(s => (
        <text key={s} x={pad.l - 5} y={py(s) + 3.5} textAnchor="end" fontSize={8} fill="rgba(0,0,0,0.55)" fontFamily="monospace">{s}</text>
      ))}
      {/* Animated paths */}
      <g clipPath={`url(#${clipId})`}>
        <path d={`${toPath(ops)} L ${px(n-1)} ${py(0)} L ${px(0)} ${py(0)} Z`} fill="rgba(220,70,70,0.06)" />
        <path d={`${toPath(czs)} L ${px(n-1)} ${py(0)} L ${px(0)} ${py(0)} Z`} fill="rgba(60,110,230,0.1)" />
        <path d={toPath(ops)} fill="none" stroke="#d9534f" strokeWidth={2} strokeLinejoin="round" />
        <path d={toPath(czs)} fill="none" stroke="#2f6fe4" strokeWidth={2.4} strokeLinejoin="round" />
        {annotations.map(({ i, label, cze }, idx) => {
          const x = px(i), y = cze ? py(czs[i]) : py(ops[i]);
          return (
            <g key={idx}>
              <circle cx={x} cy={y} r={3.5} fill={cze ? "#2f6fe4" : "#d9534f"} />
              <text x={x} y={cze ? y - 9 : y + 14} textAnchor="middle" fontSize={8} fill="rgba(0,0,0,0.75)" fontFamily="monospace">{label}</text>
            </g>
          );
        })}
      </g>
      {/* Legend — always visible */}
      <line x1={pad.l} y1={H - 10} x2={pad.l + 18} y2={H - 10} stroke="#2f6fe4" strokeWidth={2} />
      <text x={pad.l + 22} y={H - 6} fontSize={8} fill="rgba(0,0,0,0.65)" fontFamily="monospace">CZE</text>
      <line x1={pad.l + 60} y1={H - 10} x2={pad.l + 78} y2={H - 10} stroke="#d9534f" strokeWidth={2} />
      <text x={pad.l + 82} y={H - 6} fontSize={8} fill="rgba(0,0,0,0.65)" fontFamily="monospace">{opName}</text>
    </svg>
  );
}

// ── BRACKET ───────────────────────────────────────────────────────────────────

const BRACKET_ROUNDS = (t) => [
  {
    label: t.bracket_r1,
    matches: [
      { top: { name: "Canada",      seed: 8  }, topS: 13, bot: { name: "Estonia",     seed: 27 }, botS: 9,  winner: "top" },
      { top: { name: "Czechia",     seed: 18 }, topS: 13, bot: { name: "Philippines", seed: 14 }, botS: 11, winner: "top", cze: true },
      { top: { name: "Italy",       seed: 11 }, topS: 10, bot: { name: "Australia",   seed: 7  }, botS: 11, winner: "bot" },
      { top: { name: "Belgium",     seed: 13 }, topS: 12, bot: { name: "India",       seed: 20 }, botS: 9,  winner: "top" },
    ],
  },
  {
    label: t.bracket_qf,
    matches: [
      { top: { name: "Canada",    seed: 8  }, topS: 9,  bot: { name: "Czechia",   seed: 18 }, botS: 12, winner: "bot", cze: true, upset: true },
      { top: { name: "Australia", seed: 7  }, topS: 13, bot: { name: "Belgium",   seed: 13 }, botS: 9,  winner: "top" },
    ],
  },
  {
    label: t.bracket_sf,
    matches: [
      { top: { name: "Czechia",   seed: 18 }, topS: 6, bot: { name: "Australia", seed: 7 }, botS: 10, winner: "bot", cze: true },
    ],
  },
  {
    label: t.bracket_f,
    matches: [
      { top: { name: "Australia", seed: 7 }, topS: 7, bot: { name: "Germany",  seed: 4 }, botS: 13, winner: "bot", gold: true },
      { top: { name: "Czechia",   seed: 18 }, topS: 12, bot: { name: "Spain",    seed: 2 }, botS: 11, winner: "top", cze: true, bronze: true },
    ],
  },
];

function BracketSection({ t }) {
  const rounds = BRACKET_ROUNDS(t);

  const MatchCard = ({ m }) => {
    const topWin = m.winner === "top", botWin = m.winner === "bot";
    const bdr = m.cze ? "rgba(100,150,255,0.35)" : m.gold ? "rgba(255,220,51,0.25)" : "rgba(0,0,0,0.08)";
    const bg  = m.cze ? "rgba(100,150,255,0.04)" : m.gold ? "rgba(255,220,51,0.03)" : "rgba(0,0,0,0.01)";
    const wCol = (win) => m.cze && win ? "#6699ff" : m.gold && win ? "#ffdd33" : win ? "rgba(10,10,10,0.75)" : "rgba(10,10,10,0.3)";

    const Row = ({ team, score, win, top }) => (
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.38rem 0.65rem", borderTop: !top ? "1px solid rgba(0,0,0,0.05)" : "none", background: win && m.cze ? "rgba(100,150,255,0.07)" : win && m.gold ? "rgba(255,220,51,0.04)" : "transparent" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", overflow: "hidden" }}>
          <span style={{ fontSize: "0.44rem", fontFamily: "monospace", color: "rgba(10,10,10,0.18)", flexShrink: 0, minWidth: "1rem" }}>{team.seed}</span>
          <span style={{ fontSize: "0.73rem", fontWeight: win ? 400 : 300, color: wCol(win), whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{team.name}</span>
        </div>
        <span style={{ fontFamily: "monospace", fontSize: "0.78rem", fontWeight: win ? 500 : 300, color: wCol(win), flexShrink: 0, marginLeft: "0.4rem" }}>{score}</span>
      </div>
    );

    return (
      <div style={{ border: `1px solid ${bdr}`, borderRadius: "4px", overflow: "hidden", background: bg }}>
        {m.bronze && <div style={{ fontSize: "0.45rem", letterSpacing: "0.18em", textTransform: "uppercase", color: "rgba(255,170,51,0.65)", padding: "0.25rem 0.65rem", borderBottom: "1px solid rgba(0,0,0,0.04)", background: "rgba(255,170,51,0.05)" }}>🥉 {t.bracket_bronze}</div>}
        {m.gold   && <div style={{ fontSize: "0.45rem", letterSpacing: "0.18em", textTransform: "uppercase", color: "rgba(255,220,51,0.65)", padding: "0.25rem 0.65rem", borderBottom: "1px solid rgba(0,0,0,0.04)", background: "rgba(255,220,51,0.04)" }}>🥇 {t.bracket_gold}</div>}
        {m.upset  && <div style={{ fontSize: "0.44rem", letterSpacing: "0.16em", textTransform: "uppercase", color: "rgba(100,150,255,0.6)", padding: "0.22rem 0.65rem", borderBottom: "1px solid rgba(0,0,0,0.04)", background: "rgba(100,150,255,0.05)" }}>★ {t.bracket_upset}</div>}
        <Row team={m.top} score={m.topS} win={topWin} top={true}  />
        <Row team={m.bot} score={m.botS} win={botWin} top={false} />
      </div>
    );
  };

  return (
    <section id="Bracket" style={{ padding: "6rem 3rem 7rem", borderTop: "1px solid rgba(0,0,0,0.07)" }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        <Fade><SectionHeader num="03" label={t.s03} sub={t.s03sub} /></Fade>
        <Fade delay={0.05}>
          <div style={{ overflowX: "auto", paddingBottom: "0.5rem" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: "1rem", minWidth: 540, alignItems: "start" }}>
              {rounds.map((round) => (
                <div key={round.label}>
                  <p style={{ fontSize: "0.52rem", letterSpacing: "0.22em", textTransform: "uppercase", color: "rgba(10,10,10,0.18)", marginBottom: "0.75rem" }}>{round.label}</p>
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                    {round.matches.map((m, mi) => <MatchCard key={mi} m={m} />)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Fade>
        <Fade delay={0.12}>
          <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "2.5rem", marginTop: "2rem", paddingTop: "1.5rem", borderTop: "1px solid rgba(0,0,0,0.04)" }}>
            {[
              { m: "🥇", c: "#ffdd33",              l: t.bracket_gold,   n: "Germany"        },
              { m: "🥈", c: "rgba(200,210,230,0.75)", l: t.bracket_silver, n: "Australia"      },
              { m: "🥉", c: "#ffaa33",               l: t.bracket_bronze, n: "Czech Republic" },
            ].map(({ m, c, l, n }) => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: "0.7rem" }}>
                <span style={{ fontSize: "1.2rem" }}>{m}</span>
                <div>
                  <div style={{ fontSize: "0.48rem", letterSpacing: "0.18em", textTransform: "uppercase", color: "rgba(10,10,10,0.18)" }}>{l}</div>
                  <div style={{ fontSize: "0.85rem", fontWeight: 300, color: c }}>{n}</div>
                </div>
              </div>
            ))}
            <span style={{ marginLeft: "auto", fontSize: "0.48rem", letterSpacing: "0.15em", textTransform: "uppercase", color: "rgba(100,150,255,0.35)" }}>{t.bracket_path}</span>
          </div>
        </Fade>
      </div>
    </section>
  );
}

// ── LIGHTBOX ──────────────────────────────────────────────────────────────────

function Lightbox({ photos, index, onClose, onPrev, onNext }) {
  const photo = photos[index];
  const hasPrev = index > 0, hasNext = index < photos.length - 1;
  const handlePrev = useCallback((e) => { e?.stopPropagation(); if (hasPrev) onPrev(); }, [hasPrev, onPrev]);
  const handleNext = useCallback((e) => { e?.stopPropagation(); if (hasNext) onNext(); }, [hasNext, onNext]);
  useEffect(() => {
    const h = (e) => { if (e.key === "Escape") onClose(); if (e.key === "ArrowLeft") handlePrev(); if (e.key === "ArrowRight") handleNext(); };
    window.addEventListener("keydown", h); return () => window.removeEventListener("keydown", h);
  }, [onClose, handlePrev, handleNext]);

  const Btn = ({ enabled, onClick, side, char }) => (
    <button onClick={onClick} style={{ position: "absolute", top: "50%", [side]: "2rem", transform: "translateY(-50%)", background: enabled ? "rgba(0,0,0,0.08)" : "transparent", border: `1px solid ${enabled ? "rgba(0,0,0,0.1)" : "rgba(0,0,0,0.04)"}`, color: enabled ? "rgba(255,255,255,0.9)" : "rgba(0,0,0,0.08)", borderRadius: "50%", width: 56, height: 56, fontSize: "1.6rem", cursor: enabled ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 10, transition: "all 0.2s", backdropFilter: "blur(8px)" }}
      onMouseEnter={e => { if (enabled) e.currentTarget.style.background = "rgba(0,0,0,0.1)"; }}
      onMouseLeave={e => { if (enabled) e.currentTarget.style.background = enabled ? "rgba(0,0,0,0.08)" : "transparent"; }}
    >{char}</button>
  );
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.97)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "zoom-out" }}>
      <Btn enabled={hasPrev} onClick={handlePrev} side="left" char="&#8249;" />
      <div onClick={e => e.stopPropagation()} style={{ position: "relative", cursor: "default" }}>
        <img src={"/" + photo.file} alt={photo.caption} style={{ maxWidth: "84vw", maxHeight: "80vh", objectFit: "contain", display: "block" }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "1rem", padding: "0 0.1rem" }}>
          <p style={{ fontSize: "0.68rem", letterSpacing: "0.18em", textTransform: "uppercase", color: "rgba(10,10,10,0.3)" }}>{photo.caption}</p>
          <p style={{ fontFamily: "monospace", fontSize: "0.65rem", color: "rgba(255,170,51,0.6)" }}>{index + 1} / {photos.length}</p>
        </div>
      </div>
      <Btn enabled={hasNext} onClick={handleNext} side="right" char="&#8250;" />
    </div>
  );
}

// ── PHOTO TILE ────────────────────────────────────────────────────────────────

function PhotoTile({ photo, onClick, style = {} }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div onClick={onClick} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
      style={{ position: "relative", overflow: "hidden", cursor: "zoom-in", ...style }}>
      <img src={"/" + photo.file} alt={photo.caption}
        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", transition: "transform 0.6s ease", transform: hovered ? "scale(1.06)" : "scale(1)" }}
        onError={e => { e.target.style.background = "#111"; e.target.style.minHeight = "80px"; }} />
      <div style={{ position: "absolute", inset: 0, background: hovered ? "rgba(0,0,0,0.15)" : "transparent", transition: "background 0.3s" }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, padding: "1.2rem 1rem 0.8rem", background: "linear-gradient(to top, rgba(0,0,0,0.75) 0%, transparent 100%)", opacity: hovered ? 1 : 0, transition: "opacity 0.35s" }}>
        <p style={{ fontSize: "0.65rem", letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(255,255,255,0.85)" }}>{photo.caption}</p>
      </div>
    </div>
  );
}

// ── PLAYER CARD ───────────────────────────────────────────────────────────────

function PlayerCard({ player, index, onClick }) {
  const [hovered, setHovered] = useState(false);
  const [imgError, setImgError] = useState(false);

  return (
    <Fade delay={index * 0.03}>
      <div
        onClick={onClick}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        style={{ position: "relative", aspectRatio: "3/4", background: hovered ? "rgba(0,0,0,0.03)" : "rgba(0,0,0,0.0)", cursor: "pointer", transition: "background 0.3s", overflow: "hidden", display: "flex", flexDirection: "column" }}
      >
        <div style={{ flex: 1, position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
          {player.photo && !imgError ? (
            <img
              src={"/" + player.photo}
              alt={player.name}
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "top", transition: "transform 0.5s ease", transform: hovered ? "scale(1.05)" : "scale(1)" }}
              onError={() => setImgError(true)}
            />
          ) : (
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.02)" }}>
              <span style={{ fontSize: "2rem", fontWeight: 200, letterSpacing: "0.08em", color: "rgba(10,10,10,0.1)", fontFamily: "monospace" }}>{player.initials}</span>
            </div>
          )}
          <div style={{ position: "absolute", inset: 0, background: hovered ? "rgba(100,150,255,0.08)" : "transparent", transition: "background 0.3s" }} />
        </div>
        <div style={{ padding: "0.75rem 1rem 0.85rem", background: hovered ? "rgba(100,150,255,0.06)" : "rgba(245,244,240,0.92)", borderTop: "1px solid rgba(0,0,0,0.04)", transition: "background 0.3s" }}>
          <p style={{ fontSize: "0.78rem", fontWeight: hovered ? 400 : 300, color: hovered ? "rgba(10,10,10,0.9)" : "rgba(10,10,10,0.7)", letterSpacing: "0.02em", transition: "all 0.2s", lineHeight: 1.2, marginBottom: player.club ? "0.25rem" : 0 }}>
            {player.name}
          </p>
          {player.club && (
            <p style={{ fontSize: "0.55rem", fontWeight: 300, color: "rgba(10,10,10,0.3)", letterSpacing: "0.08em", textTransform: "uppercase", lineHeight: 1, fontFamily: "monospace" }}>
              {player.club}
            </p>
          )}
        </div>
      </div>
    </Fade>
  );
}

// ── VIDEO CLIP ────────────────────────────────────────────────────────────────

function VideoClip({ src, caption, aspect = "9/16" }) {
  return (
    <div style={{ borderRadius: "6px", overflow: "hidden", background: "#0a0a0a", border: "1px solid rgba(0,0,0,0.06)" }}>
      <video
        src={"/" + src}
        style={{ width: "100%", aspectRatio: aspect, display: "block", objectFit: "cover" }}
        controls
        playsInline
        preload="metadata"
      />
      {caption && (
        <p style={{ fontSize: "0.55rem", letterSpacing: "0.18em", textTransform: "uppercase", color: "rgba(10,10,10,0.22)", padding: "0.65rem 0.8rem" }}>
          {caption}
        </p>
      )}
    </div>
  );
}

// ── TEAM PAGE ─────────────────────────────────────────────────────────────────

function TeamPage({ onSelectPlayer, onOpenLightbox, t }) {
  useEffect(() => { window.scrollTo(0, 0); }, []);
  return (
    <div style={{ minHeight: "100vh", background: "#f5f4f0", paddingTop: 80 }}>
      <div className="pad-x" style={{ maxWidth: 900, margin: "0 auto", padding: "5rem 3rem 8rem" }}>
        <Fade>
          <div style={{ marginBottom: "3rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "0.6rem" }}>
              <span style={{ fontSize: "0.6rem", letterSpacing: "0.3em", textTransform: "uppercase", color: "rgba(100,150,255,0.6)", fontFamily: "monospace" }}>{t.team_label}</span>
              <span style={{ width: 28, height: 1, background: "rgba(100,150,255,0.35)", display: "block" }} />
              <span style={{ fontSize: "0.7rem", letterSpacing: "0.22em", textTransform: "uppercase", color: "rgba(10,10,10,0.35)" }}>{t.team_section}</span>
            </div>
            <p style={{ fontSize: "0.72rem", color: "rgba(10,10,10,0.2)", letterSpacing: "0.1em", paddingLeft: "3.5rem" }}>
              {t.team_sub}
            </p>
          </div>
        </Fade>

        {/* Team photo */}
        <Fade delay={0.05}>
          <div style={{ marginBottom: "2rem", borderRadius: "6px", overflow: "hidden" }}>
            <PhotoTile
              photo={FEATURED_PHOTO}
              onClick={() => onOpenLightbox([FEATURED_PHOTO], 0)}
              style={{ width: "100%", aspectRatio: "21/8" }}
            />
          </div>
        </Fade>

        <div className="team-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))", gap: "1px", background: "rgba(0,0,0,0.05)", border: "1px solid rgba(0,0,0,0.07)", borderRadius: "6px", overflow: "hidden" }}>
          {PLAYERS.map((player, i) => (
            <PlayerCard key={player.name} player={player} index={i} onClick={() => onSelectPlayer(player, i)} />
          ))}
        </div>

        <Fade delay={0.2}>
          <p style={{ fontSize: "0.6rem", letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(10,10,10,0.12)", textAlign: "center", marginTop: "3rem" }}>
            {t.team_hint}
          </p>
        </Fade>
      </div>
    </div>
  );
}

// ── PLAYER PAGE ───────────────────────────────────────────────────────────────

function PlayerPage({ player, playerIndex, hasPrev, hasNext, onPrev, onNext, onBack, onOpenLightbox, t }) {
  useEffect(() => { window.scrollTo(0, 0); }, [player]);
  const [imgError, setImgError] = useState(false);

  // Reset imgError when player changes
  useEffect(() => { setImgError(false); }, [player]);

  // Keyboard ← → to navigate between players
  useEffect(() => {
    const h = (e) => {
      if (e.key === "ArrowLeft")  { e.preventDefault(); if (hasPrev) onPrev(); }
      if (e.key === "ArrowRight") { e.preventDefault(); if (hasNext) onNext(); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [hasPrev, hasNext, onPrev, onNext]);

  // Build lightbox-compatible photo objects from player.photos
  const playerPhotos = (player.photos || [player.photo]).map(f => ({ file: f, caption: player.name }));

  const NavBtn = ({ enabled, onClick, char, side }) => (
    <button
      onClick={enabled ? onClick : undefined}
      style={{
        display: "flex", alignItems: "center", justifyContent: "center",
        width: 34, height: 34, borderRadius: "50%",
        background: enabled ? "rgba(0,0,0,0.07)" : "transparent",
        border: `1px solid ${enabled ? "rgba(0,0,0,0.14)" : "rgba(0,0,0,0.05)"}`,
        color: enabled ? "rgba(10,10,10,0.75)" : "rgba(10,10,10,0.15)",
        fontSize: "1.1rem", cursor: enabled ? "pointer" : "default",
        transition: "all 0.2s", flexShrink: 0,
      }}
      onMouseEnter={e => { if (enabled) e.currentTarget.style.background = "rgba(0,0,0,0.09)"; }}
      onMouseLeave={e => { if (enabled) e.currentTarget.style.background = "rgba(0,0,0,0.07)"; }}
      title={enabled ? (side === "left" ? "Previous player (←)" : "Next player (→)") : ""}
    >{char}</button>
  );

  return (
    <div style={{ minHeight: "100vh", background: "#f5f4f0", paddingTop: 80 }}>
      {/* Top bar */}
      <div className="player-topbar" style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, display: "flex", alignItems: "center", padding: "1.1rem 3rem", background: "rgba(245,244,240,0.94)", backdropFilter: "blur(16px)", borderBottom: "1px solid rgba(0,0,0,0.08)", gap: "1rem" }}>
        <button onClick={onBack}
          style={{ display: "flex", alignItems: "center", gap: "0.6rem", background: "none", border: "none", color: "rgba(10,10,10,0.55)", cursor: "pointer", fontSize: "0.75rem", letterSpacing: "0.1em", textTransform: "uppercase", padding: 0, transition: "color 0.2s", flexShrink: 0 }}
          onMouseEnter={e => e.currentTarget.style.color = "rgba(10,10,10,0.9)"}
          onMouseLeave={e => e.currentTarget.style.color = "rgba(10,10,10,0.5)"}
        >
          <span style={{ fontSize: "1rem" }}>&#8592;</span> {t.player_back}
        </button>

        {/* Player navigator: ← name → */}
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: "0.9rem" }}>
          <NavBtn enabled={hasPrev} onClick={onPrev} char="&#8249;" side="left" />
          <span className="player-navname" style={{ fontSize: "0.78rem", fontWeight: 400, color: "rgba(10,10,10,0.75)", letterSpacing: "0.04em", minWidth: 160, textAlign: "center" }}>{player.name}</span>
          <NavBtn enabled={hasNext} onClick={onNext} char="&#8250;" side="right" />
        </div>

        <span style={{ fontSize: "0.6rem", letterSpacing: "0.3em", textTransform: "uppercase", color: "rgba(255,170,51,0.5)", fontFamily: "monospace", flexShrink: 0 }}>
          {playerIndex + 1} / {PLAYERS.length}
        </span>
      </div>

      {/* Full-bleed hero photo */}
      <div style={{ width: "100%", height: "48vh", overflow: "hidden", position: "relative", marginTop: 0 }}>
        <img
          src={"/" + player.photo}
          alt={player.name}
          style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center top", display: "block" }}
        />
        <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: "65%", background: "linear-gradient(to top, rgba(245,244,240,1) 0%, rgba(245,244,240,0) 100%)" }} />
      </div>
      <div className="pad-x" style={{ maxWidth: 860, margin: "0 auto", padding: "2rem 3rem 8rem" }}>
        <div className="player-split" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "5rem", alignItems: "start" }}>

          {/* Profile photo */}
          <Fade>
            <div
              onClick={() => onOpenLightbox(playerPhotos, 0)}
              style={{ position: "relative", aspectRatio: "3/4", background: "rgba(0,0,0,0.03)", border: "1px solid rgba(0,0,0,0.07)", borderRadius: "4px", overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center", cursor: playerPhotos.length ? "zoom-in" : "default" }}>
              {player.photo && !imgError ? (
                <img
                  src={"/" + player.photo}
                  alt={player.name}
                  style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "top", display: "block" }}
                  onError={() => setImgError(true)}
                />
              ) : (
                <div style={{ textAlign: "center" }}>
                  <div style={{ fontSize: "3.5rem", fontWeight: 200, letterSpacing: "0.1em", color: "rgba(10,10,10,0.08)", fontFamily: "monospace", lineHeight: 1 }}>{player.initials}</div>
                  <div style={{ fontSize: "0.55rem", letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(10,10,10,0.1)", marginTop: "0.8rem" }}>Photo coming soon</div>
                </div>
              )}
            </div>
          </Fade>

          {/* Info */}
          <Fade delay={0.1}>
            <div>
              <p style={{ fontSize: "0.55rem", letterSpacing: "0.35em", textTransform: "uppercase", color: "rgba(255,170,51,0.5)", marginBottom: "1rem", fontFamily: "monospace" }}>
                WBUC &middot; Portim&#227;o 2025 &middot; &#x1F949;
              </p>
              <h1 style={{ fontSize: "clamp(1.8rem, 3.5vw, 2.8rem)", fontWeight: 300, lineHeight: 1.15, letterSpacing: "-0.01em", marginBottom: player.club ? "0.6rem" : "3rem" }}>
                {player.name}
              </h1>
              {player.club && (
                <p style={{ fontSize: "0.62rem", fontWeight: 400, letterSpacing: "0.18em", textTransform: "uppercase", color: "rgba(10,10,10,0.35)", marginBottom: "3rem", fontFamily: "monospace" }}>
                  {player.club}
                </p>
              )}

              {player.bio && (
                <div style={{ borderTop: "1px solid rgba(0,0,0,0.07)", paddingTop: "2rem", marginBottom: "2rem" }}>
                  <p style={{ fontSize: "0.58rem", letterSpacing: "0.25em", textTransform: "uppercase", color: "rgba(100,150,255,0.6)", marginBottom: "1rem", fontFamily: "monospace" }}>
                    About
                  </p>
                  <p style={{ fontSize: "0.88rem", fontWeight: 300, color: "rgba(10,10,10,0.65)", lineHeight: 1.8 }}>
                    {player.bio}
                  </p>
                </div>
              )}

              <div style={{ borderTop: "1px solid rgba(0,0,0,0.07)", paddingTop: "2.5rem" }}>
                <p style={{ fontSize: "0.58rem", letterSpacing: "0.25em", textTransform: "uppercase", color: "rgba(10,10,10,0.22)", marginBottom: "1.5rem" }}>
                  {t.player_feelings}
                </p>
                {player.feelings ? (
                  <p style={{ fontSize: "1.05rem", fontWeight: 300, color: "rgba(10,10,10,0.7)", lineHeight: 1.8, fontStyle: "italic" }}>
                    &ldquo;{player.feelings}&rdquo;
                  </p>
                ) : (
                  <p style={{ fontSize: "0.85rem", fontWeight: 300, color: "rgba(10,10,10,0.18)", lineHeight: 1.8, fontStyle: "italic" }}>
                    {t.player_coming}
                  </p>
                )}
              </div>

              {/* Player ← → hint */}
              <div style={{ marginTop: "3rem", display: "flex", alignItems: "center", gap: "1rem" }}>
                {hasPrev && (
                  <button onClick={onPrev} style={{ background: "none", border: "none", color: "rgba(10,10,10,0.25)", cursor: "pointer", fontSize: "0.65rem", letterSpacing: "0.12em", textTransform: "uppercase", padding: 0, transition: "color 0.2s", display: "flex", alignItems: "center", gap: "0.4rem" }}
                    onMouseEnter={e => e.currentTarget.style.color = "rgba(10,10,10,0.8)"}
                    onMouseLeave={e => e.currentTarget.style.color = "rgba(10,10,10,0.3)"}
                  >&#8592; {PLAYERS[playerIndex - 1]?.name.split(" ")[0]}</button>
                )}
                {hasPrev && hasNext && <span style={{ color: "rgba(10,10,10,0.08)", fontSize: "0.6rem" }}>·</span>}
                {hasNext && (
                  <button onClick={onNext} style={{ background: "none", border: "none", color: "rgba(10,10,10,0.25)", cursor: "pointer", fontSize: "0.65rem", letterSpacing: "0.12em", textTransform: "uppercase", padding: 0, transition: "color 0.2s", display: "flex", alignItems: "center", gap: "0.4rem" }}
                    onMouseEnter={e => e.currentTarget.style.color = "rgba(10,10,10,0.8)"}
                    onMouseLeave={e => e.currentTarget.style.color = "rgba(10,10,10,0.3)"}
                  >{PLAYERS[playerIndex + 1]?.name.split(" ")[0]} &#8594;</button>
                )}
              </div>
            </div>
          </Fade>
        </div>

        {/* Photo gallery — all photos of this player */}
        {playerPhotos.length > 1 && (
          <Fade delay={0.15}>
            <div style={{ marginTop: "5rem", borderTop: "1px solid rgba(0,0,0,0.07)", paddingTop: "3rem" }}>
              <p style={{ fontSize: "0.58rem", letterSpacing: "0.28em", textTransform: "uppercase", color: "rgba(10,10,10,0.2)", marginBottom: "1.5rem" }}>
                {t.player_photos} &middot; {playerPhotos.length}
              </p>
              <div className="masonry-3" style={{ columnCount: 3, columnGap: "4px" }}>
                {playerPhotos.map((photo, i) => (
                  <div key={photo.file} style={{ breakInside: "avoid", marginBottom: "4px" }}>
                    <PhotoTile
                      photo={photo}
                      onClick={() => onOpenLightbox(playerPhotos, i)}
                      style={{ width: "100%", aspectRatio: "2/3" }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </Fade>
        )}
      </div>
    </div>
  );
}

// ── APP ───────────────────────────────────────────────────────────────────────

// ── RESPONSIVE HOOK ───────────────────────────────────────────────────────────
function useIsMobile(bp = 760) {
  const [m, setM] = useState(typeof window !== "undefined" ? window.innerWidth <= bp : false);
  useEffect(() => {
    const on = () => setM(window.innerWidth <= bp);
    window.addEventListener("resize", on);
    on();
    return () => window.removeEventListener("resize", on);
  }, [bp]);
  return m;
}

export default function App() {
  const [page, setPage] = useState("home");
  const [activePlayer, setActivePlayer] = useState(null);
  const [lightbox, setLightbox] = useState(null);
  const [lang, setLang] = useState("en");
  const t = T[lang];
  const isMobile = useIsMobile();
  const [menuOpen, setMenuOpen] = useState(false);

  const openLightbox = (photos, index) => setLightbox({ photos, index });
  const closeLightbox = () => setLightbox(null);
  const prevPhoto = useCallback(() => setLightbox(s => s && s.index > 0 ? { ...s, index: s.index - 1 } : s), []);
  const nextPhoto = useCallback(() => setLightbox(s => s && s.index < s.photos.length - 1 ? { ...s, index: s.index + 1 } : s), []);

  const goHome = (anchor) => {
    setPage("home");
    setActivePlayer(null);
    if (anchor) {
      setTimeout(() => {
        const el = document.getElementById(anchor);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      }, 60);
    }
  };

  const [activePlayerIndex, setActivePlayerIndex] = useState(0);

  const goTeam = () => { setPage("team"); setActivePlayer(null); window.scrollTo(0, 0); };
  const openPlayer = (player, idx) => { setActivePlayer(player); setActivePlayerIndex(idx ?? 0); setPage("player"); window.scrollTo(0, 0); };

  const prevPlayer = useCallback(() => {
    const idx = activePlayerIndex - 1;
    if (idx >= 0) { setActivePlayer(PLAYERS[idx]); setActivePlayerIndex(idx); window.scrollTo(0, 0); }
  }, [activePlayerIndex]);

  const nextPlayer = useCallback(() => {
    const idx = activePlayerIndex + 1;
    if (idx < PLAYERS.length) { setActivePlayer(PLAYERS[idx]); setActivePlayerIndex(idx); window.scrollTo(0, 0); }
  }, [activePlayerIndex]);

  useEffect(() => {
    const s = document.createElement("style");
    s.textContent = `
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&display=swap');
      *, *::before, *::after { margin:0; padding:0; box-sizing:border-box; }
      html { scroll-behavior:smooth; }
      body { background:#f5f4f0; color:#111; -webkit-font-smoothing:antialiased; }
      a { text-decoration:none; color:inherit; }
      ::-webkit-scrollbar { width:2px; }
      ::-webkit-scrollbar-track { background:#f5f4f0; }
      ::-webkit-scrollbar-thumb { background:#bbb; border-radius:2px; }
      @keyframes fi { from { opacity:0; transform:translateY(18px); } to { opacity:1; transform:translateY(0); } }
      html, body { overflow-x:hidden; max-width:100%; }
      img, video, svg { max-width:100%; }
      @media (max-width:760px){
        section { padding-left:1.25rem!important; padding-right:1.25rem!important; }
        .pad-x { padding-left:1.25rem!important; padding-right:1.25rem!important; }
        .meta-bar { flex-direction:column!important; align-items:flex-start!important; gap:0.3rem!important; padding-left:1.25rem!important; padding-right:1.25rem!important; }
        .meta-bar span { letter-spacing:0.1em!important; }
        .site-footer { flex-direction:column!important; gap:0.55rem!important; text-align:center; padding:1.5rem 1.25rem!important; }
        .tl-line { left:60px!important; }
        .tl-label { width:60px!important; padding-right:0.55rem!important; }
        .tl-content { padding-left:1.05rem!important; }
        .tl-card { padding:1.2rem!important; }
        .player-split { grid-template-columns:1fr!important; gap:2rem!important; }
        .masonry-4 { column-count:2!important; }
        .masonry-3 { column-count:2!important; }
        .team-grid { grid-template-columns:1fr 1fr!important; }
        .player-topbar { padding-left:1.1rem!important; padding-right:1.1rem!important; gap:0.5rem!important; }
        .player-navname { min-width:0!important; }
      }
    `;
    document.head.appendChild(s);
    return () => document.head.removeChild(s);
  }, []);

  const phases = ["Pool B", "Power Pool F", "Playoffs", "Bronze Medal"];
  const resultsByPhase = phases.map(p => ({ phase: p, games: WBUC_RESULTS.filter(r => r.phase === p) }));

  // Shared nav
  const NAV_ITEMS = [
    { label: t.nav_wbuc,       action: () => goHome("WBUC") },
    { label: t.nav_results,    action: () => goHome("Results") },
    { label: t.nav_bracket,    action: () => goHome("Bracket") },
    { label: t.nav_gallery,    action: () => goHome("Gallery") },
    { label: t.nav_after,      action: () => goHome("After") },
    { label: t.emotions_label, action: () => goHome("Emotions") },
    { label: t.nav_team,       action: goTeam, active: page === "team" || page === "player" },
  ];
  const LangToggle = () => (
    <div style={{ display: "flex", background: "rgba(0,0,0,0.05)", border: "1px solid rgba(0,0,0,0.1)", borderRadius: "3px", overflow: "hidden" }}>
      {["en", "cz"].map((l) => (
        <button key={l} onClick={() => setLang(l)}
          style={{ padding: "0.3rem 0.55rem", background: lang === l ? "rgba(0,0,0,0.1)" : "transparent", border: "none", cursor: "pointer", fontSize: "0.6rem", fontWeight: lang === l ? 500 : 300, color: lang === l ? "rgba(10,10,10,0.9)" : "rgba(10,10,10,0.45)", letterSpacing: "0.08em", textTransform: "uppercase", transition: "all 0.2s" }}
        >{l}</button>
      ))}
    </div>
  );
  const Nav = () => (
    <nav style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 100, display: "flex", justifyContent: "space-between", alignItems: "center", padding: isMobile ? "0.8rem 1.25rem" : "1.1rem 2rem", background: "rgba(245,244,240,0.94)", backdropFilter: "blur(16px)", borderBottom: "1px solid rgba(0,0,0,0.08)", gap: "1rem" }}>
      <button onClick={() => { goHome(); setMenuOpen(false); }} style={{ background: "none", border: "none", cursor: "pointer", padding: 0, flexShrink: 0 }}>
        <span style={{ fontSize: "0.85rem", fontWeight: 500, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(10,10,10,0.9)" }}>WBUC2025</span>
      </button>

      {!isMobile && (
        <ul style={{ display: "flex", gap: "1.8rem", listStyle: "none" }}>
          {NAV_ITEMS.map(({ label, action, active }) => (
            <li key={label}>
              <button onClick={action}
                style={{ background: "none", border: "none", cursor: "pointer", fontSize: "0.72rem", fontWeight: 300, color: active ? "rgba(10,10,10,0.9)" : "rgba(10,10,10,0.45)", letterSpacing: "0.05em", transition: "color 0.25s", padding: 0 }}
                onMouseEnter={e => e.target.style.color = "rgba(10,10,10,0.9)"}
                onMouseLeave={e => e.target.style.color = active ? "rgba(10,10,10,0.9)" : "rgba(10,10,10,0.45)"}
              >{label}</button>
            </li>
          ))}
        </ul>
      )}

      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", flexShrink: 0 }}>
        <LangToggle />
        {!isMobile && (
          <button onClick={() => goHome("WBUC")} style={{ fontSize: "0.68rem", fontWeight: 400, letterSpacing: "0.1em", padding: "0.38rem 0.85rem", border: "1px solid rgba(255,170,51,0.4)", color: "#ffaa33", borderRadius: "3px", transition: "all 0.25s", background: "transparent", cursor: "pointer" }}
            onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,170,51,0.1)"; e.currentTarget.style.borderColor = "rgba(255,170,51,0.8)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = "rgba(255,170,51,0.4)"; }}
          >{t.bronze_btn}</button>
        )}
        {isMobile && (
          <button aria-label="Menu" onClick={() => setMenuOpen(o => !o)} style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 5, width: 40, height: 40, background: "none", border: "1px solid rgba(0,0,0,0.12)", borderRadius: "6px", cursor: "pointer", padding: "0 9px", flexShrink: 0 }}>
            <span style={{ display: "block", height: 1.5, background: "rgba(10,10,10,0.7)", borderRadius: 2, transition: "transform 0.25s", transform: menuOpen ? "translateY(6.5px) rotate(45deg)" : "none" }} />
            <span style={{ display: "block", height: 1.5, background: "rgba(10,10,10,0.7)", borderRadius: 2, opacity: menuOpen ? 0 : 1, transition: "opacity 0.2s" }} />
            <span style={{ display: "block", height: 1.5, background: "rgba(10,10,10,0.7)", borderRadius: 2, transition: "transform 0.25s", transform: menuOpen ? "translateY(-6.5px) rotate(-45deg)" : "none" }} />
          </button>
        )}
      </div>

      {isMobile && menuOpen && (
        <div style={{ position: "fixed", top: 57, left: 0, right: 0, background: "rgba(245,244,240,0.98)", backdropFilter: "blur(16px)", borderBottom: "1px solid rgba(0,0,0,0.08)", padding: "0.4rem 1.25rem 1.1rem", display: "flex", flexDirection: "column", zIndex: 99, boxShadow: "0 12px 30px rgba(0,0,0,0.08)" }}>
          {NAV_ITEMS.map(({ label, action, active }) => (
            <button key={label} onClick={() => { action(); setMenuOpen(false); }}
              style={{ background: "none", border: "none", borderBottom: "1px solid rgba(0,0,0,0.05)", cursor: "pointer", fontSize: "0.95rem", fontWeight: 400, color: active ? "#c07a00" : "rgba(10,10,10,0.72)", letterSpacing: "0.03em", padding: "0.9rem 0.2rem", textAlign: "left" }}
            >{label}</button>
          ))}
          <button onClick={() => { goHome("WBUC"); setMenuOpen(false); }} style={{ marginTop: "0.9rem", fontSize: "0.8rem", fontWeight: 500, letterSpacing: "0.1em", padding: "0.75rem", border: "1px solid rgba(255,170,51,0.5)", color: "#ffaa33", borderRadius: "5px", background: "rgba(255,170,51,0.06)", cursor: "pointer", textAlign: "center" }}>{t.bronze_btn}</button>
        </div>
      )}
    </nav>
  );

  // ── PLAYER PAGE ──
  if (page === "player" && activePlayer) {
    return (
      <div style={{ background: "#f5f4f0", color: "#111", fontFamily: "'Inter', sans-serif", fontWeight: 300 }}>
        {lightbox && <Lightbox photos={lightbox.photos} index={lightbox.index} onClose={closeLightbox} onPrev={prevPhoto} onNext={nextPhoto} />}
        <PlayerPage
          player={activePlayer}
          playerIndex={activePlayerIndex}
          hasPrev={activePlayerIndex > 0}
          hasNext={activePlayerIndex < PLAYERS.length - 1}
          onPrev={prevPlayer}
          onNext={nextPlayer}
          onBack={() => setPage("team")}
          onOpenLightbox={openLightbox}
          t={t}
        />
      </div>
    );
  }

  // ── TEAM PAGE ──
  if (page === "team") {
    return (
      <div style={{ background: "#f5f4f0", color: "#111", fontFamily: "'Inter', sans-serif", fontWeight: 300 }}>
        {lightbox && <Lightbox photos={lightbox.photos} index={lightbox.index} onClose={closeLightbox} onPrev={prevPhoto} onNext={nextPhoto} />}
        <Nav />
        <TeamPage onSelectPlayer={openPlayer} onOpenLightbox={openLightbox} t={t} />
      </div>
    );
  }

  // ── HOME PAGE ──
  return (
    <div style={{ background: "#f5f4f0", color: "#111", fontFamily: "'Inter', sans-serif", fontWeight: 300 }}>
      {lightbox && <Lightbox photos={lightbox.photos} index={lightbox.index} onClose={closeLightbox} onPrev={prevPhoto} onNext={nextPhoto} />}

      <Nav />

      {/* ── HERO ── */}
      <section style={{ position: "relative", width: "100%", height: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", overflow: "hidden", background: "#f5f4f0" }}>
        <div style={{ position: "relative", zIndex: 2, textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "1.2rem", animation: "fi 1s 0.1s both" }}>
            <div style={{ width: 20, height: 1, background: "rgba(255,170,51,0.5)" }} />
            <p style={{ fontSize: "0.65rem", fontWeight: 400, letterSpacing: "0.4em", textTransform: "uppercase", color: "rgba(200,120,20,0.85)" }}>Portimão, Portugal · 2025</p>
            <div style={{ width: 20, height: 1, background: "rgba(255,170,51,0.5)" }} />
          </div>
          <p style={{ fontSize: "0.72rem", fontWeight: 300, letterSpacing: "0.3em", textTransform: "uppercase", color: "rgba(10,10,10,0.35)", animation: "fi 1s 0.2s both" }}>{t.hero_event}</p>
          <h1 style={{ fontSize: "clamp(3rem, 8vw, 6rem)", fontWeight: 300, lineHeight: 1.0, letterSpacing: "-0.02em", color: "rgba(10,10,10,0.88)", animation: "fi 1s 0.35s both" }}>Czech Republic</h1>
          <h1 style={{ fontSize: "clamp(3rem, 8vw, 6rem)", fontWeight: 300, lineHeight: 1.0, letterSpacing: "-0.02em", color: "#c07a00", animation: "fi 1s 0.5s both" }}>Bronze Medal.</h1>
          <p style={{ fontSize: "0.78rem", fontWeight: 300, letterSpacing: "0.06em", color: "rgba(10,10,10,0.38)", marginTop: "0.6rem", animation: "fi 1s 0.65s both", maxWidth: 420, textAlign: "center", lineHeight: 1.7 }}>13 games. 9 wins. One point decided everything.</p>
          <div style={{ display: "flex", alignItems: "center", gap: "2.5rem", marginTop: "1.5rem", animation: "fi 1s 0.7s both" }}>
            {[["13", t.hero_games], ["9W – 4L", t.hero_record], ["12–11", t.hero_final]].map(([v, l]) => (
              <div key={l} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.3rem" }}>
                <span style={{ fontSize: "1.3rem", fontWeight: 300, color: "rgba(10,10,10,0.82)", letterSpacing: "-0.01em", lineHeight: 1 }}>{v}</span>
                <span style={{ fontSize: "0.55rem", fontWeight: 400, letterSpacing: "0.22em", textTransform: "uppercase", color: "rgba(10,10,10,0.25)" }}>{l}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{ position: "absolute", bottom: "2.5rem", left: "50%", transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: "0.6rem", animation: "fi 1s 1.1s both", zIndex: 2 }}>
          <span style={{ fontSize: "0.55rem", letterSpacing: "0.28em", textTransform: "uppercase", color: "rgba(10,10,10,0.2)" }}>{t.hero_scroll}</span>
          <div style={{ width: 1, height: 36, background: "linear-gradient(to bottom, rgba(0,0,0,0.15), transparent)" }} />
        </div>
      </section>

      {/* ── HERO TEAM PHOTO — full bleed after globe ── */}
      <div style={{ width: "100%", lineHeight: 0 }}>
        <img
          src={"/" + TEAM_PHOTO_HERO.file}
          alt={TEAM_PHOTO_HERO.caption}
          style={{ width: "100%", height: "70vh", objectFit: "cover", objectPosition: "center top", display: "block" }}
        />
      </div>
      <div className="meta-bar" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.85rem 2.5rem", borderBottom: "1px solid rgba(0,0,0,0.05)" }}>
        <span style={{ fontSize: "0.56rem", letterSpacing: "0.22em", textTransform: "uppercase", color: "rgba(10,10,10,0.28)", fontFamily: "monospace" }}>Czech Mixed · Portimão, Portugal · November 2025</span>
        <span style={{ fontSize: "0.56rem", letterSpacing: "0.12em", color: "rgba(10,10,10,0.14)", fontFamily: "monospace" }}>World Beach Ultimate Championship</span>
      </div>

      {/* ── ROAD TO BRONZE ── */}
      <section id="WBUC" style={{ padding: "8rem 3rem 5rem", borderTop: "1px solid rgba(0,0,0,0.07)" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <Fade><SectionHeader num="01" label={t.s01} sub={t.s01sub} /></Fade>

          <div style={{ position: "relative" }}>
            <div className="tl-line" style={{ position: "absolute", left: 110, top: 0, bottom: 0, width: 1, background: "linear-gradient(to bottom, transparent, rgba(0,0,0,0.08) 10%, rgba(0,0,0,0.08) 90%, transparent)", pointerEvents: "none" }} />

            {TOURNAMENT_NARRATIVE.map(raw => (lang === "cz" && raw.cs ? { ...raw, ...raw.cs } : raw)).map((block, i) => (
              <Fade key={i} delay={i * 0.08}>
                <div style={{ display: "flex", gap: 0, position: "relative" }}>
                  {/* Left: label + score */}
                  <div className="tl-label" style={{ width: 110, flexShrink: 0, paddingRight: "1.5rem", paddingTop: "0.15rem", textAlign: "right" }}>
                    <p style={{ fontSize: "0.58rem", letterSpacing: "0.15em", textTransform: "uppercase", color: block.canada ? "#ffaa33" : block.isBronze ? "#c47a0c" : "rgba(100,150,255,0.6)", marginBottom: "0.3rem", lineHeight: 1.3 }}>{block.phase}</p>
                    <p style={{ fontFamily: "monospace", fontSize: block.canada ? "1.1rem" : "0.85rem", fontWeight: block.canada ? 500 : 300, color: block.canada ? "#ffaa33" : block.isBronze ? "rgba(255,170,51,0.8)" : "rgba(10,10,10,0.5)", lineHeight: 1 }}>{block.score}</p>
                  </div>
                  {/* Dot */}
                  <div style={{ position: "relative", flexShrink: 0, width: 0 }}>
                    <div style={{ position: "absolute", top: "0.4rem", left: -6, width: 13, height: 13, borderRadius: "50%", background: block.canada ? "#ffaa33" : block.isBronze ? "rgba(255,170,51,0.5)" : "rgba(0,0,0,0.1)", border: `1px solid ${block.canada ? "#ffaa33" : block.isBronze ? "rgba(255,170,51,0.4)" : "rgba(0,0,0,0.1)"}`, boxShadow: block.canada ? "0 0 12px rgba(255,170,51,0.4)" : "none" }} />
                  </div>
                  {/* Right: content */}
                  <div className="tl-content" style={{ flex: 1, paddingLeft: "2.5rem", paddingBottom: block.canada || block.isBronze ? "2rem" : "3.5rem" }}>
                    {block.canada ? (
                      <div className="tl-card" style={{ background: "#fffaf2", border: "1px solid rgba(214,140,30,0.35)", borderRadius: "8px", padding: "2rem", position: "relative", overflow: "hidden" }}>
                        <div style={{ position: "absolute", top: 0, right: 0, width: 200, height: 200, background: "radial-gradient(circle, rgba(255,170,51,0.06) 0%, transparent 70%)", pointerEvents: "none" }} />
                        <p style={{ fontSize: "0.6rem", letterSpacing: "0.25em", textTransform: "uppercase", color: "#b8720a", marginBottom: "0.7rem" }}>{block.label}</p>
                        <h3 style={{ fontSize: "1.25rem", fontWeight: 400, color: "rgba(10,10,10,0.88)", marginBottom: "1rem", lineHeight: 1.25 }}>{block.heading}</h3>
                        <p style={{ fontSize: "0.88rem", color: "rgba(10,10,10,0.8)", lineHeight: 1.9, marginBottom: "1.4rem" }}>{block.body}</p>
                        <div style={{ borderLeft: "3px solid rgba(255,170,51,0.45)", paddingLeft: "1.2rem", marginBottom: "1.8rem" }}>
                          <p style={{ fontSize: "0.98rem", fontWeight: 400, color: "rgba(10,10,10,0.7)", lineHeight: 1.65, fontStyle: "italic" }}>
                            &#8220;{t.canada_quote}&#8221;
                          </p>
                        </div>
                        <div style={{ marginBottom: "1.8rem", borderRadius: "4px", overflow: "hidden", background: "#ffffff", border: "1px solid rgba(0,0,0,0.08)", padding: "1rem 0.5rem 0.5rem" }}>
                          <ScoreChart data={{ ...CANADA_GAME, opName: t.op_canada }} annotations={[
                            { i: 1, label: "1\u20130 break", cze: true },
                            { i: 10, label: "5\u20135", cze: false },
                            { i: 13, label: "8\u20135", cze: true },
                            { i: 21, label: "12\u20139", cze: true },
                          ]} />
                        </div>
                        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                          {block.stats.map(([v, l]) => (
                            <div key={l} style={{ padding: "0.6rem 1rem", background: "#ffffff", border: "1px solid rgba(214,140,30,0.3)", borderRadius: "4px", textAlign: "center" }}>
                              <div style={{ fontSize: "1.15rem", fontWeight: 400, color: "#c47a0c", lineHeight: 1 }}>{v}</div>
                              <div style={{ fontSize: "0.55rem", letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(10,10,10,0.55)", marginTop: "0.3rem" }}>{l}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : block.isBronze ? (
                      <div>
                        <p style={{ fontSize: "0.6rem", letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(10,10,10,0.5)", marginBottom: "0.5rem" }}>{block.label}</p>
                        <h3 style={{ fontSize: "1.05rem", fontWeight: 400, color: "#b8720a", marginBottom: "0.9rem", lineHeight: 1.3 }}>{block.heading}</h3>
                        <p style={{ fontSize: "0.88rem", color: "rgba(10,10,10,0.8)", lineHeight: 1.9, marginBottom: "1.8rem" }}>{block.body}</p>
                        <div style={{ borderRadius: "4px", overflow: "hidden", background: "#ffffff", border: "1px solid rgba(0,0,0,0.08)", padding: "1rem 0.5rem 0.5rem", marginBottom: "2rem" }}>
                          <ScoreChart data={{ ...BRONZE_GAME, opName: t.op_spain }} annotations={[
                            { i: 2, label: "2\u20130", cze: true },
                            { i: 14, label: "7\u20137", cze: false },
                            { i: 22, label: "11\u201311", cze: false },
                            { i: 23, label: "12\u201311 \u2713", cze: true },
                          ]} />
                        </div>
                        {/* The final point — two camera angles */}
                        <div style={{ marginBottom: "3.5rem" }}>
                          <p style={{ fontSize: "0.52rem", letterSpacing: "0.25em", textTransform: "uppercase", color: "rgba(255,170,51,0.5)", marginBottom: "0.9rem" }}>
                            {t.final_point}
                          </p>
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px" }}>
                            <VideoClip src="reel-1.mp4" aspect="9/16" />
                            <VideoClip src="reel-2.mp4" aspect="9/16" />
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <p style={{ fontSize: "0.6rem", letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(10,10,10,0.5)", marginBottom: "0.5rem" }}>{block.label}</p>
                        <h3 style={{ fontSize: "1.05rem", fontWeight: 400, color: "rgba(10,10,10,0.75)", marginBottom: "0.9rem", lineHeight: 1.3 }}>{block.heading}</h3>
                        <p style={{ fontSize: "0.84rem", color: "rgba(10,10,10,0.6)", lineHeight: 1.9 }}>{block.body}</p>
                      </div>
                    )}
                  </div>
                </div>
              </Fade>
            ))}
          </div>
        </div>
      </section>

            {/* ── RESULTS ── */}
      <section id="Results" style={{ padding: "6rem 3rem 7rem", borderTop: "1px solid rgba(0,0,0,0.07)" }}>
        <div style={{ maxWidth: 640, margin: "0 auto" }}>
          <Fade><SectionHeader num="02" label={t.s02} sub={t.s02sub} /></Fade>
          <div style={{ marginTop: "2.5rem" }}>
            {resultsByPhase.map(({ phase, games }, pi) => {
              const isBronze = phase === "Bronze Medal";
              return (
                <Fade key={phase} delay={pi * 0.05}>
                  <div style={{ marginBottom: "2rem" }}>
                    <p style={{ fontSize: "0.52rem", fontWeight: 500, letterSpacing: "0.3em", textTransform: "uppercase", color: isBronze ? "rgba(212,135,10,0.7)" : "rgba(10,10,10,0.22)", marginBottom: "0.6rem", fontFamily: "monospace" }}>
                      {phase}
                    </p>
                    {games.map((g, i) => {
                      const win = g.us > g.them;
                      return (
                        <div key={i} style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "baseline",
                          padding: "0.5rem 0",
                          borderBottom: "1px solid rgba(0,0,0,0.04)",
                        }}>
                          <span style={{ fontSize: "0.85rem", fontWeight: g.final ? 400 : 300, color: g.final ? "rgba(10,10,10,0.88)" : "rgba(10,10,10,0.6)" }}>
                            {g.opponent}
                          </span>
                          <span style={{
                            fontFamily: "monospace",
                            fontSize: "0.88rem",
                            fontWeight: g.final ? 500 : 400,
                            letterSpacing: "0.04em",
                            color: g.final ? "#d4870a" : win ? "rgba(10,10,10,0.75)" : "rgba(10,10,10,0.28)",
                          }}>
                            {g.us} – {g.them}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </Fade>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── BRACKET ── */}
      <BracketSection t={t} />

      {/* ── GALLERY ── */}
      <section id="Gallery" style={{ padding: "7rem 3rem 8rem", borderTop: "1px solid rgba(0,0,0,0.07)" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <Fade><SectionHeader num="04" label={t.s04} sub={t.s04sub} /></Fade>

          {/* Featured team photo full-width */}
          <Fade delay={0.05}>
            <div style={{ marginBottom: "3px" }}>
              <PhotoTile photo={FEATURED_PHOTO} onClick={() => openLightbox(GALLERY, 0)} style={{ width: "100%", aspectRatio: "21/9", borderRadius: "4px 4px 0 0" }} />
            </div>
          </Fade>

          {/* Masonry grid */}
          <Fade delay={0.1}>
            <p style={{ fontSize: "0.58rem", letterSpacing: "0.3em", textTransform: "uppercase", color: "rgba(10,10,10,0.38)", margin: "1.5rem 0 1.2rem" }}>
              {t.gallery_hint}
            </p>
            <div className="masonry-4" style={{ columnCount: 4, columnGap: "3px" }}>
              {ALL_PHOTOS.map((photo, i) => (
                <div key={photo.file} style={{ breakInside: "avoid", marginBottom: "3px" }}>
                  <PhotoTile photo={photo} onClick={() => openLightbox(GALLERY, i + 1)} />
                </div>
              ))}
            </div>
          </Fade>
        </div>
      </section>

      {/* ── AFTER ── */}
      <section id="After" style={{ padding: "7rem 3rem 8rem", borderTop: "1px solid rgba(0,0,0,0.07)", background: "rgba(0,0,0,0.02)" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <Fade><SectionHeader num="05" label={t.s05} sub={t.s05sub} /></Fade>

          {/* Celebration clips */}
          <Fade delay={0.05}>
            <p style={{ fontSize: "0.52rem", letterSpacing: "0.22em", textTransform: "uppercase", color: "rgba(10,10,10,0.2)", marginBottom: "1rem" }}>{t.after_reels}</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px", marginBottom: "1.5rem" }}>
              <VideoClip src="bronze-moment-1.mp4" aspect="9/16" />
              <VideoClip src="bronze-moment-2.mp4" aspect="9/16" />
            </div>
          </Fade>

          {/* More clips */}
          <Fade delay={0.1}>
            <p style={{ fontSize: "0.52rem", letterSpacing: "0.22em", textTransform: "uppercase", color: "rgba(10,10,10,0.2)", margin: "2.5rem 0 1rem" }}>{t.after_more}</p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px" }}>
              <VideoClip src="after-1.mp4" aspect="4/5" />
              <VideoClip src="after-3.mp4" aspect="4/5" />
            </div>
          </Fade>

          {/* Photo grid — populated once photos are uploaded as files */}
          {AFTER_PHOTOS.length > 0 && (
            <Fade delay={0.15}>
              <p style={{ fontSize: "0.52rem", letterSpacing: "0.22em", textTransform: "uppercase", color: "rgba(10,10,10,0.2)", margin: "2.5rem 0 1rem" }}>Moments</p>
              <div className="masonry-3" style={{ columnCount: 3, columnGap: "4px" }}>
                {AFTER_PHOTOS.map((photo, i) => (
                  <div key={photo.file} style={{ breakInside: "avoid", marginBottom: "4px" }}>
                    <PhotoTile
                      photo={photo}
                      onClick={() => openLightbox(AFTER_PHOTOS, i)}
                      style={{ width: "100%", aspectRatio: "3/4" }}
                    />
                  </div>
                ))}
              </div>
            </Fade>
          )}
        </div>
      </section>

      {/* ── EMOTIONS ── */}
      <section id="Emotions" style={{ padding: "7rem 3rem 8rem", borderTop: "1px solid rgba(0,0,0,0.07)" }}>
        <div style={{ maxWidth: 900, margin: "0 auto" }}>

          {/* SADDEST MOMENTS */}
          <Fade>
            <div style={{ marginBottom: "5rem" }}>
              <div style={{ marginBottom: "3rem" }}>
                <p style={{ fontSize: "0.52rem", letterSpacing: "0.3em", textTransform: "uppercase", color: "rgba(10,10,10,0.2)", marginBottom: "0.8rem" }}>{t.emotions_sad_sub}</p>
                <h2 style={{ fontSize: "clamp(1.8rem, 4vw, 2.8rem)", fontWeight: 300, lineHeight: 1.1, letterSpacing: "-0.02em", color: "rgba(10,10,10,0.85)", marginBottom: "1.5rem" }}>{t.emotions_sad}</h2>
                <p style={{ fontSize: "0.82rem", fontWeight: 300, lineHeight: 1.8, color: "rgba(10,10,10,0.45)", maxWidth: 600 }}>{t.emotions_sad_body}</p>
              </div>
              <div style={{ columnCount: 2, columnGap: "6px" }}>
                {SADDEST_PHOTOS.map((photo, i) => (
                  <div key={photo.file} style={{ breakInside: "avoid", marginBottom: "6px" }}>
                    <Fade delay={i * 0.04}>
                      <PhotoTile
                        photo={photo}
                        onClick={() => openLightbox(SADDEST_PHOTOS, i)}
                        style={{ width: "100%", aspectRatio: i === 0 || i === 4 ? "4/3" : "3/4" }}
                      />
                    </Fade>
                  </div>
                ))}
              </div>
            </div>
          </Fade>

          {/* Divider */}
          <div style={{ display: "flex", alignItems: "center", gap: "1.5rem", margin: "4rem 0" }}>
            <div style={{ flex: 1, height: 1, background: "rgba(0,0,0,0.06)" }} />
            <span style={{ fontSize: "0.55rem", letterSpacing: "0.3em", textTransform: "uppercase", color: "rgba(10,10,10,0.15)" }}>20 minutes later</span>
            <div style={{ flex: 1, height: 1, background: "rgba(0,0,0,0.06)" }} />
          </div>

          {/* MOST JOYFUL MOMENTS */}
          <Fade>
            <div>
              <div style={{ marginBottom: "3rem" }}>
                <p style={{ fontSize: "0.52rem", letterSpacing: "0.3em", textTransform: "uppercase", color: "rgba(255,170,51,0.5)", marginBottom: "0.8rem" }}>{t.emotions_joy_sub}</p>
                <h2 style={{ fontSize: "clamp(1.8rem, 4vw, 2.8rem)", fontWeight: 300, lineHeight: 1.1, letterSpacing: "-0.02em", color: "#c07a00", marginBottom: "1.5rem" }}>{t.emotions_joy}</h2>
                <p style={{ fontSize: "0.82rem", fontWeight: 300, lineHeight: 1.8, color: "rgba(10,10,10,0.45)", maxWidth: 600 }}>{t.emotions_joy_body}</p>
              </div>
              <div style={{ columnCount: 2, columnGap: "6px" }}>
                {JOYFUL_PHOTOS.map((photo, i) => (
                  <div key={photo.file} style={{ breakInside: "avoid", marginBottom: "6px" }}>
                    <Fade delay={i * 0.04}>
                      <PhotoTile
                        photo={photo}
                        onClick={() => openLightbox(JOYFUL_PHOTOS, i)}
                        style={{ width: "100%", aspectRatio: i === 0 || i === 5 ? "4/3" : "3/4" }}
                      />
                    </Fade>
                  </div>
                ))}
              </div>
            </div>
          </Fade>

        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="site-footer" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1.8rem 3rem", borderTop: "1px solid rgba(0,0,0,0.04)" }}>
        <span style={{ fontSize: "0.82rem", fontWeight: 500, letterSpacing: "0.12em", textTransform: "uppercase", color: "rgba(10,10,10,0.7)" }}>WBUC2025</span>
        <span style={{ fontFamily: "monospace", fontSize: "0.58rem", letterSpacing: "0.15em", textTransform: "uppercase", color: "rgba(10,10,10,0.15)" }}>Czech Republic &middot; National Mixed Team</span>
        <span style={{ fontFamily: "monospace", fontSize: "0.6rem", letterSpacing: "0.08em", color: "rgba(255,170,51,0.6)" }}>WBUC Portim&#227;o 2025 &middot; &#x1F949;</span>
      </footer>

    </div>
  );
}
