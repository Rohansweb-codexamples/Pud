/* PUDScript v2 compiler + tiny runtime helpers. No dependencies. */
(function (root) {
  "use strict";
  const number = s => /^-?(?:\d+\.?\d*|\.\d+)$/.test(s) ? Number(s) : null;
  function tokens(line, lineNo) {
    const out=[]; let i=0;
    while(i<line.length){
      if(/\s/.test(line[i])){i++;continue;}
      if(line[i]==="#" && line[i+1]==="#") break;
      if(line[i]==='"'){
        let j=i+1, value="", closed=false;
        while(j<line.length){if(line[j]==="\\"){j++;if(j<line.length)value+=line[j++];}else if(line[j]==='"'){closed=true;j++;break;}else value+=line[j++];}
        if(!closed) throw new Error("Line "+lineNo+": unterminated string.");
        out.push({type:"string",value});i=j;continue;
      }
      const pair=line.slice(i,i+2);
      if(["==","!=",">=","<="].includes(pair)){out.push({type:"symbol",value:pair});i+=2;continue;}
      if("{}=;><".includes(line[i])){out.push({type:"symbol",value:line[i++]});continue;}
      const m=line.slice(i).match(/^[A-Za-z_][A-Za-z0-9_-]*/);
      if(m){out.push({type:"word",value:m[0]});i+=m[0].length;continue;}
      const n=line.slice(i).match(/^-?(?:\d+\.?\d*|\.\d+)/);
      if(n){out.push({type:"number",value:Number(n[0])});i+=n[0].length;continue;}
      throw new Error("Line "+lineNo+": unexpected character '"+line[i]+"'.");
    }
    return out;
  }
  function parse(source) {
    const lines=String(source).replace(/\r/g,"").split("\n");
    const ast={version:2,title:"Untitled PUD game",screen:{width:960,height:540,background:"#101827"},player:null,platforms:[],collectibles:[],goal:null,variables:{},events:[]};
    let block=null, blockLine=0;
    const required=(t,n,line)=>{if(t.length<n)throw new Error("Line "+line+": expected more values.");};
    for(let i=0;i<lines.length;i++){
      const raw=lines[i].trim(); if(!raw||raw.startsWith("##"))continue;
      const t=tokens(raw,i+1);if(!t.length)continue;
      const words=t.map(x=>x.value);
      if(block){
        if(words[0]==="}"){
          if(block.kind==="event")ast.events.push(block.value);
          else if(block.kind==="player")ast.player=block.value;
          else if(block.kind==="platform")ast.platforms.push(block.value);
          else if(block.kind==="collectible")ast.collectibles.push(block.value);
          else if(block.kind==="goal")ast.goal=block.value;
          block=null;continue;
        }
        const v=block.value;
        if(block.kind==="event"){
          const op=words[0];
          if(op==="add"||op==="set"){required(t,3,i+1);if(!Object.prototype.hasOwnProperty.call(ast.variables,words[1]))throw new Error("Line "+(i+1)+": unknown variable '"+words[1]+"'. Declare it with let first.");v.actions.push({op,name:words[1],value:t[2].value});}
          else if(op==="message"){required(t,2,i+1);v.actions.push({op,text:t[1].value});}
          else if(op==="play"){required(t,2,i+1);v.actions.push({op,sound:words[1]});}
          else throw new Error("Line "+(i+1)+": unsupported event command '"+op+"'.");
        }else{
          const key=words[0];
          if(key==="at"){required(t,3,i+1);v.x=t[1].value;v.y=t[2].value;}
          else if(key==="size"){required(t,3,i+1);v.width=t[1].value;v.height=t[2].value;}
          else if(key==="speed"||key==="jump"||key==="radius"){required(t,2,i+1);v[key]=t[1].value;}
          else if(key==="color"){required(t,2,i+1);v.color=t[1].value;}
          else throw new Error("Line "+(i+1)+": unknown "+block.kind+" property '"+key+"'.");
        }
        continue;
      }
      const cmd=words[0];
      if(cmd==="game"){required(t,2,i+1);ast.title=t[1].value;}
      else if(cmd==="screen"){required(t,4,i+1);ast.screen={width:t[1].value,height:t[2].value,background:t[3].value};}
      else if(cmd==="let"){required(t,4,i+1);if(words[2]!=="=")throw new Error("Line "+(i+1)+": use let name = value.");if(Object.prototype.hasOwnProperty.call(ast.variables,words[1]))throw new Error("Line "+(i+1)+": variable already declared.");ast.variables[words[1]]=t[3].value;}
      else if(["player","platform","collectible","goal"].includes(cmd)){
        required(t,3,i+1);if(words[2]!=="{")throw new Error("Line "+(i+1)+": expected '{' after "+cmd+" name.");
        if(cmd==="player"&&ast.player)throw new Error("Line "+(i+1)+": only one player is supported in PUDScript 2.0.");
        if(cmd==="goal"&&ast.goal)throw new Error("Line "+(i+1)+": only one goal is supported in PUDScript 2.0.");
        const defaults=cmd==="player"?{speed:4,jump:11}:cmd==="collectible"?{radius:12}:{};
        block={kind:cmd,value:{name:words[1],...defaults}};blockLine=i+1;
      }
      else if(cmd==="on"){
        required(t,3,i+1);if(words[2]!=="{")throw new Error("Line "+(i+1)+": expected 'on event {'.");
        if(!["collect","win","start"].includes(words[1]))throw new Error("Line "+(i+1)+": supported events are collect, win and start.");
        block={kind:"event",value:{event:words[1],target:words[1]==="collect"?(words[3]||"*"):"*",actions:[]}};
      }
      else throw new Error("Line "+(i+1)+": unknown statement '"+cmd+"'.");
    }
    if(block)throw new Error("Line "+blockLine+": block is missing a closing '}'.");
    if(!ast.player)throw new Error("Missing player block.");
    if(!ast.goal)throw new Error("Missing goal block.");
    if(!ast.platforms.length)throw new Error("Add at least one platform block.");
    if(!ast.collectibles.length)throw new Error("Add at least one collectible block.");
    const dims=[ast.screen.width,ast.screen.height,ast.player.x,ast.player.y,ast.player.width,ast.player.height,ast.player.speed,ast.goal.x,ast.goal.y,ast.goal.width,ast.goal.height];
    if(dims.some(x=>typeof x!=="number"||!Number.isFinite(x)))throw new Error("Screen, player and goal coordinates must be numbers.");
    if(ast.screen.width<160||ast.screen.height<120)throw new Error("Screen must be at least 160 × 120.");
    if(!/^#[0-9a-f]{6}$/i.test(ast.screen.background))throw new Error("Screen background must be a six-digit hex colour.");
    return ast;
  }
  function compile(source) {
    const ast=parse(source);
    const scene={pud:1,title:ast.title,screen:ast.screen,player:{...ast.player},platforms:ast.platforms.map(p=>({...p})),collectibles:ast.collectibles.map(c=>({...c})),goal:{...ast.goal}};
    const bytecode=ast.events.map(e=>({event:e.event,target:e.target,actions:e.actions.map(a=>({...a}))}));
    return {format:"PUDScript",version:"2.0",scene,variables:{...ast.variables},bytecode,ast};
  }
  function fire(program,event,target,context) {
    const state=context||{variables:{...program.variables},messages:[],sounds:[]};
    for(const handler of program.bytecode){
      if(handler.event!==event)continue;
      if(event==="collect"&&handler.target!=="*"&&handler.target!==target)continue;
      for(const action of handler.actions){
        if(action.op==="add")state.variables[action.name]=Number(state.variables[action.name])+Number(action.value);
        if(action.op==="set")state.variables[action.name]=action.value;
        if(action.op==="message")state.messages.push(action.text);
        if(action.op==="play")state.sounds.push(action.sound);
      }
    }
    return state;
  }
  root.PUDScript={parse,compile,fire};
})(typeof globalThis!=="undefined"?globalThis:window);
