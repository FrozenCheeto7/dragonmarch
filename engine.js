// Field Post rules engine. No drawing or saving here: it only knows the rules.
// Everything is deterministic from the saved seed, so a turn can be replayed from its list of actions.
(function (root) {
  // Each map is its top half; the bottom half is the same turned 180 degrees, so both sides are equal.
  // . plain  f forest  m mountain  = road  r river  b bridge
  // s sea  h beach
  // H F A C P: headquarters, factory, airfield, city, port owned at the start   o a c p: the neutral ones
  // start: units for the top player, as [kind, x, y]; the bottom player gets the mirror image
  // The map is hexagons, points up. Odd rows sit half a tile to the right.
  const MAPS = {
    crossing2: {
      name: "Crossroads", note: "Medium. A wide river down the middle, with one wide bridge at the center", deck: 1, // its bridge tiles are drawn as one deck, two tiles wide
      guards: [["troll", 10, 5]],
      half: ["f..m.frrrf.....", ".Cff..rrr.m.c..", "H.F.ffrrrr.f..m", ".=.f..rrr..f...", "C.=.f.rrrr..m..", "..====bbb=c..f."],
      start: [["rifle", 3, 3], ["rifle", 1, 3], ["scout", 2, 3]],
    },
    crossing: {
      old: 1, /* with two bridges; kept only so saved games still open */ name: "Crossroads", note: "Medium. A wide river down the middle, with two bridges",
      guards: [["troll", 10, 5]],
      half: ["f..m.frrrf.....", ".Cff..rrr.m.c..", "H.F.ffrrrr.f..m", "..====bbb====..", "C.=.f.rrrr...=.", ".=.f.mrrr.c..=."],
      start: [["rifle", 3, 3], ["rifle", 1, 3], ["scout", 2, 3]],
    },
    crossroads: { // the first version, up and down with wavy bridges; kept only so saved games still open
      old: 1, name: "Crossroads", note: "Small, quick to the first fight",
      guards: [["troll", 5, 3]],
      half: [".H.C..f.m.", ".F=====..f", "C.=.f..=.c", "f.=..c.=mf", ".m=.f..=..", "..=....=.f", "rrbrrrrbrr"],
      start: [["rifle", 3, 1], ["rifle", 1, 2], ["scout", 2, 2]],
    },
    passes: {
      name: "Twin passes", note: "Medium, with a roost each",
      guards: [["troll", 1, 7]],
      half: ["m.C..f...mm", ".HF======.f", "F..=..f..=c", ".A.=c.m..=.", "f..=.f.f.=.", ".mm=.cm.=.f", "cmf=..m.=f.", ".o.=mmf=mm."],
      start: [["rifle", 3, 1], ["rifle", 2, 2], ["tank", 3, 3]],
    },
    longriver: {
      name: "Long river", note: "Large, a slow campaign",
      guards: [["troll", 5, 6], ["orc", 10, 8]],
      half: ["mm.C...f..mm", ".H.F======.f", "F..=..f..f=.", ".A.=.c..m.=.", "f..=..mm..=c", "..c=....f=..", ".f.=.o.m.=.f", "cmf=mm..=fm.", ".mm======mc.", "rrrbrrrrbrrr"],
      start: [["rifle", 4, 1], ["rifle", 2, 2], ["scout", 3, 2], ["tank", 3, 3]],
    },
    riverbend: {
      name: "Riverbend", note: "Medium. A river guards each home, with a winding road between", // castles in opposite corners
      guards: [["troll", 7, 7], ["orc", 2, 3]],
      half: ["ss.f.mm.r.C.f", "s.f..fmcrF.H.", ".=====.f.rF=.", ".=c.f====b==C", "m=..f=.amr.=m", "f=.m=cf.mrc=f", "rbrr.==.fro=m", "m=.rf.=c.rc=."],
      start: [["rifle", 10, 1], ["rifle", 12, 1], ["tank", 11, 2], ["scout", 10, 3]],
    },
    volcano: { // drawn whole: the left and right sides mirror each other
      name: "The volcano", note: "Huge and wide. A wild Dragon sits on its gold at the top of the volcano", volc: 1, flip: 1, late: 4000, // flip: the two sides mirror each other left to right. The volcano, fallen rock and fires are drawn as one picture
      guards: [["bomber", 14, 1]],
      full: ["m..f.....f..vllllv..f.....f..m", "..f....w...vllGllv...w....f.. ", ".....f..k..vxxxxxxv..k..f.....", "...m...e..vxvvlvvxv..e...m... ", "..........vvxvllvxvv..........", ".f.......vvxvlllvxvv.......f. ", "m......c.e.x.llll.x.e.c......m", "..f...w...x.lllll.x...w...f.. ", "..........x..llll..x..........", "...=======================... ", ".....m....c........c....m.....", "...f....K...ef.fe...K....f... ", "........KK.m......m.KK........", ".a...e...w..k.m.k..w...e...a. ", "....f..e......mm......e..f....", "m......m...f.....f...m......m "],
      sides: [{"C": [[6, 0], [0, 3], [4, 6], [0, 10], [6, 12]], "F": [[4, 4], [4, 8]], "H": [[2, 9]]}, {"C": [[23, 0], [28, 3], [25, 6], [29, 10], [23, 12]], "F": [[25, 4], [25, 8]], "H": [[26, 9]]}],
      start: [["rifle", 4, 9, 0], ["rifle", 3, 7, 0], ["scout", 5, 8, 0], ["tank", 5, 9, 0], ["rifle", 24, 9, 1], ["rifle", 25, 7, 1], ["scout", 24, 8, 1], ["tank", 23, 9, 1]],
    },
    wildlake: { // drawn whole, and the two sides do not match: a lake fills the top right
      name: "The great lake", note: "Enormous. A long way to travel, through forests, over mountains or across the lake", wild: 1, flip: 1, // wild: thick forests and a smooth shoreline
      guards: [["troll", 12, 14], ["orc", 4, 17], ["troll", 18, 18], ["orc", 10, 22], ["orc", 26, 2], ["orc", 29, 10], ["troll", 16, 9], ["orc", 26, 21]],
      full: [".....mff....mfffssssssssssssssssssssssss", ".....ff....f.ffsssssssssshfsssssssssshss", ".......ffffffffhssssssssshcfssssssssssss", "..f...ff.ffffffhssssssssshfsssssssssssss", "..f....ffffffff=pssssssssssssssssshhssss", ".f...=====.....=hfffsssfssssssssshffssss", ".....=..f.====.=.ffffsssssssfsssssffssss", ".....=.....m.==m.fffhssssshff.ssssssssss", ".....f=f..ffff.=.fff..ssssssffhsssssssss", "......=ffffffff=cfff.sssssssffhsfsssssss", "f....f=fffffff..=fffsss.ssssschsssssss.f", "f.a.mf=fffffrrrrbrssssffsssmmhsssss.mm.f", "ffffff=fffffrffff==ssfffrsssmfhssssss.mm", "frrrrbrrrrrr.fffff==fffrhssshff.sp.ssa..", "rrff.=.mmmmfc.mmfc=f===rfhss.....=.ss...", "fff.=..mmmmmfmmmm=mfff=b====....=.=.h...", "ffff.=....mmmf====mffff.rfff===..=......", "ffffc=..======mmmmfffff.rff=..===...f..f", "f.ff.f=.=mmmmmmmmfcffff.frff=.m..=...fff", ".fffff==mmmmffmm.ffff===b===fffff=...fff", "..ffff.m==============ffrfffffff.....ff.", "..ffffffff....fmfffffffrffcffffff...f...", ".fffff..ffc...fffffcfffrfffffffffff.....", "ffff.f..ff....ffffff.ffrf.fffff.ff......"],
      sides: [{"H": [[4, 5]], "F": [[8, 3], [5, 9]], "C": [[1, 1], [9, 8], [1, 7], [12, 1], [12, 5]]}, {"H": [[34, 19]], "F": [[29, 18], [35, 15]], "C": [[38, 22], [28, 17], [38, 17], [31, 23], [31, 15]]}],
      start: [["rifle", 5, 7, 0], ["rifle", 3, 6, 0], ["rifle", 7, 5, 0], ["scout", 7, 6, 0], ["tank", 6, 7, 0], ["hauler", 6, 5, 0], ["rifle", 33, 17, 1], ["rifle", 35, 20, 1], ["rifle", 32, 20, 1], ["scout", 31, 18, 1], ["tank", 32, 18, 1], ["hauler", 33, 20, 1]],
    },
    twins5: { // drawn whole, not as a half, so that the little island sits on the exact middle tile. The rest is the same after half a turn around it
      name: "Twin isles", note: "Huge. Two islands and a tiny one between them, with ships, landings and flyers",
      guards: [["troll", 6, 15]],
      full: ["ssssssssssssss",
        "sssm...f.sssss",
        "ssf..==...hsss",
        "ss....=.f..hss",
        "s......=.c.hss",
        "s..f.m.=..f.ss",
        "sh....f=..csss",
        "shh.m..=.fssss",
        "sshh.c.=.sssss",
        "sssssss.ssssss",
        "ssssssssssssss",
        "ssssssssssssss",
        "ssssssssssssss",
        "ssssssssssssss",
        "ssssss.hssssss",
        "sssssfcmssssss",
        "ssssssh.ssssss",
        "ssssssssssssss",
        "ssssssssssssss",
        "ssssssssssssss",
        "ssssssssssssss",
        "sssss.ssssssss",
        "sssss.=.c.hhss",
        "sssf.=..m.hhss",
        "sssc..=f....hs",
        "s.f..=.m.f..ss",
        "ssh.c.=......s",
        "sh..f.=....sss",
        "sssh...==..fss",
        "ssss.f...mssss",
        "ssssssssssssss"],
      sides: [{"C": [[7, 29], [9, 27], [12, 26], [10, 24]], "H": [[9, 28]], "F": [[6, 28]], "A": [[11, 26]], "P": [[1, 25], [5, 21]]}, {"C": [[5, 1], [3, 3], [1, 4], [3, 6]], "H": [[4, 2]], "F": [[7, 2]], "A": [[2, 4]], "P": [[11, 5], [7, 9]]}],
      start: [["rifle", 8, 28, 0], ["rifle", 6, 27, 0], ["tank", 6, 26, 0], ["lander", 5, 21, 0], ["rifle", 5, 2, 1], ["rifle", 6, 3, 1], ["tank", 7, 4, 1], ["lander", 7, 9, 1]],
      late: [0, 0],
    },
    twins4: { // drawn whole, not as a half, so that the little island sits on the exact middle tile. The rest is the same after half a turn around it
      old: 1, /* the same with a shorter crossing; kept only so saved games still open */ name: "Twin isles", note: "Huge. Two islands and a tiny one between them, with ships, landings and flyers",
      guards: [["troll", 6, 13]],
      full: ["ssssssssssssss",
        "sssm...f.sssss",
        "ssf..==...hsss",
        "ss....=.f..hss",
        "s......=.c.hss",
        "s..f.m.=..f.ss",
        "sh....f=..csss",
        "shh.m..=.fssss",
        "sshh.c.=.sssss",
        "sssssss.ssssss",
        "ssssssssssssss",
        "ssssssssssssss",
        "ssssss.hssssss",
        "sssssfcmssssss",
        "ssssssh.ssssss",
        "ssssssssssssss",
        "ssssssssssssss",
        "sssss.ssssssss",
        "sssss.=.c.hhss",
        "sssf.=..m.hhss",
        "sssc..=f....hs",
        "s.f..=.m.f..ss",
        "ssh.c.=......s",
        "sh..f.=....sss",
        "sssh...==..fss",
        "ssss.f...mssss",
        "ssssssssssssss"],
      sides: [{"C": [[7, 25], [9, 23], [12, 22], [10, 20]], "H": [[9, 24]], "F": [[6, 24]], "A": [[11, 22]], "P": [[1, 21], [5, 17]]}, {"C": [[5, 1], [3, 3], [1, 4], [3, 6]], "H": [[4, 2]], "F": [[7, 2]], "A": [[2, 4]], "P": [[11, 5], [7, 9]]}],
      start: [["rifle", 8, 24, 0], ["rifle", 6, 23, 0], ["tank", 6, 22, 0], ["lander", 5, 17, 0], ["rifle", 5, 2, 1], ["rifle", 6, 3, 1], ["tank", 7, 4, 1], ["lander", 7, 9, 1]],
      late: [0, 0],
    },
    twins3: { // twins with a small isle on each side
      old: 1, /* with a big island between and a tiny one on each side; kept only so saved games still open */ name: "Twin isles", note: "Huge. Two islands, one to fight over and two tiny isles, with ships, landings and flyers",
      guards: [["troll", 5, 13], ["troll", 2, 11]],
      half: ["ssssssssssssss", "sssm.C.f.sssss", "ssf.H==F..hsss", "ss.C..=.f..hss", "sCA....=.c.hss", "s..f.m.=..fPss", "sh.C..f=..csss", "shh.m..=.fssss", "sshh.c.=.sssss", "sssssssPssssss", "ssfhssssssssss", "smc.ssssssssss", "ss.hshc.hsssss", "ssssho.machsss"],
      start: [["rifle", 5, 2], ["rifle", 6, 3], ["tank", 7, 4], ["lander", 7, 9]], late: [0, 0], // equal gold: Player 2 still wins slightly more often
    },
    twins: {
      old: 1, /* without the tiny isles; kept only so saved games still open */ name: "Twin isles", note: "Huge. Two islands and one to fight over, with ships, landings and flyers",
      guards: [["troll", 5, 13]],
      half: ["ssssssssssssss", "sssm.C.f.sssss", "ssf.H==F..hsss", "ss.C..=.f..hss", "sCA....=.c.hss", "s..f.m.=..fPss", "sh.C..f=..csss", "shh.m..=.fssss", "sshh.c.=.sssss", "sssssssPssssss", "ssssssssssssss", "ssssssssssssss", "ssssshc.hsssss", "ssssho.machsss"],
      start: [["rifle", 5, 2], ["rifle", 6, 3], ["tank", 7, 4], ["lander", 7, 9]], late: 5000, // Player 2's extra gold here
    },
    frost: {
      old: 1, /* always snowing; kept only so saved games still open */ snow: 1, name: "Frostpass", note: "Medium. Snow slows everyone, so the roads matter most",
      guards: [["troll", 4, 6], ["orc", 5, 4]],
      half: ["m.C..f..A.m..", ".FH===...f...", "C=.f..==..c.m", ".=..m..=f...f", "f.=..c..=.m..", "..=f....=...c", "m.=.o.m..=.f.", ".f=...f..=..."],
      start: [["rifle", 3, 1], ["rifle", 1, 2], ["scout", 5, 1], ["tank", 4, 1]], late: [3000, 0], // the first player gets the extra here: going first is a drawback in deep snow
    },
    peaks: {
      old: 1, /* always snowing; kept only so saved games still open */ snow: 1, name: "Three peaks", note: "Medium. Three snowed-in roads to one middle", mid: "=",
      guards: [["troll", 0, 4], ["orc", 6, 7]],
      third: ["f.c.F.C", ".m..=H.", "c..f=.F", ".f.=m..", "..=..o.", "m=.c..f", "=.f.m..", ".c.m..a"],
      start: [["rifle", 4, 1], ["rifle", 5, 2], ["scout", 6, 1], ["tank", 3, 2]], late: [8000, 0, 2000],
    },
    winter: {
      old: 1, /* always snowing; kept only so saved games still open */ snow: 1, name: "Winterhold", note: "Medium. Four snowed-in roads to one middle",
      guards: [["troll", 2, 6], ["orc", 0, 8]],
      quarter: ["C..m..f", ".F.f..", ".H=..c.", "f.=.m.", "F..=..f", "m..=.f", "..o.=..", ".c.f=.", "a.m..=="],
      start: [["rifle", 2, 1], ["rifle", 1, 3], ["scout", 2, 3], ["tank", 3, 2]],
    },
    islands: {
      old: 1, /* smaller, no roosts; kept only so saved games still open */ name: "Twin isles", note: "Very large. Two islands and one to fight over, with ships and landings. No flyers",
      guards: [["troll", 4, 11]],
      half: ["ssssssssssss", "ssm.C.f.ssss", "ssfH==F..hss", "sC...=.f.hss", "sC.f..=c.Pss", "sh.C..=.fsss", "shh.m.=cssss", "ssssssPsssss", "ssssssssssss", "ssssssssssss", "sssshc.hssss", "sssho.mchsss"],
      start: [["rifle", 4, 2], ["rifle", 5, 3], ["tank", 6, 4], ["lander", 6, 7]],
    },
    isles: {
      ver: 2, old: 1, /* had roosts; kept only so saved games still open */ name: "Twin isles", note: "Very large. Two islands and one to fight over, with ships, landings and flyers",
      guards: [["troll", 4, 11]],
      half: ["ssssssssssss", "ssm.C.f.ssss", "ssfH==F..hss", "sC...=.f.hss", "sA.f..=c.Pss", "sh.C..=.fsss", "shh.m.=cssss", "ssssssPsssss", "ssssssssssss", "ssssssssssss", "sssshc.hssss", "sssho.mahsss"],
      start: [["rifle", 4, 2], ["rifle", 5, 3], ["tank", 6, 4], ["lander", 6, 7]],
    },
    coast: { // laid out freely, not mirrored. sides: each seat's own buildings, on top of full
      name: "Broken coast", note: "Large. A winding shore with bridges, harbors and islands",
      guards: [["troll", 7, 7], ["troll", 9, 15], ["orc", 13, 6]],
      full: ["sssssssssssssss.fc.mss",
        "ss.f=bbb==psspss.mc.fs",
        "ss..=ssssc.s.=fsssp.ss",
        "sp.f=.sssf.cs=.cfsssss",
        "ssc.=f.ssam.sc=f.fssss",
        "ss..========b==m..fsss",
        "sc.f=cf.=.sssc=.c....s",
        "s.c.=.fobssssf=====..s",
        "ss.f=psssbss.m=.ss.f.s",
        "ss.=sssss=sc.f=cssssss",
        "f.s.===========pssssss",
        "cpsfc.fc=m.c.fssspf.ss",
        "fmsssss.=.mcfsss.cf.ss",
        "..ssssss=fsssssfc.fsss",
        "fcmsssss.=fssss.f.msss",
        "..sssssf=o..sssh.fssss",
        "f.mssss.ap.cssssssssss",
        "m.ssssssssssssssssssss"],
      sides: [{"H": [[18, 6]], "F": [[18, 8]], "A": [[19, 7]], "P": [[20, 6]], "C": [[17, 6], [20, 8]]}, {"H": [[3, 2]], "F": [[5, 3]], "A": [[3, 1]], "P": [[1, 3]], "C": [[2, 2], [2, 4]]}],
      start: [["rifle", 17, 7, 0], ["rifle", 18, 7, 0], ["tank", 16, 7, 0], ["scout", 15, 7, 0], ["rifle", 4, 2, 1], ["rifle", 2, 3, 1], ["tank", 4, 3, 1], ["scout", 4, 4, 1]],
      late: [0, 3000], // extra starting gold for each seat
    },
    // Three players: the board is a big hexagon. third is one player's slice, turned 120 degrees for the others; mid is the middle tile.
    // Its last column of the first row is the outer corner; each row down starts half a tile further right.
    coast3: { old: 1, /* the same map with the castles in another order; kept only so saved games still open */ // laid out freely, not mirrored. sides: each seat's own buildings, on top of full
      name: "Broken coast", note: "Large. A winding shore with bridges, harbors and islands",
      guards: [["orc", 3, 7], ["orc", 15, 9], ["orc", 12, 12]],
      full: ["sssssssssssssss.fc.mss",
        "ss.a=bbb==psspss.mc.fs",
        "ss..=ssssf.s.=fsssp.ss",
        "sp.f=.sssf.cs=.cfsssss",
        "ssc.=f.ssam.sc=f.fssss",
        "ss..========b==m..fsss",
        "sm.f=.f.=.sssc=.c....s",
        "s.c.=.fobssssf=====..s",
        "ss.f=.sssbss.m=.ss.f.s",
        "ss.=sssss=sc.f=cssssss",
        "f.s.===========pssssss",
        "cpsfc.fc=m.c.cssspf.ss",
        "fmsssss.=.mcfsss.cf.ss",
        "..ssssss=csssssfc.fsss",
        "fcmsssss.=cssss.f.msss",
        "..sssssc=...sssh.fssss",
        "f.mssss..f.cssssssssss",
        "m.ssssssssssssssssssss"],
      sides: [{"H": [[9, 15]], "F": [[10, 15]], "A": [[8, 16]], "P": [[9, 16]], "C": [[7, 12], [11, 16], [11, 12]]}, {"H": [[3, 2]], "F": [[5, 3]], "A": [], "P": [[1, 3]], "C": [[2, 2]]}, {"H": [[18, 6]], "F": [[18, 8]], "A": [[19, 7]], "P": [[20, 6]], "C": [[17, 6], [20, 8], [16, 6]]}],
      start: [["rifle", 8, 15, 0], ["rifle", 9, 14, 0], ["tank", 8, 13, 0], ["scout", 8, 12, 0], ["rifle", 4, 2, 1], ["rifle", 2, 3, 1], ["tank", 4, 3, 1], ["scout", 4, 4, 1], ["rifle", 17, 7, 2], ["rifle", 18, 7, 2], ["tank", 16, 7, 2], ["scout", 15, 7, 2]],
      late: [0, 0, 0], // extra starting gold for each seat
    },
    shore3: { // laid out freely, not mirrored. sides: each seat's own buildings, on top of full
      name: "Broken coast", note: "Large. A winding shore with bridges, harbors and islands",
      guards: [["orc", 3, 7], ["orc", 15, 9], ["orc", 12, 12]],
      full: ["sssssssssssssss.fc.mss",
        "ss.a=bbb==psspss.mc.fs",
        "ss..=ssssf.s.=fsssp.ss",
        "sp.f=.sssf.cs=.cfsssss",
        "ssc.=f.ssam.sc=f.fssss",
        "ss..========b==m..fsss",
        "sm.f=.f.=.sssc=.c....s",
        "s.c.=.fobssssf=====..s",
        "ss.f=.sssbss.m=.ss.f.s",
        "ss.=sssss=sc.f=cssssss",
        "f.s.===========pssssss",
        "cpsfc.fc=m.c.cssspf.ss",
        "fmsssss.=.mcfsss.cf.ss",
        "..ssssss=csssssfc.fsss",
        "fcmsssss.=cssss.f.msss",
        "..sssssc=...sssh.fssss",
        "f.mssss..f.cssssssssss",
        "m.ssssssssssssssssssss"],
      sides: [{"H": [[3, 2]], "F": [[5, 3]], "A": [], "P": [[1, 3]], "C": [[2, 2]]}, {"H": [[18, 6]], "F": [[18, 8]], "A": [[19, 7]], "P": [[20, 6]], "C": [[17, 6], [20, 8], [16, 6]]}, {"H": [[9, 15]], "F": [[10, 15]], "A": [[8, 16]], "P": [[9, 16]], "C": [[7, 12], [11, 16], [11, 12]]}],
      start: [["rifle", 4, 2, 0], ["rifle", 2, 3, 0], ["tank", 4, 3, 0], ["scout", 4, 4, 0], ["rifle", 17, 7, 1], ["rifle", 18, 7, 1], ["tank", 16, 7, 1], ["scout", 15, 7, 1], ["rifle", 8, 15, 2], ["rifle", 9, 14, 2], ["tank", 8, 13, 2], ["scout", 8, 12, 2]],
      late: [0, 0, 0], // nobody needs extra gold: whoever goes first has the strong northwest castle
    },
    trident2: {
      name: "Three crowns", note: "Medium. Three roads that meet around one huge mountain", mid: "m", peak: 1, late: [1000, 1000, 3000], // the middle mountain and the 6 around it are drawn as one
      guards: [["troll", 0, 4], ["orc", 6, 7]],
      third: ["cm.fF.C", ".f...H.", "m..f=.F", "..f=..f", "c.=.mo.", "==.f..m", "m=m.c.f", "m=..f.a"],
      start: [["rifle", 4, 1], ["rifle", 5, 2], ["scout", 6, 1], ["tank", 3, 2]],
    },
    trident: {
      old: 1, /* with the roads meeting in the middle; kept only so saved games still open */ name: "Three crowns", note: "Medium, three roads to one middle", mid: "=",
      guards: [["troll", 0, 4], ["orc", 6, 7]],
      third: ["cm.fF.C", ".f...H.", "m..f=.F", "..f=..f", "c.=.mo.", ".=.f..m", "=.m.c.f", ".f..f.a"],
      start: [["rifle", 4, 1], ["rifle", 5, 2], ["scout", 6, 1], ["tank", 3, 2]],
    },
    moat: {
      name: "The moat", note: "Large. A river rings the middle, with three bridges", mid: "c",
      guards: [["troll", 5, 7], ["orc", 0, 5]],
      third: ["m.cf..C.", ".f..F.HA", "..m..=.F", "c..f=...", ".m.=.f.C", "rrb.m..f", ".=r.c..m", "=.r..o.f", "f.r.f..c"],
      start: [["rifle", 5, 1], ["rifle", 6, 2], ["scout", 6, 3], ["tank", 4, 2]],
    },
    // Four players: quarter is the top left, mirrored across and down. Odd rows are one tile shorter.
    corners: {
      name: "Four corners", note: "Medium, four roads to one middle",
      guards: [["troll", 2, 6], ["orc", 0, 8]],
      quarter: ["mC.f..c", ".F..f.", ".H=...m", "..=.f.", "F..=.f.", ".f.=.c", "m.o.=.f", "c...=.", "a..f.=="],
      start: [["rifle", 2, 1], ["rifle", 1, 3], ["scout", 2, 3], ["tank", 3, 2]],
    },
    lake: {
      name: "The lake", note: "Large. Everyone meets around the water",
      guards: [["troll", 2, 8], ["orc", 0, 9]],
      quarter: ["..C.f..m", "f.F.m..", ".H==..f.", "A..=..c", ".F.f=..m", "f..m=..", ".c...===", "m.f.=.s", "..o.=.ss", "c..f=ss"],
      start: [["rifle", 3, 1], ["rifle", 1, 3], ["scout", 3, 3], ["tank", 3, 2]],
    },
  };
  // Campaign and tutorial maps, never offered in a normal game. H F A C P are the player's, X B R V N the same buildings for the rival
  const duel = (name, note, rows, start, more = {}) => {
    const mine = "HFACP", his = "XBRVN", sides = [{}, {}], put = (o, c, x, y) => (sides[o][c] = sides[o][c] || []).push([x, y]);
    rows.forEach((row, y) => [...row].forEach((c, x) => { if (mine.includes(c)) put(0, c, x, y); else if (his.includes(c)) put(1, mine[his.indexOf(c)], x, y); }));
    return { old: 1, flip: 1, name, note, full: rows.map((q) => q.replace(/[XBRVN]/g, (c) => mine[his.indexOf(c)])), sides, start, guards: [], ...more };
  };
  Object.assign(MAPS, {
    school: duel("Training field", "Small", ["ff.m.f.mm", "f.C....fm", ".F.f..f..", ".H..c...X", "..=.....f", "f..==.f.m", "ff.f..fmm"], [["rifle", 3, 4, 0], ["tank", 2, 4, 0], ["tank", 7, 3, 1]]),
    tale1: duel("Marlow's meadow", "Small", ["mm.f..fo.f.mm", "m.C..f..f...m", ".F.f..c...Vf.", ".H======f..B.", "....=m.m===.=", ".C..=m..m.=X.", "...f.=.f.....", ".f...=.....f.", "m..f..c..f..m", "mm.fo....f.mm"],
      [["rifle", 2, 3, 0], ["rifle", 2, 5, 0], ["tank", 3, 4, 0], ["scout", 3, 2, 0], ["rifle", 9, 3, 1], ["rifle", 9, 5, 1], ["scout", 10, 6, 1]]),
    tale2: duel("Pudding Town", "Small. A busy town in the middle", ["f..m..f..m...f", ".C.f.......fV.", ".F...====..B..", "f====c.c=..=f.", ".H..c...c===X.", "......o.......", ".C..c...c...V.", ".F...c.c....f.", "m...f...f...m.", ".f.m.....m.f.."],
      [["rifle", 2, 3, 0], ["rifle", 3, 4, 0], ["rifle", 2, 5, 0], ["breacher", 3, 5, 0], ["rifle", 10, 3, 1], ["rifle", 10, 5, 1], ["tank", 11, 4, 1], ["scout", 11, 5, 1], ["breacher", 11, 3, 1]], { late: [0, 6000] }),
    tale3: duel("Castle Rumble", "Small. Two roads to a well-defended castle", ["mmf..f..mm..fmm", "m.C...f....c..m", ".F..f....f..V..", ".=.....f....B..", "H===========X.f", ".=.f..m........", ".C=..mm.....V..", ".F=....f...f...", "f..==......c..m", "mf.o=.f..f..fmm"],
      [["tank", 2, 3, 0], ["tank", 2, 5, 0], ["scout", 3, 4, 0], ["rifle", 1, 3, 0], ["rifle", 1, 5, 0], ["howitzer", 11, 5, 1], ["howitzer", 11, 2, 1], ["rifle", 10, 3, 1], ["rifle", 9, 6, 1], ["tank", 10, 4, 1]]),
    tale4: duel("Whispering Woods", "Small. Mostly trees", ["fff.f.mff.fffff", "f.C.ff.f.ff.V.f", ".F.ff===ff..B..", ".H===ff======X.", "f.A=f.c.ff.=R.f", "ff.=.ff...f=.ff", "f.f.=..f...=f.f", ".C.f=.ff.f=.V..", "f.ff.c.ff.c.f..", "ff.f.ffm.fff.ff"],
      [["rifle", 2, 3, 0], ["rifle", 3, 5, 0], ["tank", 3, 3, 0], ["flak", 2, 2, 0], ["rifle", 11, 2, 1], ["rifle", 11, 5, 1], ["scout", 11, 3, 1]], { late: [2000, 6000] }),
    tale5: duel("Soggy Sound", "Medium. A wide bay with a bridge to the north", ["mf...f.....f..fm", "m.o.===bb===.c.m", "f...=fssss.f==.f", "...=hssssssh.==.", ".C.=sssssssss.V=", ".F=ssss.fsssss=B", "H===Psshc.hssN=X", "..=hssss.fssss=.", ".C.=sssssssss==V", "f..=.hsssssh=...", "mf..c.sssss.c..f", "mmf...ssss....fm"],
      [["rifle", 2, 5, 0], ["rifle", 2, 7, 0], ["tank", 2, 4, 0], ["lander", 5, 6, 0], ["battleship", 4, 5, 0], ["rifle", 13, 4, 1], ["rifle", 13, 9, 1], ["tank", 14, 4, 1], ["cruiser", 12, 6, 1]]),
    tale6: duel("Frostbite Hill", "Small. Snow, all day, every day", ["mmf.mm..f.mm.fm", "m.C..f.m....V.m", ".F.f...m==f..B.", ".H======c====X.", "..A.f=m..f..R..", "f....=.m......f", ".C..f.=..f..V..", ".f.c.=f...c..f.", "m..m.o..m.f..mm", "mmm..f.mm..fmmm"],
      [["rifle", 2, 3, 0], ["rifle", 3, 5, 0], ["tank", 3, 4, 0], ["scout", 2, 2, 0], ["rifle", 12, 3, 1], ["rifle", 11, 5, 1], ["tank", 11, 4, 1], ["gunship", 12, 5, 1]], { snow: 1, late: [3000, 3000] }),
    tale7: duel("Elbow Pass", "Small. Two narrow ways through the mountains", ["mmmmmmmmmmmmmmm", "mC.f.mmm.f..Vmm", "m.F...mf...B..m", ".H==========X.m", "m.=.m....m..=Bm", "mf=.mm.fmm.=f.m", "m.=.fmmmmf..=.m", "mC=...mm....V.m", "m.F........c..m", "mf.c.m..m.f..mm", "mmmmmmmmmmmmmmm"],
      [["howitzer", 3, 3, 0], ["howitzer", 4, 8, 0], ["rifle", 4, 2, 0], ["rifle", 3, 7, 0], ["tank", 5, 3, 0], ["tank", 4, 7, 0], ["tank", 10, 3, 1], ["rifle", 9, 2, 1], ["rifle", 9, 8, 1], ["scout", 11, 4, 1]], { late: [1000, 4000] }),
  });
  const crew = (id) => { const m = MAPS[id]; return m.sides ? m.sides.length : m.third ? 3 : m.quarter ? 4 : 2; }; // how many play on this map
  const TER = {
    ".": { n: "Plain", d: 1 }, f: { n: "Forest", d: 2 }, m: { n: "Mountain", d: 4 }, "=": { n: "Road", d: 0 },
    r: { n: "River", d: 0 }, b: { n: "Bridge", d: 0 }, H: { n: "Castle", d: 4, p: 1 }, F: { n: "Barracks", d: 3, p: 1 },
    A: { n: "Roost", d: 3, p: 1 }, C: { n: "Village", d: 3, p: 1 },
    P: { n: "Harbor", d: 3, p: 1 }, s: { n: "Sea", d: 0 }, h: { n: "Beach", d: 0 }, 
    v: { n: "Volcano", d: 4 }, x: { n: "Trail", d: 0 }, l: { n: "Lava", d: 0 }, G: { n: "Dragon's gold", d: 0 }, k: { n: "Burning rock", d: 0 }, K: { n: "Burning rock", d: 0 }, e: { n: "Fire", d: 0 }, w: { n: "Burning woods", d: 2 }, // the volcano: slopes are like mountains, trails like roads, lava and rocks stop everything but flyers
    " ": { n: "", d: 0 }, // a blank is off the board: nothing can go there
  };
  const COST = {
    foot: { ".": 1, f: 1, m: 2, "=": 1, r: 2, b: 1, h: 1, v: 2, x: 1, G: 1, e: 1, w: 1 }, boot: { ".": 1, f: 1, m: 1, "=": 1, r: 1, b: 1, h: 1, v: 1, x: 1, G: 1, e: 1, w: 1 },
    wheel: { ".": 2, f: 3, "=": 1, b: 1, h: 2, x: 1, G: 1, e: 2, w: 3 }, tread: { ".": 1, f: 2, "=": 1, b: 1, h: 1, x: 1, G: 1, e: 1, w: 2 },
    air: { ".": 1, f: 1, m: 1, "=": 1, r: 1, b: 1, s: 1, h: 1, v: 1, x: 1, l: 1, G: 1, k: 1, K: 1, e: 1, w: 1 },
    ship: { s: 1 }, barge: { s: 1, h: 1 }, // both also use ports; only the lander can beach
  };
  // What changes in bad weather, as in Advance Wars 2. all: every tile, buildings too. Snow: foot soldiers and heavy units bog down off the roads, flyers and ships go half as far.
  const WEATHER = {
    snow: { foot: { ".": 2, f: 2, m: 4, v: 4, e: 2, w: 2 }, boot: { m: 2, v: 2 }, tread: { ".": 2, e: 2 }, wheel: { ".": 3, e: 3 }, air: { all: 2 }, ship: { s: 2, P: 2 }, barge: { s: 2, P: 2 } },
    rain: { tread: { ".": 2, f: 3, e: 2, w: 3 }, wheel: { ".": 3, f: 4, e: 3, w: 4 } },
  };
  const ORDER = ["rifle", "breacher", "scout", "tank", "heavy", "paladin", "howitzer", "launcher", "missile", "flak", "gunship", "fighter", "bomber", "hauler", "lifter", "lander", "cruiser", "battleship", "sub", "lord", "orc", "troll", "mage"]; // new kinds go on the end: damage tables follow this order
  const CLASS = { rifle: "foot", breacher: "foot", scout: "ground", tank: "ground", heavy: "ground", paladin: "ground", howitzer: "ground", launcher: "ground", missile: "ground", flak: "ground", gunship: "light", fighter: "big", bomber: "big", hauler: "ground", lifter: "light", lander: "ship", cruiser: "ship", battleship: "ship", sub: "serpent", lord: "ground", orc: "foot", troll: "ground", mage: "foot" };
  // Prices and damage were tuned by playing thousands of computer-only games; test again after changing them.
  // dmg: percent damage at full strength against each kind, in ORDER
  // use: what the unit is meant to attack; can: what else it can attack. Anything in neither has damage 0.
  const U = {
    rifle: { n: "Footmen", c: 1000, m: 3, t: "foot", tip: "Capture buildings. Cheap and vital.", use: "foot", can: "ground light", dmg: [55, 45, 12, 6, 2, 2, 15, 22, 22, 6, 8, 0, 0, 14, 8, 0, 0, 0, 0] },
    breacher: { n: "Archers", c: 3000, m: 2, t: "boot", arc: 2, tip: "Shoot 2 tiles standing still, 1 after moving, and 1 further from a mountain. Slow. Capture buildings, and stop cavalry.", use: "foot ground", can: "light", dmg: [28, 25, 34, 30, 4, 2, 22, 48, 48, 20, 9, 0, 0, 45, 18, 0, 0, 0, 0] },
    scout: { n: "Scout rider", c: 4000, m: 8, t: "wheel", tip: "Fast on roads. Runs down foot soldiers.", use: "foot", can: "ground light", dmg: [78, 72, 45, 7, 2, 2, 65, 75, 60, 6, 12, 0, 0, 45, 14, 0, 0, 0, 0] },
    tank: { n: "Knight", c: 7000, m: 6, t: "tread", tip: "The all-round fighter.", use: "foot ground", can: "light ship serpent", dmg: [75, 70, 82, 55, 18, 15, 68, 80, 80, 62, 12, 0, 0, 75, 12, 12, 10, 5, 10] },
    heavy: { n: "Champion", c: 16000, m: 5, t: "tread", tip: "Beats anything on the ground.", use: "foot ground", can: "light ship serpent", dmg: [100, 92, 100, 82, 55, 45, 100, 100, 100, 100, 25, 0, 0, 100, 28, 35, 30, 15, 30] },
    paladin: { n: "Paladin", c: 22000, m: 6, t: "tread", tip: "The mightiest and fastest heavy cavalry. Costly.", use: "foot ground", can: "light ship serpent", dmg: [115, 108, 115, 100, 72, 55, 112, 115, 115, 110, 30, 0, 0, 115, 35, 40, 30, 18, 35] },
    howitzer: { n: "Catapult", c: 6000, m: 5, t: "tread", r: [2, 3], tip: "Fires 2 to 3 tiles. Move or fire, not both.", use: "foot ground ship serpent", can: "", dmg: [80, 75, 70, 58, 42, 38, 72, 78, 78, 72, 0, 0, 0, 70, 0, 55, 45, 40, 50] },
    launcher: { n: "Trebuchet", c: 12000, m: 5, t: "wheel", r: [3, 5], tip: "Fires 3 to 5 tiles. Move or fire, not both.", use: "foot ground ship serpent", can: "", dmg: [95, 88, 90, 85, 65, 58, 82, 85, 85, 85, 0, 0, 0, 80, 0, 60, 55, 50, 60] },
    missile: { n: "Bolt thrower", c: 12000, m: 5, t: "wheel", r: [3, 5], tip: "Fires 3 to 5 tiles at flyers only. Move or fire, not both.", use: "light big", can: "", dmg: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 115, 100, 100, 0, 115, 0, 0, 0, 0] },
    flak: { n: "Crossbow cart", c: 8000, m: 6, t: "tread", tip: "Brings down flyers and mows down foot soldiers.", use: "foot light big", can: "ground", dmg: [95, 92, 58, 24, 10, 8, 48, 52, 52, 45, 110, 66, 75, 50, 110, 0, 0, 0, 0] },
    gunship: { n: "Griffin", c: 9000, m: 5, t: "air", tip: "Flies over anything. Fears crossbow carts.", use: "foot ground light", can: "ship serpent", dmg: [72, 70, 58, 52, 22, 20, 62, 65, 65, 25, 65, 0, 0, 65, 90, 30, 30, 25, 25] },
    fighter: { n: "War eagle", c: 14000, m: 6, t: "air", tip: "Only fights flyers, and wins. A Wizard can ride it and strike the ground too.", use: "light big", can: "", dmg: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 100, 55, 100, 0, 100, 0, 0, 0, 0] },
    bomber: { n: "Dragon", c: 20000, m: 6, t: "air", tip: "Burns down ground units.", use: "foot ground", can: "ship serpent", dmg: [110, 110, 105, 102, 92, 85, 105, 105, 105, 95, 0, 0, 0, 105, 0, 95, 70, 75, 85] },
    // hold: what a transport carries. n units; foot: infantry only; fly: Griffins and Pegasi only
    hauler: { n: "Wagon", c: 5000, m: 6, t: "tread", hold: { n: 2, foot: 1 }, tip: "Carries two Footmen, Archers or Wizards by road. Unarmed.", use: "", can: "", dmg: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
    lifter: { n: "Pegasus", c: 5000, m: 6, t: "air", hold: { n: 1, foot: 1 }, tip: "Flies Footmen, Archers or a Wizard anywhere. Unarmed.", use: "", can: "", dmg: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
    lander: { n: "Longship", c: 12000, m: 6, t: "barge", hold: { n: 2 }, tip: "Carries two ground units. Loads at beaches and harbors. Unarmed.", use: "", can: "", dmg: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
    cruiser: { n: "Ballista ship", c: 13000, m: 6, t: "ship", hold: { n: 2, fly: 1 }, tip: "Hunts flyers and sea serpents. Carries two Griffins or Pegasi.", use: "light big serpent", can: "", dmg: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 115, 65, 75, 0, 115, 0, 0, 0, 90] },
    battleship: { n: "Siege ship", c: 19000, m: 5, t: "ship", r: [2, 6], tip: "Fires 2 to 6 tiles, inland too. Move or fire, not both.", use: "foot ground", can: "ship serpent", dmg: [95, 90, 90, 80, 55, 52, 80, 85, 85, 85, 0, 0, 0, 90, 0, 95, 90, 50, 90] },
    sub: { n: "Sea serpent", c: 14000, m: 5, t: "ship", tip: "Unseen until an enemy is next to it. Sinks ships only.", use: "ship serpent", can: "", dmg: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 95, 25, 60, 55] },
    // Hits every kind it can reach equally. Damage dealt to it is worked out below: the same as to Archers. Can't capture.
    mage: { n: "Wizard", c: 9000, m: 4, t: "foot", tip: "Hits 1 to 2 tiles away, even after moving, for about 5 damage. Can ride a War eagle.", use: "foot ground light", can: "", dmg: [50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 0, 0, 50, 50, 0, 0, 0, 0] },
  };
  // The commander as a piece on the map (optional). Fights like a Knight, in better armor. Can't be recruited: see homecoming.
  // They can also ride a Dragon. After it attacks, the rider strikes too, with a Knight's strength: u.a2 marks that second attack as still to come.
  U.bomber.hold = { n: 1, lord: 1 };
  // A Wizard can ride a War eagle: the eagle still fights flyers next to it, the Wizard strikes the ground up to 2 tiles away. A fight in the air leaves the Wizard's strike to come (u.a2); a strike on the ground ends the move.
  U.fighter.hold = { n: 1, mage: 1 };
  const ARMOR = 0.7; // share of damage that gets through a commander's armor
  U.lord = { ...U.tank, n: "Hero", tip: "Hits as hard as a Knight, or half as hard from 2 tiles away. Armor cuts the damage they take by 30%. Your hero's bonus and power only work while they stand." };
  // Neutral guards (optional): monsters on unowned buildings, side -1. Orcs are Footmen and Trolls are Knights, each with 10% more attack and defense.
  const WATCH = 2, MIGHT = 1.1, HIDE = { orc: MIGHT, troll: MIGHT }; // how close to its building a guard strikes; its defense compared with Footmen or a Knight
  U.orc = { ...U.rifle, n: "Orcs", tip: "They guard a building until beaten, then join the winner at full strength. They work like Footmen with 10% more attack and defense." };
  U.troll = { ...U.tank, n: "Troll", tip: "It guards a building until beaten, then joins the winner at full strength. It works like a Knight with 10% more attack and defense, so it can't capture." };
  for (const k of ORDER) { const d = U[k].dmg, at = (q) => d[ORDER.indexOf(q)]; U[k].dmg = [...d.slice(0, 19), at("tank"), at("rifle"), at("tank"), at("breacher")]; }
  for (const k of ["orc", "troll"]) U[k].dmg = U[k].dmg.map((n) => Math.round(n * MIGHT));
  // Bonuses and powers mirror eleven Advance Wars 2 commanders: Andy, Max, Grit, Sami, Hachi, Olaf, Eagle, Drake, Sonja, Adder and a toned-down Sturm. reg, sup: what the two powers cost; tuned by playing them all against each other. on: when they can be picked.
  // The keys are older names, kept so saved games still open: oriel is now the Stone Mage, hakon the Frost Giant, rhys Falcon, wren the Lady of the Woods, varr Elowen and malgrin the Ember Mage.
  const CO = {
    marlow: { n: "Lord Marlow", a: "Even at everything. No weak spots.", pn: "Second wind", p: "All your units recover 2 strength.", sn: "Rally the realm", sp: "All your units recover 5 strength, hit 20% harder and move 1 further.", reg: 30000, sup: 60000 },
    vance: { n: "Sir Vance", a: "Close-combat units hit 20% harder. Ranged units hit 10% softer and reach 1 tile less.", pn: "Full gallop", p: "Close-combat units hit another 20% harder and move 1 further.", sn: "Thunder charge", sp: "Close-combat units hit another 40% harder and move 2 further.", reg: 15000, sup: 30000 },
    oriel: { n: "The Stone Mage", a: "Ranged units hit 20% harder and reach 1 tile further. Close-combat units hit 20% softer.", pn: "Hurl", p: "Ranged units hit another 30% harder and reach 1 more tile.", sn: "Rain of stone", sp: "Ranged units hit another 30% harder and reach 2 more tiles.", reg: 15000, sup: 30000 },
    bex: { n: "Captain Bex", a: "Footmen and Archers hit 30% harder and capture 50% faster. Transports move 1 further. Close-combat units hit 10% softer.", pn: "Forced march", p: "Footmen and Archers hit another 20% harder and move 1 further.", sn: "Storm the walls", sp: "Footmen and Archers hit another 50% harder, move 2 further and capture any building at once, castles too.", reg: 15000, sup: 40000 },
    tobin: { n: "Tobin", a: "Every unit costs 10% less.", pn: "Haggle", p: "Every unit is half price this turn.", sn: "Open market", sp: "Every unit is half price this turn, and your houses can recruit ground units.", reg: 30000, sup: 60000 },
    hakon: { n: "Frost Giant", a: "Snow never slows his units.", pn: "Blizzard", p: "Snow falls until your next turn. It slows every rival off the roads, and halves how far flyers and ships go.", sn: "Winter's fury", sp: "Every enemy unit loses 2 strength, though none fall, and snow falls for 2 rounds.", reg: 20000, sup: 45000 },
    rhys: { n: "Falcon", a: "Flyers hit 15% harder and take 10% less damage. Ships hit 30% softer.", pn: "Wild hunt", p: "Flyers hit another 15% harder and take another 20% less damage.", sn: "Second flight", sp: "Every unit that has already acted can act again, except those on foot. Flyers hit another 15% harder and take another 20% less damage.", reg: 15000, sup: 45000, on: "maps with a roost" },
    thorne: { n: "Admiral Thorne", a: "Ships move 1 further and take 10% less damage. Flyers hit 30% softer.", pn: "Tidal wave", p: "Every enemy unit loses 1 strength, though none fall.", sn: "Tempest", sp: "Every enemy unit loses 2 strength, though none fall. Rain slows their mounted and wheeled units off the roads, and they see 1 less in fog, until your next turn.", reg: 30000, sup: 45000, on: "maps with a harbor" },
    wren: { n: "Lady of the Woods", a: "Her units see 1 further and hit back 50% harder, and rivals can't see their strength. Their attacks can roll low as well as high.", pn: "Keen eyes", p: "Her units see another 1 further, and into forests, until your next turn.", sn: "Riposte", sp: "Her units see another 1 further, and into forests. Until your next turn they strike first whenever they're attacked and can hit back.", reg: 15000, sup: 25000, on: "with fog of war" },
    varr: { n: "Elowen", a: "No strong or weak spots, but her powers come cheap.", pn: "Light step", p: "All your units move 1 further.", sn: "Wild run", sp: "All your units move 2 further.", reg: 10000, sup: 20000 },
    malgrin: { n: "The Ember Mage", a: "All his units hit 5% harder.", pn: "Falling star", p: "Pick one enemy unit you can see. It loses 2 strength, though it won't fall.", sn: "Meteor", sp: "Once per game, pick a tile. Every unit on it and the 6 around it loses 8 strength, yours too, though none fall.", reg: 20000, sup: 50000, once: 1 },
  };
  // Who a bonus covers. Ranged: units that can't move and fire. Close combat: every other armed unit except foot soldiers, flyers and ships included.
  // A Wizard hits from 1 or 2 tiles, on foot or in the saddle, so each attack of his counts as whichever it is.
  const ranged = (k) => !!U[k].r, melee = (k) => armed(k) && !ranged(k) && !onFoot(k) && k !== "lord";
  const fits = (map, c, fog = true) => (c === "wren" ? fog : c === "rhys" ? skies(map) : c === "thorne" ? naval(map) : true); // can this commander be picked for this map
  const price = (s, o, k) => (coOf(s, o) === "tobin" ? U[k].c * (s.pow[o] ? 0.5 : 0.9) : U[k].c);
  const shop = (s, o, i) => { const t = grid(s.map).t[i]; return s.own[i] !== o ? null : "FAP".includes(t) ? t : t === "C" && coOf(s, o) === "tobin" && s.pow[o] === 2 ? "F" : null; }; // what kind of units tile i recruits for side o right now
  // The keys (rifle, tank...) are older names kept so saved games still open; n is what players see.
  // How many tiles each unit sees in fog of war. Footmen, Archers, Orcs and Wizards on a mountain see 2 further.
  const SIGHT = { rifle: 2, breacher: 2, scout: 5, tank: 3, heavy: 1, paladin: 1, howitzer: 1, launcher: 1, missile: 5, flak: 2, gunship: 3, fighter: 2, bomber: 2, hauler: 1, lifter: 2, lander: 1, cruiser: 3, battleship: 2, sub: 4, lord: 3, orc: 2, troll: 3, mage: 3 };
  const GRID = "hex-1", gridId = (m) => GRID + ((MAPS[m] && MAPS[m].ver) || ""); // give a map a new ver when its shape changes; // change this whenever a map changes shape: games saved on the old map can't be opened
  const REV = "hex-31"; // change this whenever rules, prices or damage change: old turn logs are then dropped, not replayed wrongly
  const MAXU = 40;
  const need = (s, o) => (s.co[o] ? CO[s.co[o]].sup : 15000), needReg = (s, o) => CO[s.co[o]].reg; // a full bar, for the Super Power, and the mark on it for the regular one
  const capNeed = (t) => (t === "H" ? 30 : 20); // points to capture: 30 for a castle, 20 for anything else
  // The six tiles around (x,y), clockwise from the right: right, lower right, lower left, left, upper left, upper right
  const around = (x, y) => { const o = y & 1; return [[x + 1, y], [x + o, y + 1], [x + o - 1, y + 1], [x - 1, y], [x + o - 1, y - 1], [x + o, y - 1]]; };
  const dist = (x, y, X, Y) => { const dy = Y - y, dq = X - (Y >> 1) - x + (y >> 1); return Math.max(Math.abs(dy), Math.abs(dq), Math.abs(dq + dy)); };
  const sea = (k) => U[k].t === "ship" || U[k].t === "barge", land = (k) => !sea(k) && U[k].t !== "air";
  const home = (k) => (k === "lord" || k === "orc" || k === "troll" ? null : sea(k) ? "P" : U[k].t === "air" ? "A" : "F"); // where it is built
  const naval = (map) => grid(map).t.includes("P"), skies = (map) => grid(map).t.includes("A"); // are there ships, are there flyers
  const offered = (map, k) => (naval(map) || !sea(k)) && (skies(map) || (home(k) !== "A" && k !== "missile" && k !== "cruiser")); // what can be recruited here: without flyers, their hunters are left out too
  const veiled = (s) => s.fog || s.sub; // can anything be hidden in this game? fog, or submarines
  // Can carrier c take unit u aboard?
  const takes = (c, u) => { const h = U[c.k].hold; return !!h && c.id !== u.id && (h.lord ? u.k === "lord" : h.mage ? u.k === "mage" : h.fly ? CLASS[u.k] === "light" : land(u.k) && (!h.foot || onFoot(u.k))) && !(u.cargo && u.cargo.length) && (c.cargo || []).length < h.n; };
  const tally = (s, o) => s.units.reduce((n, u) => n + (u.o === o ? 1 + (u.cargo || []).length : 0), 0);
  const armed = (k) => U[k].dmg.some((n) => n > 0), ferry = (k) => !!U[k].hold && !armed(k);
  const foot = (k) => k === "rifle" || k === "breacher" || k === "orc"; // can capture
  const onFoot = (k) => foot(k) || k === "mage";
  const hp10 = (u) => Math.ceil(u.hp / 10);
  const high = (t) => t === "m" || t === "v"; // foot soldiers see and shoot further from up here
  const cache = {};

  function grid(id) {
    if (cache[id]) return cache[id];
    const m = MAPS[id], n = crew(id), t = [], own = []; let w, h, img;
    // img(seat, x, y): where a tile of the drawn part lands for that seat. Seats go clockwise; seat 0 is at the bottom.
    if (m.full) { w = m.full[0].length; h = m.full.length; img = (o, x, y) => [x, y]; }
    else if (n === 2) { const rows = m.half; w = rows[0].length; h = rows.length * 2; img = (o, x, y) => (o ? [x, y] : [w - 1 - x, h - 1 - y]); }
    else if (n === 3) { const R = m.third.length - 1; w = h = 2 * R + 1; img = (o, x, y) => { let q = x + 1, r = y - R, z = -q - r; for (let k = 2 - o; k > 0; k--) [q, r, z] = [r, z, q]; const Y = r + R; return [q + (r - (Y & 1)) / 2 + R + (R & 1) / 2, Y]; }; }
    else if (n === 4) { w = m.quarter[0].length * 2 - 1; h = m.quarter.length * 2 - 1; img = (o, x, y) => [o === 2 || o === 3 ? w - 1 - (y & 1) - x : x, o === 0 || o === 3 ? h - 1 - y : y]; }
    for (let i = 0; i < w * h; i++) { t.push(" "); own.push(null); }
    const set = (x, y, c, o) => { const mine = "HFACP".includes(c), i = y * w + x; t[i] = mine ? c : ({ o: "F", a: "A", c: "C", p: "P" })[c] || c; own[i] = mine ? o : TER[t[i]].p ? -1 : null; };
    if (m.full) { m.full.forEach((row, y) => [...row].forEach((c, x) => set(x, y, c, -1))); m.sides.forEach((q, o) => Object.entries(q).forEach(([c, l]) => l.forEach(([x, y]) => set(x, y, c, o)))); }
    else for (let o = 0; o < n; o++) (m.half || m.third || m.quarter).forEach((row, y) => [...row].forEach((c, x) => set(...img(o, x, y), c, o)));
    if (m.mid) set((w - 1) / 2, (h - 1) / 2, m.mid, 0);
    return (cache[id] = { w, h, t, own, n, img, snow: !!m.snow, deck: !!m.deck, peak: !!m.peak, volc: !!m.volc, flip: !!m.flip, wild: !!m.wild });
  }
  // Every seat's copy of a list like start or guards: [kind, x, y, seat], each tile once
  const copies = (map, list) => { const g = grid(map), seen = new Set(); if (MAPS[map].full) return list.map(([k, x, y, o]) => [k, x, y, o ?? -1]); return list.flatMap(([k, x, y]) => [...Array(g.n).keys()].reverse().map((o) => [k, ...g.img(o, x, y), o])).filter(([, x, y]) => !seen.has(x + "," + y) && seen.add(x + "," + y)); };
  // ---- Sides. With 3 or 4 players a beaten side is out and the rest play on. s.out[side]: it is out.
  // s.team[side], if there are teams: partners share what they see, walk through each other and can't be attacked.
  const TEAM = { team: [0, 1, 1, 0], order: [0, 1, 3, 2] }; // partners sit side by side, and turns alternate between the teams. Games saved before there was an order go 1, 2, 2, 1
  const PURSE = [4000, 5000, 6000, 5000]; // with teams: gold in hand on each seat's first turn, that day's income included. Seats 0, 3, 1, 2 are players 1, 2, 3, 4
  const foe = (s, a, b) => a !== b && !(s.team && a >= 0 && b >= 0 && s.team[a] === s.team[b]);
  const sides = (s) => [...s.co.keys()], alive = (s, o) => !(s.out && s.out[o]), left = (s) => sides(s).filter((o) => alive(s, o));
  function knock(s, o, by, why, ev) { // by: who gets its buildings, or -1 for nobody
    if (s.co.length === 2) return finish(s, 1 - o, why);
    (s.out = s.out || sides(s).map(() => 0))[o] = 1; if (s.lead) s.down[o] = 0;
    s.units = s.units.filter((u) => u.o !== o); for (const q of [s.own, ...(s.known || [])]) q.forEach((v, i) => { if (v === o) q[i] = by; });
    ev.push({ e: "out", o, by, why }); const l = left(s); if (!l.some((q) => foe(s, q, l[0]))) finish(s, l[0], why);
  }

  // ---- Commanders on the map. s.lead: this game has them. s.down[side]: that side's turns until a fallen commander is back.
  const led = (s, o) => !s.lead || s.units.some((u) => u.o === o && (u.k === "lord" || (u.cargo || []).some((q) => q.k === "lord")));
  const coOf = (s, o) => (led(s, o) ? s.co[o] : null); // whose bonus this side has right now
  function homecoming(s, o) { // appears on the castle, or as near to it as there is room
    const g = grid(s.map), hq = g.t.findIndex((t, i) => t === "H" && g.own[i] === o), D = (i) => dist(i % g.w, Math.floor(i / g.w), hq % g.w, Math.floor(hq / g.w));
    const i = [...g.t.keys()].filter((q) => D(q) <= 3 && stepCost("lord", g.t[q]) < 99 && !at(s, q % g.w, Math.floor(q / g.w))).sort((a, b) => D(a) - D(b) || (o ? a - b : b - a))[0];
    if (i === undefined) return null;
    const u = { id: s.nid++, k: "lord", o, x: i % g.w, y: Math.floor(i / g.w), hp: 100, d: 0 }; s.units.push(u); return u;
  }

  // Guards strike at the end of a turn: anyone of side o within WATCH tiles of their building. They move only to attack, and never go back. The wild Dragon does fly back to its gold.
  function guards(s, o, ev) {
    const g = grid(s.map);
    for (const u of s.units.filter((q) => q.o === -1)) {
      let best = null; const r = reach(s, u);
      for (const v of s.units) {
        if (v.o !== o || v.k === "sub" || !base(u, v) || dist(v.x, v.y, u.hx, u.hy) > WATCH) continue;
        for (const [i, q] of r) {
          const x = i % g.w, y = Math.floor(i / g.w), b = at(s, x, y); if ((b && b !== u) || dist(x, y, v.x, v.y) !== 1) continue;
          const f = forecast(s, u, x, y, v), n = (f.lo + f.hi) * U[v.k].c / 100 + (f.kill ? 500 : 0) + TER[g.t[i]].d * 10 - q.c;
          if (!best || n > best.n) best = { n, v, x, y, i };
        }
      }
      if (!best) continue;
      if (best.x !== u.x || best.y !== u.y) { ev.push({ e: "move", u: u.id, k: u.k, o: -1, path: pathTo(s, u, r, best.x, best.y) }); u.x = best.x; u.y = best.y; }
      fight(s, u, best.v, ev);
      if (lair(u) && s.units.includes(u) && (u.x !== u.hx || u.y !== u.hy)) { const q = reach(s, u), i = u.hy * g.w + u.hx; if (q.has(i) && !at(s, u.hx, u.hy)) { ev.push({ e: "move", u: u.id, k: u.k, o: -1, path: pathTo(s, u, q, u.hx, u.hy) }); u.x = u.hx; u.y = u.hy; } }
      settle(s, ev); if (s.win !== null) return;
    }
  }
  // After any fighting: drop broken captures, notice fallen commanders and see whether a side is wiped out
  function settle(s, ev) {
    for (const j of Object.keys(s.caps)) { const q = byId(s, s.caps[j].u); if (!q || idx(s, q.x, q.y) !== +j) delete s.caps[j]; }
    if (s.lead) for (const o of left(s)) if (!s.down[o] && !led(s, o)) { s.down[o] = 3; tick(s, o, "fell"); ev.push({ e: "fell", o }); }
    for (const o of left(s)) if (s.win === null && !s.units.some((q) => q.o === o)) knock(s, o, -1, "rout", ev);
  }

  const LATE = { 2: [0, 3000], 3: [0, 2000, 4000], 4: [0, 1000, 2000, 3000] };
  function newGame(map, cos, seed, fog, lead, wild, teams) {
    const g = grid(map), s = {
      v: 1, n: 0, map, co: cos, seed: seed >>> 0, own: g.own.slice(), caps: {}, units: [], nid: 1,
      funds: cos.map(() => 0), meter: cos.map(() => 0), pow: cos.map(() => 0), turn: 0, day: 1, win: null, why: "",
    };
    for (const [k, x, y, o] of copies(map, MAPS[map].start)) s.units.push({ id: s.nid++, k, o, x, y, hp: 100, d: 0 });
    if (teams && g.n === 4) Object.assign(s, { team: TEAM.team.slice(), order: TEAM.order.slice() });
    s.funds = LATE[g.n].slice(); if (MAPS[map].late) { const l = MAPS[map].late; s.funds = Array.isArray(l) ? l.slice() : [0, l]; } // same units and income for all; later players get a little extra gold for waiting
    if (s.order) s.funds = PURSE.map((v, o) => v - props(s, o) * 1000);
    if (lead) { s.lead = 1; s.down = cos.map(() => 0); for (const o of sides(s).reverse()) homecoming(s, o); }
    if (wild) { s.wild = 1; for (const [k, x, y] of copies(map, MAPS[map].guards)) s.units.push({ id: s.nid++, k, o: -1, x, y, hx: x, hy: y, hp: 100, d: 0 }); }
    s.t = cos.map(() => ({ buy: {}, bad: {}, prop: [] }));
    income(s);
    if (fog) s.fog = 1;
    if (naval(map)) s.sub = 1;
    if (veiled(s)) { s.seen = ""; s.spot = []; s.known = cos.map(() => g.own.slice()); look(s); }
    return s;
  }
  const at = (s, x, y) => s.units.find((u) => u.x === x && u.y === y);
  const byId = (s, id) => s.units.find((u) => u.id === id);
  const idx = (s, x, y) => y * grid(s.map).w + x;
  const inside = (g, x, y) => x >= 0 && y >= 0 && x < g.w && y < g.h;
  // The weather side o moves in. s.snow: {o, n}, snow called down by side o on its rivals, for n more of its rounds. It never slows Hakon. A Super Power of Thorne's rains on his rivals
  const SNOW = [0, 1, 2]; // rounds of snow from the regular power and the Super Power
  const snowing = (s) => grid(s.map).snow || !!s.snow;
  const storm = (s, o, co, big) => s.co.some((c, q) => c === co && s.pow[q] >= big && foe(s, q, o) && (led(s, q) || (s.sure && s.sure[q]))); // sure: a storm under way whose commander is out of sight, for the Hard computer's plans
  const weather = (s, o) => (grid(s.map).snow || (s.snow && foe(s, s.snow.o, o)) ? (coOf(s, o) === "hakon" ? null : "snow") : storm(s, o, "thorne", 2) ? "rain" : null);
  const stepIn = (w, k, t) => { const c = w && WEATHER[w][U[k].t], base = stepCost(k, t); return !c || base >= 99 ? base : c.all || c[t] || base; };
  const stepCost = (k, t) => (TER[t].p ? (sea(k) && t !== "P" ? 99 : 1) : COST[U[k].t][t] || 99);
  const props = (s, o) => s.own.filter((v) => v === o).length;

  // ---- Fog of war. s.seen: tiles the side to move has seen this turn. s.spot: enemy ids it has spotted this turn.
  // s.known[side]: who that side last saw owning each building.
  function sight(s, o) { // tiles this side sees right now
    const g = grid(s.map), out = new Set(), wet = (weather(s, o) === "rain" ? 1 : 0) - (coOf(s, o) === "wren" ? 1 + (s.pow[o] ? 1 : 0) : 0); if (!s.fog) return new Set(g.t.keys());
    const add = (x, y, r) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dist(x, y, x + dx, y + dy) <= r && inside(g, x + dx, y + dy)) out.add((y + dy) * g.w + x + dx); };
    s.units.forEach((u) => { if (!foe(s, u.o, o)) add(u.x, u.y, Math.max(1, SIGHT[u.k] - wet) + (onFoot(u.k) && high(g.t[u.y * g.w + u.x]) ? 2 : 0)); });
    s.own.forEach((v, i) => { if (v !== null && !foe(s, v, o)) add(i % g.w, Math.floor(i / g.w), 1); });
    return out;
  }
  const seenTiles = (s, o) => (o === s.turn ? new Set([...s.seen].flatMap((c, i) => (c === "1" ? [i] : []))) : sight(s, o));
  // Forest counts as checked only from right next to it (or inside it). s.near keeps what was checked earlier this turn.
  const xray = (s, o) => coOf(s, o) === "wren" && s.pow[o] > 0; // sees who is in the forests
  const probe = (u) => (u.k === "mage" ? 3 : 1); // how far a unit can tell who is in a forest
  const checked = (s, o, i) => { const g = grid(s.map); return g.t[i] !== "f" || xray(s, o) || s.units.some((u) => !foe(s, u.o, o) && dist(u.x, u.y, i % g.w, Math.floor(i / g.w)) <= probe(u)); };
  // Tiles to draw without fog: in sight, and nothing could be hiding there
  const clearTiles = (s, o) => new Set([...seenTiles(s, o)].filter((i) => (o === s.turn && (s.near || "")[i] === "1") || checked(s, o, i)));
  // Would side o notice a unit of kind k standing here? Forest hides ground units from all but their neighbours.
  function notices(s, x, y, k, o, tiles) {
    const g = grid(s.map), i = y * g.w + x;
    return tiles.has(i) && (k !== "sub" && (!s.fog || g.t[i] !== "f" || U[k].t === "air" || xray(s, o)) || s.units.some((u) => !foe(s, u.o, o) && (dist(u.x, u.y, x, y) === 1 || (k !== "sub" && dist(u.x, u.y, x, y) <= probe(u)))));
  }
  function sees(s, u, o) {
    if (!veiled(s) || !foe(s, u.o, o)) return true;
    return o === s.turn ? s.spot.includes(u.id) : notices(s, u.x, u.y, u.k, o, sight(s, o));
  }
  function look(s) { // after every action; true if the side to move learned something new
    const o = s.turn, n = grid(s.map).t.length, now = sight(s, o); let fresh = false, str = "";
    for (let i = 0; i < n; i++) { const was = s.seen[i] === "1"; if (now.has(i) && !was) fresh = true; str += was || now.has(i) ? "1" : "0"; }
    s.seen = str;
    if (s.fog) s.near = [...str].map((c, i) => ((s.near || "")[i] === "1" || (c === "1" && checked(s, o, i)) ? "1" : "0")).join("");
    for (const u of s.units) if (foe(s, u.o, o) && !s.spot.includes(u.id) && notices(s, u.x, u.y, u.k, o, now)) { s.spot.push(u.id); fresh = true; }
    for (const i of now) if (s.own[i] !== null) s.known[o][i] = s.own[i];
    for (const q of left(s)) if (q !== o) for (const i of sight(s, q)) if (s.own[i] !== null) s.known[q][i] = s.own[i];
    return fresh;
  }

  function moveOf(s, u) {
    if (u.a2) return 0;
    let m = U[u.k].m; const c = coOf(s, u.o);
    const p = s.pow[u.o]; if (c === "bex" && ferry(u.k)) m++;
    if ((c === "vance" && melee(u.k)) || (c === "bex" && foot(u.k))) m += p; if (c === "marlow" && p === 2) m++; if (c === "thorne" && sea(u.k)) m++; if (c === "varr") m += p;
    return m;
  }
  // Nearest and farthest tile unit u can hit from (x,y). Archers: 2 standing still, 1 after moving, and 1 more on a mountain
  function rangeOf(s, u, x = u.x, y = u.y) {
    const r = U[u.k].r, arc = U[u.k].arc;
    if (u.k === "mage" || (u.k === "fighter" && ridden(u))) return [1, 2]; // the eagle itself only reaches 1: see targets
    if (u.k === "lord") return [1, 2]; // on horseback only: on a Dragon the unit is the Dragon
    if (!r) return [1, arc ? (x === u.x && y === u.y ? arc : 1) + (high(grid(s.map).t[idx(s, x, y)]) ? 1 : 0) : 1];
    const co = coOf(s, u.o), c = co === "oriel" ? 1 + s.pow[u.o] : co === "vance" ? -1 : 0;
    return [r[0], r[1] + c];
  }
  function guard(s, d) { // percent less damage unit d takes, thanks to its commander: 10 while any power is on, and more for a favorite kind
    if (d.o < 0) return 0; const c = coOf(s, d.o), p = c && s.pow[d.o];
    return c === "rhys" && U[d.k].t === "air" ? (p ? 30 : 10) : (c === "thorne" && sea(d.k) ? 10 : 0) + (p ? 10 : 0);
  }
  function atkOf(s, u, d, back) { // back: this is a counterattack
    // d: who is attacked, which only matters for Wizards
    const c = coOf(s, u.o), p = s.pow[u.o], wiz = u.k === "mage" || (u.k === "fighter" && ridden(u) && U[d.k].t !== "air"), far = wiz && dist(u.x, u.y, d.x, d.y) > 1;
    const R = ranged(u.k) || far, M = !far && (wiz || melee(u.k)); let a = 100;
    if (c === "marlow" && p === 2) a += 20; if (c === "malgrin") a += 5; if (c === "wren" && back) a += 50;
    if (c === "vance") a += M ? 20 + 20 * p : R ? -10 : 0;
    if (c === "oriel") a += R ? 20 + (p ? 30 : 0) : M ? -20 : 0;
    if (c === "rhys") a += U[u.k].t === "air" ? (p ? 30 : 15) : sea(u.k) ? -30 : 0;
    if (c === "thorne" && U[u.k].t === "air") a -= 30;
    if (c === "bex") a += foot(u.k) ? 30 + [0, 20, 50][p] : M ? -10 : 0;
    return a / 100;
  }
  // Every tile the unit can get to: Map of tile index -> {c: cost, from}
  function reach(s, u, way) { // way: a route already chosen, so only what is left from its end
    const g = grid(s.map), out = new Map(), [sx, sy] = way ? way[way.length - 1] : [u.x, u.y], max = moveOf(s, u) - (way ? costOf(s, u, way) : 0), q = [[0, sx, sy]], sky = weather(s, u.o);
    out.set(idx(s, sx, sy), { c: 0, from: null });
    while (q.length) {
      q.sort((a, b) => a[0] - b[0]);
      const [c, x, y] = q.shift();
      if (out.get(y * g.w + x).c < c) continue;
      for (const [X, Y] of around(x, y)) {
        if (!inside(g, X, Y)) continue;
        const i = Y * g.w + X, n = c + stepIn(sky, u.k, g.t[i]); if (n > max) continue;
        const b = at(s, X, Y); if (b && foe(s, b.o, u.o) && (u.o !== s.turn || sees(s, b, u.o))) continue; // hidden enemies don't show up as obstacles
        if (!out.has(i) || out.get(i).c > n) { out.set(i, { c: n, from: y * g.w + x }); q.push([n, X, Y]); }
      }
    }
    return out;
  }
  // Tiles u could stop on if only the unit there now were gone: its own side's units on the way, and enemies it can see just within reach
  function taken(s, u, r) {
    const g = grid(s.map), max = moveOf(s, u);
    return s.units.filter((b) => { if (b === u || !sees(s, b, u.o)) return false; const i = idx(s, b.x, b.y); return r.has(i) ? !canStop(s, u, b.x, b.y) : around(b.x, b.y).some(([X, Y]) => inside(g, X, Y) && r.has(Y * g.w + X) && r.get(Y * g.w + X).c + stepIn(weather(s, u.o), u.k, g.t[i]) <= max); }).map((b) => [b.x, b.y]);
  }
  const costOf = (s, u, way) => { const g = grid(s.map); return way.slice(1).reduce((n, [x, y]) => n + stepIn(weather(s, u.o), u.k, g.t[y * g.w + x]), 0); };
  // A route the player picked tile by tile: joined up, within reach, and not through an enemy they can see
  function wayOk(s, u, way, X, Y) {
    const g = grid(s.map), ok = Array.isArray(way) && way.length > 1 && way.length < 60 && way.every((p) => Array.isArray(p) && Number.isInteger(p[0]) && Number.isInteger(p[1]) && inside(g, p[0], p[1])); if (!ok) return false;
    const z = way[way.length - 1]; if (way[0][0] !== u.x || way[0][1] !== u.y || z[0] !== X || z[1] !== Y) return false;
    return way.every(([x, y], i) => { if (!i) return true; if (dist(x, y, ...way[i - 1]) !== 1) return false; const b = at(s, x, y); return !(b && foe(s, b.o, u.o) && sees(s, b, u.o)); }) && costOf(s, u, way) <= moveOf(s, u);
  }
  function pathTo(s, u, r, x, y) {
    const p = [], w = grid(s.map).w; let i = idx(s, x, y);
    while (i !== null) { p.unshift([i % w, Math.floor(i / w)]); i = r.get(i).from; }
    return p;
  }
  function canStop(s, u, x, y) {
    const b = at(s, x, y);
    if (!b || b.id === u.id || !sees(s, b, u.o)) return "stop";
    if (b.o !== u.o) return null;
    if (takes(b, u)) return "load";
    return b.k === u.k && hp10(b) < 10 && !(b.cargo || []).length && !(u.cargo || []).length ? "join" : null;
  }
  // Tiles beside (x,y) where carrier c could set down its passenger q. The passenger must also be able to stand at (x,y) itself.
  function dropTiles(s, c, q, x, y) {
    const g = grid(s.map); if (stepCost(q.k, g.t[y * g.w + x]) >= 99) return [];
    return around(x, y).filter(([X, Y]) => { if (!inside(g, X, Y) || stepCost(q.k, g.t[Y * g.w + X]) >= 99) return false; const b = at(s, X, Y); return !b || b.id === c.id || !sees(s, b, c.o); });
  }
  const ridden = (u) => (u.k === "bomber" || u.k === "fighter") && !!(u.cargo && u.cargo.length);
  // The wild Dragon on its gold. Anyone armed can hurt it, but only from right next to it: it is as tough as a Paladin, and those who hunt flyers do half their usual damage, and a Wizard does 3. It can burn flyers too.
  const lair = (u) => u.k === "bomber" && u.o === -1, SINGE = 60;
  const base = (a, d) => {
    if (lair(a) && U[d.k].t === "air") return SINGE;
    const up = U[d.k].t === "air", wiz = a.k === "fighter" && ridden(a);
    if (wiz && a.a2 && up) return 0; // the rider's strike is for the ground
    const row = U[wiz ? (up ? "fighter" : "mage") : a.a2 ? "lord" : a.k].dmg;
    return lair(d) ? (wiz || a.k === "mage" ? 30 : Math.max(row[ORDER.indexOf("paladin")], Math.round(row[ORDER.indexOf("bomber")] / 2))) : row[ORDER.indexOf(d.k)];
  };
  function targets(s, u, x, y) {
    const [lo, hi] = rangeOf(s, u, x, y);
    if (U[u.k].r && (x !== u.x || y !== u.y)) return [];
    return s.units.filter((v) => {
      const d = dist(v.x, v.y, x, y);
      return foe(s, v.o, u.o) && d >= lo && d <= hi && !(lair(v) && d > 1) && !(u.k === "fighter" && d > 1 && U[v.k].t === "air") && base(u, v) > 0 && sees(s, v, u.o);
    });
  }
  function damage(s, a, d, luck, part = 1, back = false) {
    const g = grid(s.map), ter = U[d.k].t === "air" ? 0 : TER[g.t[d.y * g.w + d.x]].d;
    const raw = (base(a, d) * atkOf(s, a, d, back) + luck) * (a.k === "lord" && dist(a.x, a.y, d.x, d.y) > 1 ? 0.5 : 1) /* a commander reaching 2 tiles hits half as hard */ * part * hp10(a) / 10;
    return Math.max(0, Math.min(d.hp, Math.floor(raw * (1 - ter * hp10(d) / 100) * (d.k === "lord" ? ARMOR : HIDE[d.k] ? 1 / HIDE[d.k] : 1) * (1 - guard(s, d) / 100))));
  }
  // Does d hit back at a? Not against siege fire, and only if a is within its reach
  const counters = (s, a, d) => !(d.k === "fighter" && U[a.k].t !== "air") /* a Wizard in the saddle strikes only on his own turn */ && !U[a.k].r && !U[d.k].r && base(d, a) > 0 && dist(a.x, a.y, d.x, d.y) <= rangeOf(s, d)[1];
  // Can hidden unit b strike u, which has just walked into it? Siege can't fire this close
  const AMBUSH = globalThis.AMB ?? 0.5; // how hard, next to a normal attack. There is no hitting back
  const springs = (s, b, u) => !(b.k === "fighter" && U[u.k].t !== "air") && !U[b.k].r && base(b, u) > 0 && dist(b.x, b.y, u.x, u.y) <= rangeOf(s, b)[1];
  // What an attack from (x,y) would do: ranges in tenths of strength
  const low = (s, u) => (coOf(s, u.o) === "wren" ? -9 : 0); // the worst luck a unit can have; the best is always 9
  const first = (s, u, v) => counters(s, u, v) && coOf(s, v.o) === "wren" && s.pow[v.o] === 2; // does v strike before its attacker?
  function forecast(s, u, x, y, v) {
    const a = { ...u, x, y }; let lo, hi, cl = 0, ch = 0;
    if (first(s, a, v)) {
      cl = damage(s, v, a, low(s, v), 1, true); ch = damage(s, v, a, 9, 1, true);
      hi = u.hp > cl ? damage(s, { ...a, hp: u.hp - cl }, v, 9) : 0; lo = u.hp > ch ? damage(s, { ...a, hp: u.hp - ch }, v, low(s, a)) : 0;
    } else {
      lo = damage(s, a, v, low(s, a)); hi = damage(s, a, v, 9);
      if (counters(s, a, v)) {
        if (v.hp - hi > 0) cl = damage(s, { ...v, hp: v.hp - hi }, a, low(s, v), 1, true);
        if (v.hp - lo > 0) ch = damage(s, { ...v, hp: v.hp - lo }, a, 9, 1, true);
      }
    }
    return { lo, hi, cl, ch, kill: lo >= v.hp };
  }
  function fight(s, u, v, ev) { // an attack and the answer to it
    if (first(s, u, v)) { strike(s, v, u, ev, 1, true); if (u.hp > 0) strike(s, u, v, ev); return; }
    strike(s, u, v, ev); if (v.hp > 0 && counters(s, u, v)) strike(s, v, u, ev, 1, true);
  }
  function rnd(s, n) {
    s.seed = (s.seed + 0x6d2b79f5) >>> 0; let t = s.seed;
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) % n;
  }
  function capRate(s, u) {
    let r = hp10(u);
    if (coOf(s, u.o) === "bex") r = s.pow[u.o] === 2 ? 99 : r * 1.5;
    return Math.floor(r);
  }
  function income(s) {
    const o = s.turn, g = grid(s.map); s.funds[o] += props(s, o) * 1000;
    const healed = [];
    for (const u of s.units) if (u.o === o) {
      u.d = 0; const i = u.y * g.w + u.x;
      if (s.own[i] === o && u.hp < 100 && (U[u.k].t === "air" ? g.t[i] === "A" : sea(u.k) ? g.t[i] === "P" : !"AP".includes(g.t[i]))) {
        const h = Math.min(20, 100 - u.hp), c = Math.ceil(U[u.k].c * h / 1000) * 10;
        if (s.funds[o] >= c) { s.funds[o] -= c; u.hp += h; healed.push(u.id); }
      }
    }
    return healed;
  }
  function finish(s, w, why) { s.win = w; s.why = why; }
  const tick = (s, o, k, n = 1) => { const q = s.t && s.t[o]; if (q) q[k] = (q[k] || 0) + n; };
  const castle = (s, o) => { const g = grid(s.map), i = g.t.findIndex((t, n) => t === "H" && g.own[n] === o); return [i % g.w, Math.floor(i / g.w)]; };
  function fallen(s, a, d) { // side d.o has just lost d to a
    if (!s.t || d.o < 0 || a.o === d.o) return; const g = grid(s.map), fly = U[d.k].t === "air";
    tick(s, d.o, "lost"); if (a.o < 0) return tick(s, d.o, "guard"); if (d.k === "lord") return;
    if (fly && ["missile", "flak", "cruiser", "fighter"].includes(a.k)) tick(s, d.o, "shot"); if (s.turn === d.o) return; // the rest is about where a unit was left standing
    if (U[d.k].r && dist(a.x, a.y, d.x, d.y) === 1) tick(s, d.o, "caught");
    if (!fly && !sea(d.k) && TER[g.t[d.y * g.w + d.x]].d < 2) tick(s, d.o, "open");
    const [hx, hy] = castle(s, d.o), far = Math.min(...sides(s).filter((q) => foe(s, q, d.o)).map((q) => dist(d.x, d.y, ...castle(s, q)))), near = s.units.filter((q) => q !== d && !foe(s, q.o, d.o) && dist(q.x, q.y, d.x, d.y) <= 2).length;
    if (far < dist(d.x, d.y, hx, hy) && near < 2) { tick(s, d.o, "alone"); if (s.day <= 7) tick(s, d.o, "rush"); }
  }
  function strike(s, a, d, ev, part, back) {
    const n = damage(s, a, d, rnd(s, 10) - (low(s, a) ? rnd(s, 10) : 0), part, back), before = hp10(d); d.hp -= n;
    const lost = (before - Math.max(0, hp10(d))) * U[d.k].c / 10;
    for (const [q, n] of [[a.o, lost], [d.o, lost / 2]]) if (q >= 0) s.meter[q] = Math.min(need(s, q), s.meter[q] + n); // full value for damage dealt, half for damage taken
    ev.push({ e: "hit", a: a.id, v: d.id, ax: a.x, ay: a.y, vx: d.x, vy: d.y, n: before - Math.max(0, hp10(d)), dead: d.hp <= 0 });
    if (lair(d) && a.o === s.turn && !back) d.sore = 1; // attacked this round: no healing
    if (d.hp <= 0) fallen(s, a, d);
    if (d.hp <= 0) s.units = s.units.filter((u) => u !== d);
    if (d.hp <= 0 && d.o === -1) { // a beaten guard joins whoever beat it, at full health, and can act from that side's next turn
      const u = { id: s.nid++, k: d.k, o: a.o, x: d.x, y: d.y, hp: 100, d: 1 }; s.units.push(u); ev.push({ e: "won", u: u.id, k: u.k, o: u.o, x: u.x, y: u.y });
    }
  }
  const bad = (m) => { throw new Error(m); };

  function pass(s, ev) { // on to the next side still in the game
    const me = s.turn; const seq = s.order || sides(s); do { const i = (seq.indexOf(s.turn) + 1) % seq.length; s.turn = seq[i]; if (i === 0) { s.day++; for (const u of s.units) if (lair(u)) { if (!u.sore) u.hp = Math.min(100, u.hp + 20); delete u.sore; } } } while (!alive(s, s.turn));
    if (s.snow && (!alive(s, s.snow.o) || (s.snow.o === s.turn && --s.snow.n <= 0))) delete s.snow;
    s.pow[s.turn] = 0; for (const u of s.units) { u.d = 0; delete u.a2; (u.cargo || []).forEach((w) => (w.d = 0)); } // a power lasts through the enemy's reply
    if (s.lead && s.down[s.turn]) { const o = s.turn; if (s.down[o] > 1) s.down[o]--; else if (homecoming(s, o)) { s.down[o] = 0; ev.push({ e: "back", o }); } }
    ev.push({ e: "turn", o: s.turn, healed: income(s) });
    if (veiled(s)) { s.seen = ""; s.near = ""; s.spot = []; }
  }

  const METEOR = 80, STAR = 20;
  // Apply one action. Throws if it is against the rules. Returns events to animate.
  function act(s, a) {
    if (s.win !== null) bad("The game is over");
    const ev = [], me = s.turn, g = grid(s.map);
    if (a.t === "go") {
      const u = byId(s, a.u); if (!u || u.o !== me || u.d) bad("That unit can't move");
      const r = reach(s, u); if (!r.has(idx(s, a.x, a.y))) bad("Too far");
      const stop = canStop(s, u, a.x, a.y); if (!stop) bad("Tile is taken");
      if ((stop === "join" || a.do === "join" || stop === "load" || a.do === "load") && stop !== a.do) bad("Can't do that there");
      const v = a.do === "hit" ? targets(s, u, a.x, a.y).find((q) => q.id === a.v) : null;
      if (a.do === "hit" && !v) bad("Out of range");
      if (u.a2 && a.do !== "hit" && a.do !== "wait") bad("Only the second attack is left");
      const again = a.do === "hit" && ridden(u) && !u.a2 && (u.k === "bomber" || U[v.k].t === "air");
      const drops = a.do === "drop" ? a.drops : [];
      if (a.do === "drop" && !(drops.length && new Set(drops.map((q) => q.i)).size === drops.length && new Set(drops.map((q) => q.x + "," + q.y)).size === drops.length
        && drops.every((q) => (u.cargo || [])[q.i] && dropTiles(s, u, u.cargo[q.i], a.x, a.y).some(([x, y]) => x === q.x && y === q.y)))) bad("Can't unload there");
      let i = idx(s, a.x, a.y);
      if (a.do === "cap" && !(foot(u.k) && TER[g.t[i]].p && foe(s, s.own[i], me))) bad("Can't capture that");
      const other = a.do === "join" || a.do === "load" ? at(s, a.x, a.y) : null;
      if (a.way && !wayOk(s, u, a.way, a.x, a.y)) bad("That way is blocked");
      let path = a.way ? a.way.map((p) => [...p]) : pathTo(s, u, r, a.x, a.y), X = a.x, Y = a.y;
      const block = veiled(s) ? path.findIndex(([x, y]) => { const b = at(s, x, y); return b && foe(s, b.o, me); }) : -1;
      let lurker = null; if (block > 0) { // walked into a hidden enemy: stop on the last free tile, and the move is over
        lurker = at(s, ...path[block]); let k = block - 1; while (k > 0 && at(s, path[k][0], path[k][1])) k--;
        path = path.slice(0, k + 1); [X, Y] = path[k];
      }
      if (X !== u.x || Y !== u.y) ev.push({ e: "move", u: u.id, k: u.k, o: me, path });
      u.x = X; u.y = Y; u.d = 1; i = idx(s, X, Y);
      if (lurker) { ev.push({ e: "trap", x: X, y: Y }); tick(s, me, "amb"); if (g.t[idx(s, lurker.x, lurker.y)] === "f") tick(s, me, "woods"); if (AMBUSH && springs(s, lurker, u)) strike(s, lurker, u, ev, AMBUSH); }
      if (block <= 0 && a.do === "load") {
        s.units = s.units.filter((q) => q !== u); (other.cargo = other.cargo || []).push(u); ev.push({ e: "load", u: u.id, x: X, y: Y });
      } else if (block <= 0 && other) {
        const sum = hp10(u) + hp10(other); s.funds[me] += Math.max(0, sum - 10) * U[u.k].c / (s.co[me] === "tobin" ? 20 : 10); /* half back for Tobin, who may have paid half */
        other.hp = Math.min(10, sum) * 10; /* the strengths shown add up, to 10 at most */ other.d = 1; s.units = s.units.filter((q) => q !== u);
        ev.push({ e: "join", u: u.id, x: a.x, y: a.y });
      }
      if (block <= 0 && drops.length) {
        const out = [];
        for (const q of drops) { // a hidden enemy on the tile keeps the passenger aboard
          if (at(s, q.x, q.y)) { ev.push({ e: "trap", x: q.x, y: q.y }); continue; }
          const w = u.cargo[q.i]; w.x = q.x; w.y = q.y; /* w.d stays: it can still act unless it boarded this turn */ s.units.push(w); out.push(w); ev.push({ e: "drop", u: w.id, x: q.x, y: q.y });
        }
        u.cargo = u.cargo.filter((w) => !out.includes(w));
      }
      if (block <= 0 && v) {
        const h0 = u.hp, h1 = v.hp; fight(s, u, v, ev);
        if (s.t && v.o >= 0) { tick(s, me, "hits"); if (h0 <= 40) tick(s, me, "weak"); const paid = (h0 - Math.max(0, u.hp)) * U[u.k].c, dealt = (h1 - Math.max(0, v.hp)) * U[v.k].c; if (paid > dealt * 1.2 && h0 - u.hp >= 15) { const q = s.t[me].bad, k = u.k + ">" + v.k; q[k] = (q[k] || 0) + 1; } }
      }
      delete u.a2;
      if (again && block <= 0 && u.hp > 0) { u.a2 = 1; if (targets(s, u, u.x, u.y).length) u.d = 0; else delete u.a2; }
      if (block <= 0 && a.do === "cap") {
        const c = s.caps[i] && s.caps[i].u === u.id ? s.caps[i] : (s.caps[i] = { u: u.id, left: capNeed(g.t[i]) });
        c.left -= capRate(s, u);
        ev.push({ e: "cap", i, x: a.x, y: a.y, left: Math.max(0, c.left), o: me });
        if (c.left <= 0) { delete s.caps[i]; if (veiled(s)) s.known.forEach((q, o) => { if (o === me || s.own[i] === o) q[i] = me; }); s.own[i] = me; const was = g.own[i]; if (g.t[i] === "H" && was !== me && alive(s, was)) knock(s, was, me, "hq", ev); }
      }
      settle(s, ev);
    } else if (a.t === "buy") {
      const i = idx(s, a.x, a.y), t = shop(s, me, i), k = U[a.k], c = k && price(s, me, a.k);
      if (!k || s.own[i] !== me || at(s, a.x, a.y) || !t || t !== home(a.k)) bad("Can't build that here");
      if (s.funds[me] < c) bad("Not enough funds");
      if (tally(s, me) >= MAXU) bad("Unit limit reached");
      s.funds[me] -= c; s.units.push({ id: s.nid++, k: a.k, o: me, x: a.x, y: a.y, hp: 100, d: 1 });
      if (s.t) s.t[me].buy[a.k] = (s.t[me].buy[a.k] || 0) + 1;
      ev.push({ e: "buy", u: s.nid - 1, x: a.x, y: a.y });
    } else if (a.t === "pow") {
      if (!s.co[me]) bad("This game has no heroes");
      const big = !!a.sup, cost = big ? need(s, me) : needReg(s, me);
      if (s.meter[me] < cost || s.pow[me]) bad("Not charged yet");
      if (!led(s, me)) bad("Your hero has fallen");
      const co = s.co[me], C = CO[co]; if (!big && !C.pn) bad("There is no regular power"); if (big && C.once && (s.spent || [])[me]) bad("That can only be done once");
      if (co === "malgrin" && !(Number.isInteger(a.x) && Number.isInteger(a.y) && inside(g, a.x, a.y))) bad("Pick a tile");
      if (co === "malgrin" && !big) { const q = at(s, a.x, a.y); if (!q || q.o < 0 || !foe(s, q.o, me) || !sees(s, q, me)) bad("Pick an enemy unit"); }
      s.meter[me] -= cost; s.pow[me] = big ? 2 : 1;
      if (s.co[me] === "marlow") for (const u of s.units) if (u.o === me) u.hp = Math.min(100, u.hp + (big ? 50 : 20));
      if (co === "hakon") s.snow = { o: me, n: Math.max(SNOW[big ? 2 : 1], s.snow && s.snow.o === me ? s.snow.n : 0) };
      if (co === "malgrin" && !big) { const q = at(s, a.x, a.y); q.hp = Math.max(1, q.hp - STAR); } else if (co === "malgrin") { (s.spent = s.spent || sides(s).map(() => 0))[me] = 1; for (const u of s.units) if (dist(u.x, u.y, a.x, a.y) <= 1) u.hp = Math.max(1, u.hp - METEOR); }
      const hurt = { hakon: big ? 20 : 0, thorne: big ? 20 : 10 }[s.co[me]]; // a storm over every rival unit in play. It never finishes one off
      if (hurt) for (const u of s.units) if (u.o >= 0 && foe(s, u.o, me)) u.hp = Math.max(1, u.hp - hurt);
      if (big && s.co[me] === "rhys") for (const u of s.units) if (u.o === me && !onFoot(u.k)) { u.d = 0; delete u.a2; }
      ev.push({ e: "pow", o: me, sup: big, ...(co === "malgrin" ? { x: a.x, y: a.y } : {}) });
    } else if (a.t === "end") {
      if (s.t) { // how the turn was left
        tick(s, me, "turns"); if (s.co[me] && led(s, me) && !s.pow[me] && s.meter[me] >= need(s, me) && !(CO[s.co[me]].once && (s.spent || [])[me])) tick(s, me, "held");
        if (s.funds[me] >= 7000 && tally(s, me) < MAXU && g.t.some((t, i) => "FAP".includes(t) && s.own[i] === me && !at(s, i % g.w, Math.floor(i / g.w)))) tick(s, me, "rich");
        const l = s.units.filter((u) => u.o === me && armed(u.k)); tick(s, me, "had", l.length); tick(s, me, "idle", l.filter((u) => !u.d).length);
        if (s.t[me].prop.length < 12) s.t[me].prop.push(props(s, me));
      }
      for (const u of s.units) if (u.o === me && u.hp > 1 && U[u.k].t !== "air" && g.t[idx(s, u.x, u.y)] === "e") { u.hp = Math.max(1, u.hp - 10); ev.push({ e: "burn", u: u.id, x: u.x, y: u.y }); } // standing in a fire
      if (s.wild) { guards(s, me, ev); if (s.win !== null) { s.n++; return ev; } }
      pass(s, ev);
    } else if (a.t === "quit") { knock(s, me, -1, "quit", ev);
    } else bad("Unknown action");
    if (s.win === null && !alive(s, s.turn)) pass(s, ev); // knocked out on their own turn
    if (veiled(s) && look(s)) ev.push({ e: "seen" });
    s.n++;
    return ev;
  }

  // Distance from every tile to the nearest goal, for one kind of unit
  function field(s, k, goals) {
    const g = grid(s.map), d = new Array(g.t.length).fill(1e4), q = goals.slice(), sky = weather(s, s.turn); goals.forEach((i) => (d[i] = 0));
    while (q.length) {
      const i = q.shift(), x = i % g.w, y = Math.floor(i / g.w), c = d[i] + (d[i] ? stepIn(sky, k, g.t[i]) : 1);
      for (const [X, Y] of around(x, y)) if (inside(g, X, Y)) { const j = Y * g.w + X; if (stepIn(sky, k, g.t[j]) <= (sky ? U[k].m : 98) && d[j] > c) { d[j] = c; q.push(j); } }
    }
    return d;
  }
  const CARE = 10, BACK = 1; // how the computer handles its commander: fear of danger, and tiles kept behind the front
  // Every tile enemy f could hit on its next turn, going by terrain: mountains and rivers in the way count
  const threats = new Map();
  function threat(s, f) {
    if (f.o === -1) { const g = grid(s.map), z = new Set(); for (let y = f.hy - WATCH; y <= f.hy + WATCH; y++) for (let x = f.hx - WATCH; x <= f.hx + WATCH; x++) if (inside(g, x, y) && dist(x, y, f.hx, f.hy) <= WATCH) z.add(y * g.w + x); return z; }
    const g = grid(s.map), [lo, hi] = rangeOf(s, f, f.x, f.y), m = U[f.k].r ? 0 : moveOf(s, f), sky = weather(s, f.o), key = [s.map, f.k, f.x, f.y, m, lo, hi, sky].join();
    if (threats.has(key)) return threats.get(key); if (threats.size > 4000) threats.clear();
    const cost = new Map([[f.y * g.w + f.x, 0]]), q = [[f.x, f.y]], out = new Set();
    while (q.length) { const [x, y] = q.shift(), c = cost.get(y * g.w + x); for (const [X, Y] of around(x, y)) if (inside(g, X, Y)) { const i = Y * g.w + X, n = c + stepIn(sky, f.k, g.t[i]); if (n <= m && !(cost.get(i) <= n)) { cost.set(i, n); q.push([X, Y]); } } }
    for (const i of cost.keys()) { const x = i % g.w, y = Math.floor(i / g.w); for (let dy = -hi; dy <= hi; dy++) for (let dx = -hi; dx <= hi; dx++) { const d = dist(x, y, x + dx, y + dy); if (d >= lo && d <= hi && inside(g, x + dx, y + dy)) out.add((y + dy) * g.w + x + dx); } }
    threats.set(key, out); return out;
  }
  // Computer player: returns its next action
  // How it plays: noise blurs every choice, care is how much it fears being hit (null: careful most days, bold now and then)
  const SAVES = (c) => (globalThis.POL ? globalThis.POL[c] : c === "bex"); // which commanders the computer saves the Super Power for
  const STYLE = { noise: 40, care: null };
  function basic(s, how = STYLE) {
    const me = s.turn, g = grid(s.map), foes = s.units.filter((u) => foe(s, u.o, me) && sees(s, u, me)), own = s.fog ? s.known[me] : s.own;
    if (!s.pow[me] && s.co[me] && led(s, me)) { const c = s.co[me], m = s.meter[me], hurt = s.units.reduce((n, u) => n + (u.o === me ? Math.min(20, 100 - u.hp) : 0), 0);
      if (c === "malgrin") { if (m >= need(s, me) && !(s.spent || [])[me]) { // aim where it hurts them most
          const aim = [...g.t.keys()].map((i) => { const x = i % g.w, y = Math.floor(i / g.w); return { x, y, v: [...foes, ...s.units.filter((u) => u.o === me)].reduce((n, u) => n + (dist(u.x, u.y, x, y) > 1 || u.o < 0 ? 0 : (u.o === me ? -1.2 : 1) * Math.min(METEOR, u.hp) / 100 * (u.k === "lord" ? 16000 : U[u.k].c)), 0) }; }).sort((a, b) => b.v - a.v)[0];
          if (aim.v >= 14000) return { t: "pow", sup: true, x: aim.x, y: aim.y }; }
        else if ((s.spent || [])[me] && m >= needReg(s, me)) { const q = foes.filter((u) => u.o >= 0 && u.hp > STAR).sort((a, b) => U[b.k].c - U[a.k].c)[0]; if (q) return { t: "pow", x: q.x, y: q.y }; } } // saves for the meteor first
      else if (m >= need(s, me) && c !== "rhys") return { t: "pow", sup: true }; else if (m >= needReg(s, me) && (c !== "rhys" || s.units.filter((u) => u.o === me && !u.d && U[u.k].t === "air" && armed(u.k)).length > 1) && (c !== "hakon" || (foes.length > 2 && !s.snow)) && !SAVES(c, s, me) && (c !== "marlow" || hurt >= 60) && (c !== "tobin" || s.funds[me] >= 7000)) return { t: "pow" }; }
    const FAR = 1e4, worth = (k) => (k === "lord" ? 16000 : U[k].c), rank = (u) => (u.k === "lord" ? 1.5 : ferry(u.k) ? 3 : U[u.k].r ? 0 : foot(u.k) ? 2 : 1), here = (q) => idx(s, q.x, q.y);
    const mineAll = s.units.filter((q) => q.o === me), prize = (i) => g.t[i] === "H" && foe(s, g.own[i], me) && alive(s, g.own[i]), hqs = [...g.t.keys()].filter(prize), hq = hqs[0]; // enemy castles still worth a player
    // How far every tile is from something worth doing. stuck: no such thing can be reached without a lift.
    const plan = (u) => {
      const watched = (i) => s.wild && foes.some((f) => f.o === -1 && base(f, u) >= 25 && dist(f.hx, f.hy, i % g.w, Math.floor(i / g.w)) <= WATCH); // leave guarded buildings to stronger units
      const open = []; own.forEach((o, i) => { if (o !== null && foe(s, o, me) && !watched(i) && !mineAll.some((q) => q !== u && foot(q.k) && here(q) === i)) open.push(i); });
      const prey = foes.filter((f) => base(u, f) >= 20).map(here), sets = foot(u.k) ? [open, prey, hqs] : [prey, hqs];
      let d; for (const q of sets) if (q.length) { d = field(s, u.k, q); if (d[here(u)] < FAR) return { d }; }
      if (sea(u.k)) { let b = null; g.t.forEach((t, i) => { if (t === "s") { const v = dist(i % g.w, Math.floor(i / g.w), hq % g.w, Math.floor(hq / g.w)); if (!b || v < b.v) b = { v, i }; } }); return { d: field(s, u.k, [b.i]) }; }
      return { d, stuck: true };
    };
    const danger = (u, x, y) => foes.reduce((n, f) => n + (threat(s, f).has(y * g.w + x) ? base(f, u) * (f.o === -1 && how !== EASY ? (base(u, f) >= 30 ? 1 : 12) : 1) : 0), 0) * worth(u.k) / 4e4 * (u.k === "lord" ? CARE : how.care !== null ? how.care : (s.day + s.nid) % 3 ? 15 : 2); // careful most of the time, bold now and then
    const u = mineAll.filter((q) => !q.d).sort((a, b) => rank(a) - rank(b))[0];
    if (u && ferry(u.k)) { // transports: carry stuck units to where they are useful
      const load = u.cargo || [], wait = mineAll.filter((q) => takes(u, q) && !ferry(q.k) && q.k !== "lord" && plan(q).stuck);
      const gap = (q) => dist(q.x, q.y, u.x, u.y); wait.sort((a, b) => gap(a) - gap(b));
      let goals = [here(u)], use = null, best = null;
      if (load.length && !(wait.length && gap(wait[0]) <= 6)) {
        const c = load[0], want = hqs.slice(); if (foot(c.k)) own.forEach((o, i) => { if (o !== null && foe(s, o, me)) want.push(i); });
        use = field(s, c.k, want); goals = g.t.flatMap((t, i) => (use[i] < FAR && stepCost(u.k, t) < 99 && stepCost(c.k, t) < 99 ? [i] : []));
      } else if (wait.length) {
        const f = field(s, wait[0].k, [here(wait[0])]), can = g.t.flatMap((t, i) => (f[i] > 0 && f[i] < FAR && stepCost(u.k, t) < 99 ? [i] : [])), lo = Math.min(...can.map((i) => f[i]));
        if (can.length) goals = can.filter((i) => f[i] <= lo + 1);
      }
      const d = field(s, u.k, goals);
      for (const i of reach(s, u).keys()) {
        const x = i % g.w, y = Math.floor(i / g.w); if (canStop(s, u, x, y) !== "stop") continue;
        let v = -Math.min(d[i], 60) * 120 - danger(u, x, y) - (TER[g.t[i]].p && s.own[i] === me && g.t[i] !== "C" ? 150 : 0) + Math.random() * 20, a = { t: "go", u: u.id, x, y, do: "wait" };
        if (use && use[i] < FAR) {
          const taken = new Set(), drops = [];
          load.forEach((q, n) => { const o = dropTiles(s, u, q, x, y).filter(([X, Y]) => use[Y * g.w + X] < FAR && !taken.has(X + "," + Y)).sort((A, B) => use[A[1] * g.w + A[0]] - use[B[1] * g.w + B[0]])[0]; if (o) { taken.add(o.join()); drops.push({ i: n, x: o[0], y: o[1] }); } });
          if (drops.length) { v += 6000 * drops.length - use[i] * 60; a = { ...a, do: "drop", drops }; }
        }
        if (!best || v > best.v) best = { v, a };
      }
      return best ? best.a : { t: "go", u: u.id, x: u.x, y: u.y, do: "wait" };
    }
    if (u) {
      const P = plan(u); let dist = P.d, best = null;
      if (u.k === "lord") { // stays behind the front, and home on an island
        const front = P.stuck ? 0 : mineAll.filter((q) => q !== u && armed(q.k) && land(q.k)).map((q) => dist[here(q)]).sort((a, b) => a - b)[2] || 0;
        dist = P.stuck ? dist.map(() => 0) : dist.map((n) => (n >= FAR ? n : Math.abs(n - front - BACK)));
      } else if (P.stuck) { const lift = mineAll.filter((c) => ferry(c.k) && takes(c, u)).map(here), shore = g.t.flatMap((t, i) => (t === "h" ? [i] : [])); dist = field(s, u.k, lift); if (dist[here(u)] >= FAR) dist = field(s, u.k, shore); }
      const offer = (v, a) => { v += Math.random() * how.noise; if (!best || v > best.v) best = { v, a }; };
      for (const i of reach(s, u).keys()) {
        const x = i % g.w, y = Math.floor(i / g.w), stop = canStop(s, u, x, y), go = { t: "go", u: u.id, x, y }, T = g.t[i];
        if (stop === "load" && u.k === "lord" && !globalThis.NORIDE?.[me] && at(s, x, y).hp > 60) offer(at(s, x, y).k === "bomber" ? 4000 : -1e5, { ...go, do: "load" });
        if (stop === "load" && u.k === "mage" && at(s, x, y).k === "fighter" && at(s, x, y).hp > 60) offer(3000, { ...go, do: "load" });
        if (stop === "load" && P.stuck && u.k !== "lord" && ferry(at(s, x, y).k)) offer(5000, { ...go, do: "load" });
        if (stop === "join") { // two weak units make one that hits properly
          const b = at(s, x, y), sum = hp10(u) + hp10(b); if (hp10(u) <= 6 && sum <= 12) offer(-Math.min(dist[i], 60) * 120 + 900 - danger(u, x, y) / 2, { ...go, do: "join" });
        }
        if (stop !== "stop") continue;
        let v = -Math.min(dist[i], 60) * 120 + TER[T].d * 40 - danger(u, x, y);
        if (TER[T].p && s.own[i] === me && "FAP".includes(T)) v -= 500; if (T === "e" && U[u.k].t !== "air") v -= 300;
        offer(v, { ...go, do: "wait" });
        if (foot(u.k) && TER[T].p && foe(s, s.own[i], me)) offer(v + (prize(i) ? (capRate(s, u) >= (s.caps[i] && s.caps[i].u === u.id ? s.caps[i].left : 30) ? 1e6 : 9000) : T === "C" ? 2500 : 3200) + (s.caps[i] && s.caps[i].u === u.id ? 2500 : 0), { ...go, do: "cap" });
        for (const f of targets(s, u, x, y)) {
          const c = forecast(s, u, x, y, f), j = here(f);
          offer(v + (c.lo + c.hi) / 200 * worth(f.k) - (c.cl + c.ch) / 200 * worth(u.k) * 0.8 + (c.kill ? (f.k === "lord" ? 6000 : f.o === -1 ? 2700 : 1200) : 0) + (s.caps[j] ? 2500 : 0) + (s.caps[j] && g.t[j] === "H" ? 9000 : 0), { ...go, do: "hit", v: f.id });
        }
      }
      return best ? best.a : { t: "go", u: u.id, x: u.x, y: u.y, do: "wait" };
    }
    const army = s.units.filter((q) => q.o === me);
    const stuck = s.sub ? army.filter((q) => land(q.k) && !ferry(q.k) && q.k !== "lord" && plan(q).stuck) : [], count = (k) => army.filter((q) => q.k === k).length;
    const needLander = stuck.length > 0 && count("lander") < (stuck.length > 4 ? 2 : 1), needLifter = stuck.some((q) => onFoot(q.k)) && !count("lifter");
    const saving = needLander && !count("lander") && stuck.length > 3 && s.funds[me] < price(s, me, "lander"); // stop building troops that can't leave
    const shops = [...g.t.keys()]; if (!me) shops.reverse();
    if (s.co.length > 2 || g.flip) { const near = field(s, "tank", hqs), tie = shops.map(() => Math.random() / 2); shops.sort((a, b) => near[a] + tie[a] - near[b] - tie[b]); } // recruit nearest the enemy first, whichever seat this is
    if (tally(s, me) < MAXU && !saving) for (const i of shops) {
      const t = shop(s, me, i), x = i % g.w, y = Math.floor(i / g.w);
      if (!t || at(s, x, y)) continue;
      const men = army.filter((q) => foot(q.k)).length, neutral = own.filter((o) => o === -1).length;
      const navy = (q) => sea(q.k) && armed(q.k); if (g.wild && t === "P" && !needLander && army.filter(navy).length >= 2 + foes.filter(navy).length) continue; // most of this map is land: a couple of warships are plenty, unless the other side has more
      const prey = foes.filter((f) => !lair(f)); let pick = null, top = 0; // no army is raised just for the Dragon
      if (t === "F" && men < Math.min(6, 2 + neutral)) pick = "rifle";
      else if (t === "P" && needLander) pick = "lander";
      else if (t === "A" && needLifter) pick = "lifter";
      else if (t === "F" && stuck.length > 5) continue;
      else for (const k of ORDER) {
        if (price(s, me, k) > s.funds[me] || home(k) !== t || !offered(s.map, k)) continue;
        const have = army.filter((q) => q.k === k).length;
        const v = ((prey.length ? prey : ["rifle", "tank", "scout"].map((q) => ({ k: q }))).reduce((n, f) => n + base({ k }, f) * Math.sqrt(U[f.k].c), 0) / Math.sqrt(U[k].c)) * (U[k].c > 5000 ? 1.6 : 1) / (1 + have) * (k === "launcher" ? 0.6 : 1) * (0.7 + Math.random() * 0.6);
        if (v > top) { top = v; pick = k; }
      }
      if (pick && price(s, me, pick) <= s.funds[me]) return { t: "buy", x, y, k: pick };
    }
    if (s.co[me] === "rhys" && !s.pow[me] && s.meter[me] >= need(s, me) && led(s, me) && army.filter((q) => q.d && armed(q.k) && !onFoot(q.k)).length > 2) return { t: "pow", sup: true }; // everyone has moved: go again
    return { t: "end" };
  }

  // ---- Difficulty. Easy plays carelessly. Hard tries out several whole turns, imagines the reply to each, and picks the best.
  // Hard never cheats: it plans only with what it can see, and rolls its own dice.
  const EASY = { noise: 1500, care: 1 }, TRIES = [[40, null], [40, 15], [40, 4]];
  const worthOf = (s, me) => {
    if (s.win !== null) return !foe(s, s.win, me) ? 1e7 : -1e7; let v = 0; const w = { 2: 1, 3: 0.7, 4: 0.55 }[s.co.length], sg = (o) => (o === me ? 1 : o < 0 ? -1 : foe(s, o, me) ? -w : w), rest = (a) => left(s).reduce((n, o) => n + sg(o) * a[o], 0); // hurting one of several rivals counts for less
    for (const u of s.units) { v += sg(u.o) * U[u.k].c * (0.25 + 0.75 * u.hp / 100); for (const q of u.cargo || []) v += sg(u.o) * U[q.k].c * 0.9; }
    s.own.forEach((o, i) => { if (o >= 0 && o !== null) v += sg(o) * 5000; });
    for (const i in s.caps) { const c = s.caps[i], q = byId(s, c.u), n = capNeed(grid(s.map).t[i]); if (q) v += sg(q.o) * (1 - c.left / n) * (n > 20 ? 20000 : 4000); }
    if (!alive(s, me)) return -1e7;
    return v + rest(s.funds) * 0.8 + rest(s.meter) * (s.co[0] ? 0.2 : 0);
  };
  // Plays the rest of the turn on a copy. steps: what it did, and how the board looked before each step
  const board = (s, me) => s.units.filter((u) => u.o === me || sees(s, u, me)).map((u) => [u.id, u.x, u.y, u.hp, u.d, (u.cargo || []).length].join()).sort().join(";") + s.funds[me];
  const turnOut = (s, how, steps) => { const o = s.turn; for (let n = 0; n < 200 && s.win === null && s.turn === o; n++) { const a = basic(s, how); if (steps) steps.push([board(s, o), a]); act(s, a); } };
  let plans = null; // the rest of the chosen turn, followed until a fight or an ambush turns out differently
  function hard(s) {
    const me = s.turn, now = board(s, me);
    if (plans && plans.s === s && plans.steps.length && plans.steps[0][0] === now) return plans.steps.shift()[1];
    const seen = { ...s, units: s.units.filter((u) => u.o === me || sees(s, u, me)), own: veiled(s) ? s.known[me] : s.own, sure: s.pow.map((p, q) => !!p && led(s, q)) }, text = JSON.stringify(seen);
    if (!seen.units.some((u) => u.o >= 0 && foe(s, u.o, me))) return basic(s); // nobody in sight
    let best = null;
    for (const [noise, care] of TRIES) {
      const t = JSON.parse(text), steps = []; t.seed = Math.floor(Math.random() * 2 ** 32);
      turnOut(t, { noise, care }, steps); for (let q = left(t).length; q > 1 && t.win === null && t.turn !== me; q--) turnOut(t, STYLE); // everyone's reply
      const v = worthOf(t, me); if (!best || v > best.v) best = { v, steps };
    }
    plans = { s, steps: best.steps }; return plans.steps.shift()[1];
  }
  const think = (s, level) => (level === "easy" ? basic(s, EASY) : level === "hard" ? hard(s) : basic(s));

  root.FP = { eye: (k) => SIGHT[k], castle, lair, coOf, snowing, METEOR, needReg, fits, weather, guard, price, shop, ranged, melee, costOf, taken, offered, skies, foe, crew, copies, alive, left, WATCH, HIDE, ARMOR, ridden, led, clearTiles, CLASS, armed, onFoot, gridId, REV, around, dist, sea, land, home, naval, veiled, takes, tally, dropTiles, SIGHT, seenTiles, notices, sees, MAPS, TER, U, CO, ORDER, need, capNeed, grid, newGame, act, think, reach, pathTo, canStop, targets, forecast, at, byId, moveOf, rangeOf, capRate, props, hp10, foot };
})(typeof window === "undefined" ? globalThis : window);
