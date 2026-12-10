/* English-only level data. Coordinates are percentages of the 3:4 portrait. */
const LEVELS=[
 {id:1,file:'assets/level1.jpg',who:{en:'MR. DIRECTOR'},label:{en:'Video call from work'},emoji:'👔',scenario:{en:[]},isReal:false,hotspots:[
  {x:48,y:29,r:10,glitch:'blink',lesson:{en:''}},{x:50,y:48,r:10,glitch:'lips',lesson:{en:''}},{x:79,y:39,r:8,glitch:'ear',lesson:{en:''}},{x:51,y:65,r:12,glitch:'neck',lesson:{en:''}},{x:36,y:73,r:11,glitch:'collar',lesson:{en:''}}
 ]},
 {id:2,file:'assets/level2.jpg',who:{en:'SARA (GRANDDAUGHTER)'},label:{en:'Video call from family'},emoji:'👓',scenario:{en:[]},isReal:false,hotspots:[
  {x:21,y:30,r:10,glitch:'hair',lesson:{en:''}},{x:53,y:34,r:13,glitch:'glasses',lesson:{en:''}},{x:79,y:52,r:8,glitch:'earring',lesson:{en:''}},{x:33,y:48,r:11,glitch:'smooth',lesson:{en:''}},{x:51,y:59,r:10,glitch:'lips subtle',lesson:{en:''}}
 ]},
 {id:3,file:'assets/level3.jpg',who:{en:'BABA (GRANDFATHER)'},label:{en:'Video call from family'},emoji:'🧔',scenario:{en:[]},isReal:true,hotspots:[]}
];
const RANKS=[{min:90,en:'Deepfake Slayer'},{min:70,en:'Scam Hunter'},{min:50,en:'Sharp Eyes'},{min:30,en:'Cautious'},{min:0,en:'Easy Target'}];
const OUTCOMES={fake:{trust:{verdict:{en:''},head:{en:''},facts:{en:[]}},verify:{verdict:{en:''},head:{en:''},facts:{en:[]}},report:{verdict:{en:''},head:{en:''},facts:{en:[]}}},real:{trust:{verdict:{en:''},head:{en:''},facts:{en:[]}},verify:{verdict:{en:''},head:{en:''},facts:{en:[]}},report:{verdict:{en:''},head:{en:''},facts:{en:[]}}}};
