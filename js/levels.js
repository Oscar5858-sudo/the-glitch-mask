/* English-only level data. Coordinates are percentages of the 3:4 portrait.
   Play order matters: levels 2 and 5 are real callers, the rest are deepfakes.
   Difficulty rises 1 -> 6; hotspot radius shrinks as the tells get subtler.
   voice: per-caller speech profile (gender hint, pitch and rate multipliers) so the
   synthetic voice matches the person on screen as closely as the device allows.
   mouth: centre of the mouth, used to place the speaking/lip-lag overlay. */
const LEVELS=[
 {id:1,file:'assets/level1.jpg',video:'assets/avatar1.mp4',who:{en:'MR. DIRECTOR'},label:{en:'Video call from work'},emoji:'👔',voice:{gender:'m',pitch:.86,rate:1.05},mouth:{x:49,y:41},scenario:{en:[]},isReal:false,hotspots:[
  {x:49,y:30.5,r:13,glitch:'flicker',lesson:{en:''}},{x:49,y:41,r:8,glitch:'tear',lesson:{en:''}},{x:73,y:33,r:7,glitch:'fringe',lesson:{en:''}},{x:48,y:54,r:9,glitch:'fringe',lesson:{en:''}},{x:49,y:17,r:9,glitch:'smear',lesson:{en:''}}
 ]},
 {id:2,file:'assets/level2.jpg',who:{en:'HELEN (COLLEAGUE)'},label:{en:'Video call from work'},emoji:'💼',voice:{gender:'f',pitch:1,rate:.97},mouth:{x:49,y:44},scenario:{en:[]},isReal:true,hotspots:[
  {x:39,y:30,r:7,check:true,lesson:{en:''}},{x:59,y:30,r:7,check:true,lesson:{en:''}},{x:49,y:46,r:7,check:true,lesson:{en:''}},{x:67,y:41,r:6,check:true,lesson:{en:''}},{x:49,y:61,r:8,check:true,lesson:{en:''}}
 ]},
 {id:3,file:'assets/level4.jpg',who:{en:'NINA (OLD FRIEND)'},label:{en:'Video call from a friend'},emoji:'💸',voice:{gender:'f',pitch:1.12,rate:1.07},mouth:{x:52,y:43},scenario:{en:[]},isReal:false,hotspots:[
  {x:52,y:31,r:12,glitch:'flicker',lesson:{en:''}},{x:52,y:43,r:8,glitch:'tear',lesson:{en:''}},{x:50,y:21,r:9,glitch:'smear',lesson:{en:''}},{x:32,y:42,r:8,glitch:'warp',lesson:{en:''}},{x:50,y:55,r:9,glitch:'fringe',lesson:{en:''}}
 ]},
 {id:4,file:'assets/level3.jpg',who:{en:'DAD (YOUR FATHER)'},label:{en:'Video call from family'},emoji:'🧔',voice:{gender:'m',pitch:.82,rate:.84},mouth:{x:45,y:44},scenario:{en:[]},isReal:false,hotspots:[
  {x:44,y:32,r:11,glitch:'flicker',lesson:{en:''}},{x:45,y:43,r:7,glitch:'tear',lesson:{en:''}},{x:30,y:35,r:6,glitch:'smear',lesson:{en:''}},{x:45,y:18,r:8,glitch:'shimmer',lesson:{en:''}},{x:72,y:35,r:6,glitch:'fringe',lesson:{en:''}},{x:45,y:52,r:8,glitch:'warp',lesson:{en:''}}
 ]},
 {id:5,file:'assets/level5.jpg',who:{en:'SAM (FRIEND)'},label:{en:'Video call from a friend'},emoji:'🥾',voice:{gender:'m',pitch:.96,rate:1.04},mouth:{x:50,y:45},scenario:{en:[]},isReal:true,hotspots:[
  {x:38,y:33,r:7,check:true,lesson:{en:''}},{x:59,y:33,r:7,check:true,lesson:{en:''}},{x:51,y:46,r:7,check:true,lesson:{en:''}},{x:74,y:42,r:6,check:true,lesson:{en:''}},{x:51,y:66,r:8,check:true,lesson:{en:''}}
 ]},
 {id:6,file:'assets/level6.jpg',who:{en:'AUNT MARIA (ABROAD)'},label:{en:'Video call from family'},emoji:'🧣',voice:{gender:'f',pitch:1.04,rate:.82},mouth:{x:50,y:48},scenario:{en:[]},isReal:false,hotspots:[
  {x:49,y:38,r:11,glitch:'shimmer',lesson:{en:''}},{x:50,y:48,r:7,glitch:'warp',lesson:{en:''}},{x:50,y:23,r:8,glitch:'smear',lesson:{en:''}},{x:28,y:45,r:7,glitch:'fringe',lesson:{en:''}},{x:50,y:59,r:8,glitch:'warp',lesson:{en:''}},{x:50,y:54,r:6,glitch:'tear',lesson:{en:''}}
 ]}
];
const RANKS=[{min:90,en:'Deepfake Slayer'},{min:70,en:'Scam Hunter'},{min:50,en:'Sharp Eyes'},{min:30,en:'Cautious'},{min:0,en:'Easy Target'}];
const OUTCOMES={fake:{trust:{verdict:{en:''},head:{en:''},facts:{en:[]}},verify:{verdict:{en:''},head:{en:''},facts:{en:[]}},report:{verdict:{en:''},head:{en:''},facts:{en:[]}}},real:{trust:{verdict:{en:''},head:{en:''},facts:{en:[]}},verify:{verdict:{en:''},head:{en:''},facts:{en:[]}},report:{verdict:{en:''},head:{en:''},facts:{en:[]}}}};
