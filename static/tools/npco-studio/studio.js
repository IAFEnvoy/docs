// Browser host only. ApricityScreen binds the same document from Java without a JS dependency.
(function () {
    if (typeof FileReader === "undefined" || typeof HTMLDocument === "undefined") return;
    const $ = id => document.getElementById(id);
    const status = message => $("status").textContent = message;
    const positions = new Map(), undo = [], redo = [], group = new Set();
    let saved, behaviors={}, projectActor, projectLook, projectTalk, projectTalkLayout={},projectShop,projectSite,projectSchedule;
    const snapshot=()=>({graph,positions:structuredClone(positions),fileName,behaviors,projectActor,projectLook,projectTalk,projectTalkLayout,projectShop,projectSite,projectSchedule});
    const fingerprint=()=>JSON.stringify([graph,Object.fromEntries(positions),behaviors,projectActor,projectLook,projectTalk,projectTalkLayout,projectShop,projectSite,projectSchedule]);
    function checkpoint(before) {
        undo.push(before);
        if (undo.length>40) undo.shift();
        redo.length=0;
    }
    function title() {
        $("name").textContent="离线 / "+fileName+(saved===fingerprint()?"":" *");
    }
    let graph = {initial:"idle", states:{idle:{}}}, selected = "idle", edge = -1;
    let source, linking = false, zoom = 1, fileName = "machine.json";
    const copy = value => JSON.parse(JSON.stringify(value));
    const validId = key => typeof key === "string" && /^[a-z0-9_-]{1,80}$/.test(key);
    const object = value => value !== null && typeof value === "object" && !Array.isArray(value);
    function validate(value) {
        if (!object(value) || !object(value.states) || !validId(value.initial) || !Object.hasOwn(value.states,value.initial))
            throw Error("缺少初始节点");
        const nodes = value.states;
        for (const [key,node] of Object.entries(nodes)) {
            if (!validId(key) || !object(node)) throw Error("非法节点：" + key);
            let name = key;
            for (let depth=0; name !== undefined; depth++) {
                if (!validId(name) || !Object.hasOwn(nodes,name) || depth >= 16)
                    throw Error(key + "：父节点缺失、循环或层级超过 16");
                name = nodes[name].parent;
            }
            if (node.transitions !== undefined && (!Array.isArray(node.transitions) || node.transitions.length>128))
                throw Error(key + "：transitions 需要数组，最多 128 条");
            for (const rule of node.transitions || []) {
                if (!object(rule) || !validId(rule.target) || !Object.hasOwn(nodes,rule.target))
                    throw Error(key + "：连线目标不存在");
                if (rule.after !== undefined && (!Number.isInteger(rule.after) || rule.after < 0))
                    throw Error(key + "：after 必须为非负整数");
            }
        }
    }

    function safe(action) {
        try { action(); } catch (error) { status(error.message); }
    }
    const fields = () => selected === null ? [] : edge < 0 ? ["behavior","parent"] : ["event","target","after","priority"];
    let originals = [];
    function ready() {
        if (!rulesChanged() && $("source").value === source && fields().every((_,i)=>$("field"+i).value.trim()===originals[i])) return true;
        status("请先应用或放弃属性修改");
        return false;
    }
    function select(name, index=-1) {
        if (name===null || selected!==name || edge!==index)hook=null;
        closePicker();
        group.clear();
        selected = name;
        edge = index;
        linking = false;
        let part = name === null ? graph : graph.states[name];
        if (edge >= 0) part = part.transitions[edge];
        $("selection").textContent = name === null ? "整图 JSON" : edge < 0 ? "节点 / " + name : name + " → " + part.target;
        try {renderRules(part);} catch(error) {hook=null;renderRules(part);status(error.message);}
        $("edit-behavior").textContent=part.behavior?"编辑行为副本":"新建节点行为";
        $("edit-behavior").style.display=name!==null && edge<0?"block":"none";
        $("fields").style.display = name === null ? "none" : "block";
        $("extra").style.display = edge < 0 ? "none" : "block";
        $("label0").textContent = edge < 0 ? "行为 / behavior" : "事件 / event";
        $("label1").textContent = edge < 0 ? "父节点 / parent" : "目标节点 / target";
        originals = fields().map((key,i)=>$("field"+i).value=String(part[key] ?? ""));
        $("source").value = source = JSON.stringify(part,null,2);
        draw();
    }
    function commit(next, key, index=-1, before=snapshot()) {
        validate(next);
        checkpoint(before);
        for (const id of positions.keys()) if(!Object.hasOwn(next.states,id)) positions.delete(id);
        graph=next;
        select(key,index);
        status("本地草稿 · 导出后请在游戏内校验");
    }
    function history(from,to) {
        if (!from.length) return;
        to.push(snapshot());
        const previous=from.pop();
        graph=previous.graph;
        fileName=previous.fileName;
        behaviors=previous.behaviors;
        projectActor=previous.projectActor;
        projectLook=previous.projectLook;
        projectTalk=previous.projectTalk;
        projectTalkLayout=previous.projectTalkLayout;
        projectShop=previous.projectShop;
        projectSite=previous.projectSite;projectSchedule=previous.projectSchedule;
        positions.clear();
        previous.positions.forEach((point,key)=>positions.set(key,point));
        select(graph.initial);
    }
    function item(cls,label,x,y,w,h) {
        const element=document.createElement(label ? "button" : "div");
        element.className=cls.includes("node") ? "card "+cls : cls;
        element.textContent=label;
        element.style.cssText="left:"+x+"px;top:"+y+"px;width:"+w+"px;height:"+h+"px";
        $("canvas").append(element);
        return element;
    }
    function draw() {
        const canvas=$("canvas");
        canvas.replaceChildren();
        canvas.style.transformOrigin="0 0";
        canvas.style.transform="scale("+zoom+")";
        const keys=Object.keys(graph.states);
        keys.forEach((key,i)=>{
            if (!positions.has(key)) positions.set(key,{x:36+i%3*270,y:50+Math.floor(i/3)*210});
        });
        let width=2000,height=1400;
        for(const key of keys) {
            const pos=positions.get(key);
            width=Math.max(width,pos.x+300);
            height=Math.max(height,pos.y+230+30*(graph.states[key].transitions||[]).length);
        }
        canvas.style.width=width+"px";
        canvas.style.height=height+"px";
        const labels = new Set();
        for (const key of keys) {
            const from=positions.get(key);
            (graph.states[key].transitions||[]).forEach((rule,index)=>{
                const to=positions.get(rule.target);
                const x=from.x+79, y=from.y+68, end=to.x+79;
                let mid=y+24+30*index;
                while(labels.has((x+end)+":"+mid)) mid+=30;
                labels.add((x+end)+":"+mid);
                item("wire","",x,y,2,mid-y);
                item("wire","",Math.min(x,end),mid,Math.abs(end-x),2);
                item("wire","",end,Math.min(mid,to.y+34),2,Math.abs(mid-to.y-34));
                const label=item("edge",(rule.event||"tick")+" → "+rule.target,(x+end)/2-84,mid-12,168,26);
                label.onclick=()=>{if(ready())select(key,index);};
            });
        }
        for (const key of keys) {
            const pos=positions.get(key);
            const node=item(key===selected?"node chosen":group.has(key)?"node grouped":"node",(key===graph.initial?"◆ ":"")+key,pos.x,pos.y,158,68);
            node.id="node-"+key;
            node.onpointerdown=e=>{
                if (e.button!==0 || !ready()) return;
                if (linking) {
                    const next=copy(graph), state=next.states[selected];
                    const rules=state.transitions || (state.transitions=[]);
                    rules.push({target:key,after:20});
                    safe(()=>commit(next,selected,rules.length-1));
                    return;
                }
                if(e.shiftKey) {
                    if(!group.size && selected)group.add(selected);
                    if(!group.delete(key))group.add(key);
                    selectGroup();
                    return;
                }
                const ox=e.clientX,oy=e.clientY, before=snapshot();
                const keys=group.has(key)?[...group]:[key];
                let moved=false;
                node.setPointerCapture(e.pointerId);
                node.onpointermove=m=>{
                    const scale=zoom*uiScale/100;
                    let dx=(m.clientX-ox)/scale,dy=(m.clientY-oy)/scale;
                    if(!moved && Math.abs(dx)+Math.abs(dy)<4)return;
                    moved=true;
                    for(const id of keys) {
                        const start=before.positions.get(id);
                        dx=Math.max(-start.x,Math.min(8192-start.x,dx));
                        dy=Math.max(-start.y,Math.min(8192-start.y,dy));
                    }
                    for(const id of keys) {
                        const start=before.positions.get(id), item=positions.get(id);
                        item.x=Math.round(start.x+dx);
                        item.y=Math.round(start.y+dy);
                        $("node-"+id).style.left=item.x+"px";
                        $("node-"+id).style.top=item.y+"px";
                    }
                };
                node.onlostpointercapture=()=>{
                    node.onpointermove=null;
                    if(moved)checkpoint(before);
                    if(moved && group.has(key))draw();else select(key);
                };
            };
        }
        title();
    }
    function selectGroup() {
        const keys=[...group];
        if(keys.length)select(keys[0]);
        keys.forEach(key=>group.add(key));
        draw();
        status("已选 "+keys.length+" 个节点 · 拖动任一选中节点移动整组，属性只编辑主节点");
    }
    const board=$("board");
    board.addEventListener("pointerdown",e=>{
        const pan=e.button===1;
        if(!pan && (e.target!==$("canvas") || e.button!==0 || !ready()))return;
        e.preventDefault();
        const x=e.clientX,y=e.clientY,left=board.scrollLeft,top=board.scrollTop;
        const b=$("canvas").getBoundingClientRect(), scale=zoom*uiScale/100;
        const marquee=pan?null:item("marquee","",0,0,0,0);
        if(!pan)group.clear();
        board.setPointerCapture(e.pointerId);
        board.onpointermove=m=>{
            if(pan){
                board.scrollLeft=left+(x-m.clientX)*100/uiScale;
                board.scrollTop=top+(y-m.clientY)*100/uiScale;
                return;
            }
            const l=(Math.min(x,m.clientX)-b.left)/scale,t=(Math.min(y,m.clientY)-b.top)/scale;
            const w=Math.abs(x-m.clientX)/scale,h=Math.abs(y-m.clientY)/scale;
            Object.assign(marquee.style,{left:l+"px",top:t+"px",width:w+"px",height:h+"px"});
            group.clear();
            for(const [key,pos] of positions)if(pos.x<=l+w && pos.x+158>=l && pos.y<=t+h && pos.y+68>=t)group.add(key);
        };
        board.onlostpointercapture=()=>{
            board.onpointermove=null;
            board.onlostpointercapture=null;
            if(!pan)selectGroup();
        };
    });
    let plan,planIndex,planBase,planInitial={},planRule=false;
    const siteEl=k=>$("site-"+k),siteOpen=()=>siteEl("panel").style.display==="block";
    const siteModes=["fixed","random_slots","random_replenish"];
    const siteFields=["dimension","x","y","z","yaw","radius","count","interval"];
    let siteEnabled,siteMode,siteBase,pointId,points,siteRoutes,routeName;
    const route=()=>siteEl("route").value.split(/[,，]/).map(v=>v.trim()).filter(Boolean);
    const currentPaths=()=>new Map(siteRoutes).set(routeName,route());
    const validRoute=k=>k!=="default"&&/^[a-z0-9_-]{1,32}$/.test(k);
    function chooseRoute(name){
        routeName=name;
        siteEl("route").value=siteRoutes.get(name).join(",");
        siteEl("route-label").textContent=name+" · 巡逻顺序（最多 16 站）";
        siteEl("routes").replaceChildren(...[...siteRoutes.keys()].map(k=>{
            const btn=document.createElement("button");
            btn.textContent=k;btn.className="button button-small "+(k===name?"button-primary":"button-normal");
            btn.onclick=()=>{siteRoutes=currentPaths();chooseRoute(k);};
            return btn;
        }));
    }
    siteEl("route-add").onclick=()=>{
        const k=siteEl("route-name").value.trim();
        if(!validRoute(k)||siteRoutes.has(k)||siteRoutes.size>=9)return siteEl("message").textContent="名称无效、重复或超过 8 条附加路线";
        siteRoutes=currentPaths().set(k,[]);siteEl("route-name").value="";chooseRoute(k);
    };
    siteEl("route-delete").onclick=()=>{
        if(routeName==="default")return siteEl("message").textContent="不能删除默认路线";
        siteRoutes.delete(routeName);chooseRoute("default");
    };
    function pointDraft(){
        const num=k=>siteEl(k).value.trim()===""?NaN:Number(siteEl(k).value);
        return {dimension:siteEl("dimension").value.trim(),position:["x","y","z"].map(num),
            yaw:num("yaw"),radius:num("radius")};
    }
    function selectPoint(name){
        pointId=name;
        const a=points.get(name);
        [a.dimension,...a.position,a.yaw??0,a.radius??2].forEach((v,i)=>siteEl(siteFields[i]).value=v);
        siteEl("title").textContent="当前地点 · npco_studio:local"+(name==="local"?"":"/"+name);
        siteEl("list").replaceChildren(...[...points.keys()].map(k=>{
            const btn=document.createElement("button");
            btn.textContent=k;btn.className="button button-small "+(k===name?"button-primary":"button-normal");
            btn.onclick=()=>{points.set(pointId,pointDraft());selectPoint(k);};
            return btn;
        }));
    }
    const validPoint=k=>k!=="local"&&/^[a-z0-9_-]{1,32}$/.test(k);
    siteEl("add").onclick=()=>{
        const k=siteEl("name").value.trim();
        if(!validPoint(k)||points.has(k)||points.size>=33)return siteEl("message").textContent="名称无效、重复或超过 32 个附加地点";
        points.set(pointId,pointDraft());points.set(k,pointDraft());siteEl("name").value="";selectPoint(k);
    };
    siteEl("append").onclick=()=>{
        if(route().length>=16)return siteEl("message").textContent="最多 16 站";
        siteEl("route").value=[...route(),pointId].join(",");
    };
    siteEl("undo").onclick=()=>siteEl("route").value=route().slice(0,-1).join(",");
    siteEl("delete").onclick=()=>{
        if(pointId==="local"||[...currentPaths().values()].some(stops=>stops.includes(pointId)))return siteEl("message").textContent="不可删除主锚点或路线中的站点";
        points.delete(pointId);selectPoint("local");
    };
    const siteSignature=()=>JSON.stringify([siteEnabled,siteMode,siteEl("count").value,siteEl("interval").value,[...currentPaths()],
        [...points].map(([k,v])=>[k,k===pointId?pointDraft():v])]);
    const siteDirty=()=>siteOpen()&&siteSignature()!==siteBase;
    for(const k of ["here","aim","mark","world"])siteEl(k).style.display="none";
    siteEl("save").textContent="写入工程";
    siteEl("copy").textContent="下载地点";
    function validateSite(site){
        const extra=site.points??{}, stops=site.route??[],paths=site.routes??{};
        if(typeof paths!=="object"||Array.isArray(paths)||Object.keys(paths).length>8)throw Error("最多 8 条附加路线");
        for(const [name,ids] of Object.entries(paths)){
            if(!validRoute(name)||!Array.isArray(ids)||ids.length>16||ids.some(k=>typeof k!=="string"||k!=="local"&&!Object.hasOwn(extra,k)))
                throw Error("请检查巡逻路线 "+name);
        }
        if(Array.isArray(extra)||typeof extra!=="object"||Object.keys(extra).length>32||
            !Array.isArray(stops)||stops.length>16||stops.some(k=>typeof k!=="string"||k!=="local"&&!Object.hasOwn(extra,k)))
            throw Error("检查巡逻站 ID，最多 16 站");
        for(const [k,a] of Object.entries(extra)){
            if(!validPoint(k)||a.dimension!==site.anchor.dimension)throw Error("附加地点名称无效或维度不一致");
            validateSite({anchor:a});
        }
        const a=site.anchor, pos=a?.position, r=a?.radius??2;
        if(!/^[a-z0-9_.-]+:[a-z0-9_./-]+$/.test(a?.dimension)||!Array.isArray(pos)||pos.length!==3||
            !pos.every((v,i)=>Number.isFinite(v)&&Math.abs(v)<(i===1?20000000:30000000))||!Number.isFinite(a.yaw??0))
            throw Error("请检查维度、坐标和角度");
        if(!siteModes.includes(site.mode??"fixed")||typeof(site.enabled??false)!=="boolean"||
            !Number.isFinite(r)||r<((site.mode??"fixed")==="fixed"?0:2)||r>512)throw Error("请检查生成模式与半径（随机至少 2，最大 512）");
        for(const [k,max] of [["count",64],["interval",72000]]){
            const v=site[k]??1;
            if(!Number.isInteger(v)||v<1||v>max)throw Error(k+" 范围 1–"+max);
        }
    }
    function siteLabels(){
        siteEl("enabled").textContent="自动生成 · "+(siteEnabled?"开":"关");
        siteEl("mode").textContent=["固定点","随机 · 固定居民","随机 · 死亡补员"][siteMode];
        siteEl("description").textContent=["使用锚点所在格与朝向。","死亡后恢复原实例。","死亡后由新实例补位。"][siteMode];
    }
    bind("site-open",()=>{
        const s=projectSite??{},a=s.anchor??{};
        siteMode=siteModes.indexOf(s.mode??"fixed");siteEnabled=s.enabled??false;
        [a.dimension??"minecraft:overworld",...a.position??[0,64,0],a.yaw??0,a.radius??(s.anchor?2:8),s.count??1,s.interval??200]
            .forEach((v,i)=>siteEl(siteFields[i]).value=v);
        points=new Map([["local",pointDraft()],...Object.entries(s.points??{})]);
        siteRoutes=new Map([["default",s.route??[]],...Object.entries(s.routes??{})]);
        siteEl("route-name").value="";
        chooseRoute("default");
        siteEl("name").value="";
        selectPoint("local");
        siteLabels();siteBase=siteSignature();siteEl("panel").style.display="block";
        siteEl("message").textContent="离线编辑 · 手动填写坐标";
    });
    siteEl("mode").onclick=()=>{siteMode=(siteMode+1)%3;siteLabels();};
    siteEl("enabled").onclick=()=>{siteEnabled=!siteEnabled;siteLabels();};
    siteEl("back").onclick=()=>{if(!siteDirty()||confirm("放弃地点草稿？"))siteEl("panel").style.display="none";};
    for(const id of ["save","copy"])siteEl(id).onclick=()=>{
        try{
            const num=k=>siteEl(k).value.trim()===""?NaN:Number(siteEl(k).value);
            points.set(pointId,pointDraft());
            const site={anchor:points.get("local"),points:Object.fromEntries([...points].filter(([k])=>k!=="local")),
                route:currentPaths().get("default"),routes:Object.fromEntries([...currentPaths()].filter(([k])=>k!=="default")),
                mode:siteModes[siteMode],enabled:siteEnabled,count:num("count"),interval:num("interval")};
            validateSite(site);
            if(id==="copy")return download(site,"site.json");
            checkpoint(snapshot());projectSite=site;siteBase=siteSignature();title();
            siteEl("message").textContent="已写入，请返回画布下载工程";
        }catch(e){siteEl("message").textContent=e.message;}
    };
    const planEl=key=>$("schedule-"+key);
    const scheduleOpen=()=>planEl("panel").style.display==="block";
    const planValue=key=>planEl(key).value.trim();
    const planChanged=key=>planInitial[key]!==planValue(key);
    const planMessage=text=>planEl("message").textContent=text;
    const scheduleDirty=()=>scheduleOpen()&&(planBase!==JSON.stringify(plan)||Object.keys(planInitial).some(planChanged)||(planRule&&rulesChanged()));
    const planButton=(key,action)=>planEl(key).onclick=()=>{try{action();}catch(e){planMessage(e.message);}};
    const planFill=(key,value)=>planEl(key).value=planInitial[key]=String(value);
    const planReady=()=>{if(planRule&&rulesChanged())throw Error("请先应用规则修改");};
    function validateSchedule(tree){
        if(!object(tree))throw Error("日程必须是对象");
        if(tree.periods===undefined)tree.periods=[];
        if(!Array.isArray(tree.periods)||tree.periods.length>128)throw Error("最多 128 个时段");
        const valid=id=>typeof id==="string"&&/^([a-z0-9_.-]+:)?[a-z0-9_./-]+$/.test(id);
        if("fallback" in tree&&!valid(tree.fallback))throw Error("空档行为 ID 无效");
        if("interrupt" in tree&&typeof tree.interrupt!=="boolean")throw Error("interrupt 需要布尔值");
        for(const part of tree.periods){
            if(!object(part)||!valid(part.behavior))throw Error("请填写有效行为 ID");
            for(const key of ["from","to","priority"])if(key in part){
                const value=part[key];
                if(!Number.isInteger(value)||value<-2147483648||value>2147483647||
                    (key!=="priority"&&(value<0||value>23999)))throw Error(key+" 数值无效");
            }
        }
    }
    function drawSchedule(){
        const clock=tick=>{
            const minutes=(Math.floor(tick*60/1000)+360)%1440;
            return [Math.floor(minutes/60),minutes%60].map(v=>String(v).padStart(2,"0")).join(":");
        };
        const rows=planEl("rows");rows.replaceChildren();
        plan.periods.forEach((period,i)=>{
            const a=period.from??0,b=period.to??23999;
            const button=document.createElement("button");
            button.className="button button-small "+(i===planIndex?"button-primary":"button-normal");
            button.textContent=clock(a)+" – "+clock(b)+" · P"+(period.priority??0)+(period.when?" ◆ ":"  ")+period.behavior;
            button.onclick=()=>{try{planApply();if(i<plan.periods.length)planSelect(i);}catch(e){planMessage(e.message);}};
            const track=document.createElement("div");track.className="schedule-track";
            function bar(from,end){
                const elem=document.createElement("div");elem.className="schedule-bar";
                Object.assign(elem.style,{left:from/240+"%",width:(end-from)/240+"%",minWidth:"2px"});
                track.append(elem);
            }
            if(a<=b)bar(a,b+1);else{bar(a,24000);bar(0,b+1);}
            rows.append(button,track);
        });
    }
    function planSelect(index){
        planIndex=index;planInitial={};planRule=false;edits=[];
        planEl("form").style.display="block";planEl("rule-box").style.display="none";
        planEl("fields").style.display=index<0?"none":"block";
        planEl("title").textContent=index<0?"整表 JSON":"时段 "+(index+1);
        planEl("interrupt").textContent=plan.interrupt===false?"等待当前程序结束":"允许打断";
        planFill("fallback",plan.fallback??"");
        const part=index<0?plan:plan.periods[index];
        if(index>=0){
            planFill("from",part.from??0);planFill("to",part.to??23999);
            planFill("priority",part.priority??0);planFill("behavior",part.behavior);
        }
        planFill("source",JSON.stringify(part,null,2));planMessage("");drawSchedule();
    }
    function planApply(){
        planReady();
        if(!Object.keys(planInitial).some(planChanged))return;
        const part=JSON.parse(planValue("source"));
        const next=planIndex<0?part:copy(plan);
        if(planIndex>=0){
            for(const key of ["from","to","priority"])if(planChanged(key)){
                if(!planValue(key))throw Error("请填写 "+key);
                part[key]=Number(planValue(key));
            }
            if(planChanged("behavior"))part.behavior=planValue("behavior");
            next.periods[planIndex]=part;
        }
        if(planChanged("fallback")){
            if(planValue("fallback"))next.fallback=planValue("fallback");else delete next.fallback;
        }
        validateSchedule(next);plan=next;planSelect(planIndex);
    }
    function loadSchedule(){
        plan=copy(projectSchedule??{periods:[]});
        planBase=JSON.stringify(plan);
        planSelect(plan.periods.length?0:-1);
        planMessage(projectSchedule?"已读取工程日程":"未绑定 · 添加时段或粘贴日程");
    }
    bind("schedule-open",()=>{loadSchedule();planEl("panel").style.display="block";});
    planEl("save").textContent="写入工程";planEl("copy").textContent="下载日程";
    planButton("save",()=>{
        planApply();validateSchedule(plan);checkpoint(snapshot());projectSchedule=copy(plan);
        planBase=JSON.stringify(plan);title();planMessage("已写入，请返回画布下载工程");
    });
    planButton("back",()=>{
        if(scheduleDirty()&&!confirm("放弃日程草稿？"))return;
        planRule=false;edits=[];planEl("panel").style.display="none";select(selected,edge);
    });
    planButton("copy",()=>{planApply();validateSchedule(plan);download(plan,"schedule.json");});
    planButton("remove",()=>{
        if(confirm("解除工程日程绑定？")){checkpoint(snapshot());projectSchedule=undefined;loadSchedule();title();}
    });
    planButton("all",()=>{planApply();planSelect(-1);});
    planButton("add",()=>{
        planApply();if(plan.periods.length>=128)throw Error("最多 128 个时段");
        plan.periods.push({from:0,to:11999,behavior:""});planSelect(plan.periods.length-1);
    });
    planButton("apply",planApply);
    planButton("reset",()=>planSelect(planIndex));
    planButton("pick",()=>picker("behavior",value=>planEl("behavior").value=value));
    planButton("pick-fallback",()=>picker("behavior",value=>planEl("fallback").value=value));
    planButton("interrupt",()=>{planApply();plan.interrupt=plan.interrupt===false;planSelect(planIndex);});
    planButton("delete",()=>{plan.periods.splice(planIndex,1);planSelect(Math.min(planIndex,plan.periods.length-1));});
    for(const [key,delta] of [["up",-1],["down",1]])planButton(key,()=>{
        planApply();const i=planIndex,j=i+delta,items=plan.periods;
        if(j>=0&&j<items.length){[items[i],items[j]]=[items[j],items[i]];planSelect(j);}
    });
    function drawScheduleRules(){
        const panel=planEl("rule-list");panel.replaceChildren();edits=[];
        planEl("rule-caption").textContent="时段条件";
        renderRuleContents(panel,plan.periods[planIndex],"when");
    }
    planButton("when",()=>{
        planApply();planRule=true;
        planEl("form").style.display="none";planEl("rule-box").style.display="block";drawScheduleRules();
    });
    planButton("rule-apply",()=>{edits.forEach(edit=>edit.apply());saveRules();});
    planButton("rule-back",()=>{planReady();planSelect(planIndex);});
    planButton("rule-reset",()=>planSelect(planIndex));
    const usesLocal=tree=>Object.values(tree?.nodes??{}).some(n=>n.type==="service"&&n.shop==="npco_studio:local");
    $("talk-local").onclick=()=>$("talk-shop").value="npco_studio:local";
    const storeSlots=["result","first","second"],storeLimits=["stock","limit","restock"];
    let store,storeId,storeBase,storeRule=null,storeInitial={};
    const storeOpen=()=>$("store-panel").style.display==="block";
    const storeEl=id=>$("store-"+id);
    const storeValue=id=>storeEl(id).value.trim();
    const storeMessage=text=>storeEl("message").textContent=text;
    const storeChanged=id=>storeValue(id)!==storeInitial[id];
    const storeDirty=()=>storeOpen()&&(JSON.stringify(store)!==storeBase||Object.keys(storeInitial).some(storeChanged)||(storeRule&&rulesChanged()));
    const storeButton=(id,action)=>storeEl(id).onclick=()=>{try{action();}catch(e){storeMessage(e.message);}};
    const asStack=item=>typeof item==="string"?{item}:item;
    function validateStore(data){
        if(!object(data?.offers)||!Object.keys(data.offers).length)throw Error("至少需要一件商品");
        for(const [key,offer] of Object.entries(data.offers)){
            if(!key.trim()||!Array.isArray(offer?.cost)||offer.cost.length<1||offer.cost.length>2)throw Error(key+" 需要一至两种支付物品");
            for(const raw of [...offer.cost,offer.result]){
                const stack=asStack(raw),qty=stack?.count??1;
                if(typeof stack?.item!=="string"||!/^([a-z0-9_.-]+:)?[a-z0-9_./-]+$/.test(stack.item)||!Number.isInteger(qty)||qty<1||qty>64)
                    throw Error(key+" 物品或数量无效");
            }
            for(const k of storeLimits)if(k in offer&&(!Number.isInteger(offer[k])||offer[k]<(k==="restock"?1:-1)||offer[k]>2147483647))throw Error(k+" 数值无效");
        }
    }
    function newOffer(){return {cost:[{item:"minecraft:emerald",count:1}],result:{item:"minecraft:bread",count:1}};}
    function storeFill(key,value){storeEl(key).value=storeInitial[key]=String(value);}
    function storeSelect(key){
        storeId=key;storeRule=null;edits=[];storeInitial={};
        storeEl("rule-box").style.display="none";
        storeEl("form").style.display="block";
        storeEl("fields").style.display=key===null?"none":"block";
        storeEl("title").textContent=key===null?"整店 JSON":"商品 / "+key;
        storeMessage("");
        storeEl("rows").replaceChildren();
        for(const id of Object.keys(store.offers)){
            const button=document.createElement("button");
            button.className="button button-small "+(key===id?"button-primary":"button-normal");
            button.textContent=id;
            button.onclick=()=>{try{storeApply();if(Object.hasOwn(store.offers,id))storeSelect(id);}catch(e){storeMessage(e.message);}};
            storeEl("rows").append(button);
        }
        const offer=key===null?store:store.offers[key];
        storeFill("source",JSON.stringify(offer,null,2));
        if(key===null)return;
        storeSlots.forEach((slot,i)=>{
            const stack=asStack(i?offer.cost[i-1]:offer.result);
            storeFill(slot,stack?.item??"");
            storeFill(slot+"-count",stack?.count??1);
        });
        for(const k of storeLimits)storeFill(k,offer[k]??(k==="restock"?24000:-1));
    }
    function storeReady(){if(storeRule&&rulesChanged())throw Error("请先应用规则修改");}
    function storeApply(){
        storeReady();
        if(!Object.keys(storeInitial).some(storeChanged))return;
        const part=JSON.parse(storeValue("source"));
        const next=storeId===null?part:copy(store);
        if(storeId!==null){
            storeSlots.forEach((slot,i)=>{
                if(!storeChanged(slot)&&!storeChanged(slot+"-count"))return;
                if(i===2&&!storeValue(slot)){part.cost.splice(1,1);return;}
                const item=asStack(i?part.cost[i-1]:part.result)??{};
                if(storeChanged(slot))item.item=storeValue(slot);
                if(storeChanged(slot+"-count"))item.count=Number(storeValue(slot+"-count"));
                if(i)part.cost[i-1]=item;else part.result=item;
            });
            for(const k of storeLimits)if(storeChanged(k))part[k]=Number(storeValue(k));
            next.offers[storeId]=part;
        }
        validateStore(next);store=next;storeSelect(storeId);
    }
    function storeLoad(){
        store=copy(projectShop??{offers:{bread:newOffer()}});
        storeBase=JSON.stringify(store);
        storeSelect(Object.keys(store.offers)[0]);
        storeMessage(projectShop?"已读取工程商店":"未绑定 · 写入工程后生效");
    }
    bind("store-open",()=>{storeLoad();storeEl("panel").style.display="block";});
    storeEl("inventory").style.display="none";
    storeEl("save").textContent="写入工程";
    storeEl("copy").textContent="下载商店";
    storeButton("save",()=>{
        storeApply();validateStore(store);
        checkpoint(snapshot());projectShop=copy(store);storeBase=JSON.stringify(store);
        title();storeMessage("已写入，请返回画布下载工程");
    });
    storeButton("copy",()=>{storeApply();download(store,"shop.json");});
    storeButton("back",()=>{
        if(storeDirty()&&!confirm("放弃商店草稿？"))return;
        storeRule=null;edits=[];storeEl("panel").style.display="none";select(selected,edge);
    });
    storeButton("apply",storeApply);
    storeButton("reset",()=>storeSelect(storeId));
    storeButton("all",()=>{storeApply();storeSelect(null);});
    storeButton("remove",()=>{
        if(usesLocal(projectTalk))throw Error("请先解除对话对工程商店的引用");
        if(confirm("解除工程商店绑定？")){checkpoint(snapshot());projectShop=undefined;storeLoad();title();}
    });
    storeButton("add",()=>{
        storeApply();const id=storeValue("id");
        if(!validId(id)||Object.hasOwn(store.offers,id))throw Error("商品 ID 无效或重复");
        Object.defineProperty(store.offers,id,{value:newOffer(),enumerable:true,configurable:true,writable:true});
        storeEl("id").value="";storeSelect(id);
    });
    storeButton("delete",()=>{
        if(Object.keys(store.offers).length===1)throw Error("至少保留一件商品");
        delete store.offers[storeId];storeSelect(Object.keys(store.offers)[0]);
    });
    function drawStoreRules(){
        const panel=storeEl("rule-list");
        panel.replaceChildren();edits=[];
        storeEl("rule-caption").textContent=storeRule;
        renderRuleContents(panel,storeRule==="open"?store:store.offers[storeId],storeRule==="open"?"when":storeRule);
    }
    for(const [id,field] of [["open-rule","open"],["when","when"],["success","on_success"]])
        storeButton(id,()=>{
            storeApply();storeRule=field;
            storeEl("form").style.display="none";storeEl("rule-box").style.display="block";drawStoreRules();
        });
    storeButton("rule-apply",()=>{edits.forEach(edit=>edit.apply());saveRules();});
    storeButton("rule-back",()=>{storeReady();storeSelect(storeId);});
    storeButton("rule-reset",()=>storeSelect(storeId));
    let talk, talkKey, talkSource, talkBase, talkLink=false;
    let talkPositions=new Map(),talkZoom=1,talkDrag=null,talkRule=null;
    const talkFingerprint=()=>JSON.stringify([talk,Object.fromEntries(talkPositions)]);
    const talkReady=()=>{if(talkRule&&rulesChanged())throw Error("请先应用或放弃规则修改");};
    const talkOpen=()=>$("talk-panel").style.display==="block";
    const talkDirty=()=>talkOpen()&&((talkRule&&rulesChanged())||talkBase!==talkFingerprint()||$("talk-source").value!==talkSource||$("talk-text").value.trim());
    const talkMessage=text=>$("talk-message").textContent=text;
    const talkAction=action=>()=>{try{action();}catch(error){talkMessage(error.message);}};
    function validateTalk(tree,strict){
        if(!object(tree)||!object(tree.nodes)||!Object.hasOwn(tree.nodes,tree.entry)||Object.keys(tree.nodes).length>256||Object.keys(tree.nodes).some(key=>key.length>80))
            throw Error("检查 entry 和 nodes，最多 256 个节点");
        const auto=new Map();
        for(const [key,node] of Object.entries(tree.nodes)){
            if(!object(node))throw Error(key+" 需要节点对象");
            for(const list of [node.options??[],node.exits??[]])
                if(!Array.isArray(list)||!list.every(object))throw Error(key+" 选项或分支格式无效");
            if(!strict)continue;
            const ids=new Set();
            for(const option of node.options??[]){
                if(!option.id||ids.has(option.id)||option.label===undefined)throw Error(key+" 选项缺少标签或 ID 重复");
                ids.add(option.id);
            }
            switch(node.type??"say"){
                case "say":case "choice":
                    if(node.text===undefined)throw Error(key+" 缺少台词");
                    if(!node.options?.length && node.next)auto.set(key,node.next);
                    break;
                case "branch":
                    if(!node.exits?.length||node.exits.some(exit=>!exit.next))throw Error(key+" 分支缺少目标");
                    if(!node.exits[0].when)auto.set(key,node.exits[0].next);
                    break;
                case "service":
                    if(node.service!=="shop"||!node.shop||node.slot)throw Error(key+" 请配置直接商店 ID");
                    break;
                case "close":case "end":break;
                default:throw Error(key+" 节点类型无效");
            }
            for(const target of [node.next,node.success,node.failure,...[...node.options??[],...node.exits??[]].map(edge=>edge.next)])
                if(target!==undefined&&!Object.hasOwn(tree.nodes,target))throw Error(key+" 目标不存在："+target);
        }
        for(const start of auto.keys()){
            let cursor=start;
            const seen=new Set();
            while(auto.has(cursor)){
                if(seen.has(cursor))throw Error("自动跳转循环："+cursor);
                seen.add(cursor);
                cursor=auto.get(cursor);
            }
        }
    }
    function talkSelect(key){
        talkKey=key;
        talkLink=false;
        talkSource=JSON.stringify(key===null?talk:talk.nodes[key],null,2);
        $("talk-source").value=talkSource;
        $("talk-text").value="";
        $("talk-title").textContent=key===null?"整树 JSON":"节点 / "+key;
        talkMessage("");
        if(talkRule){talkRule=null;edits=[];}
        $("talk-rule-box").style.display="none";
        $("talk-fields").style.display="block";
        drawTalk();
        talkTools();
    }
    function talkTools(){
        const tools=$("talk-tools");
        tools.replaceChildren();
        if(talkKey===null)return;
        const node=talk.nodes[talkKey];
        function tool(label,list,index,field){
            const button=document.createElement("button");
            button.className="button button-small "+(field==="remove"?"button-danger":"button-normal");
            button.textContent=label;
            button.id="talk-tool-"+index+"-"+field;
            button.onclick=talkAction(()=>{
                if(talkSource!==$("talk-source").value||$("talk-text").value.trim())throw Error("请先应用节点修改");
                talkLink=false;
                if(field==="remove"){node[list].splice(index,1);talkSelect(talkKey);return;}
                talkRule={label,list,index,field};
                $("talk-fields").style.display="none";
                $("talk-rule-box").style.display="block";
                drawTalkRules();
            });
            tools.append(button);
        }
        if(["say","choice"].includes(node.type??"say"))tool("台词动作",null,-1,"actions");
        for(const list of ["options","exits"])(node[list]??[]).forEach((item,i)=>{
            const label=(list==="options"?"选项 ":"分支 ")+(i+1);
            tool(label+" 条件",list,i,"when");
            if(list==="options"){
                tool(label+" 可用",list,i,"enabled_when");
                tool(label+" 动作",list,i,"actions");
            }
            tool(label+" 删除",list,i,"remove");
        });
    }
    function drawTalkRules(){
        const {list,index,field,label}=talkRule;
        const node=talk.nodes[talkKey], panel=$("talk-rule-list");
        panel.replaceChildren();
        edits=[];
        $("talk-rule-caption").textContent=label+" / "+field;
        renderRuleContents(panel,index<0?node:node[list][index],field);
    }
    $("talk-rule-back").onclick=talkAction(()=>{talkReady();talkSelect(talkKey);});
    $("talk-rule-reset").onclick=()=>talkSelect(talkKey);
    $("talk-rule-apply").onclick=talkAction(()=>{edits.forEach(edit=>edit.apply());saveRules();});
    const clampTalk=n=>Math.max(0,Math.min(8192,Math.round(n)));
    function drawTalk(){
        const board=$("talk-canvas");
        const keys=Object.keys(talk.nodes), cols=Math.max(2,Math.ceil(keys.length/40));
        for(const key of talkPositions.keys())if(!Object.hasOwn(talk.nodes,key))talkPositions.delete(key);
        let index=0,width=600,height=500;
        for(const key of keys){
            if(!talkPositions.has(key)){
                let p;
                do {
                    p={x:20+index%cols*252,y:24+Math.floor(index/cols)*182};index++;
                }while([...talkPositions.values()].some(v=>v.x===p.x&&v.y===p.y));
                talkPositions.set(key,p);
            }
            const p=talkPositions.get(key);
            width=Math.max(width,p.x+250);height=Math.max(height,p.y+190);
        }
        const px=n=>Math.round(n*talkZoom)+"px";
        board.style.width=px(width);board.style.height=px(height);
        function place(cls,x,y,w,h){
            const el=document.createElement("div");
            el.className=cls;
            Object.assign(el.style,{left:px(x),top:px(y),width:px(w),height:px(h),fontSize:px(15)});
            board.append(el);return el;
        }
        board.replaceChildren();
        for(const [id,node] of Object.entries(talk.nodes)){
            const from=talkPositions.get(id), labels=[];
            const edge=(label,key)=>{
                const to=talkPositions.get(key);
                labels.push(label+" → "+(key??"结束"));
                if(!to)return;
                const x=from.x+204,y=from.y+68,end=to.x,dest=to.y+68,mid=end>x?x+Math.floor((end-x)/2):x+16+labels.length%3*4;
                place("wire",x,y,mid-x,3);
                if(end>mid){
                    place("wire",mid,Math.min(y,dest),3,Math.abs(y-dest)+3);
                    place("wire",mid,dest,end-mid,3);
                }else{
                    const bend=from.y+152;
                    place("wire",mid,y,3,bend-y+3);
                    place("wire",end-14,bend,mid-end+17,3);
                    place("wire",end-14,Math.min(dest,bend),3,Math.abs(bend-dest)+3);
                    place("wire",end-14,dest,14,3);
                }
                place("talk-arrow",end-12,dest-9,16,22).textContent="▶";
            };
            for(const k of ["next","success","failure"])if(node[k])edge(k,node[k]);
            for(const item of [...node.options??[],...node.exits??[]])edge(item.label??"分支",item.next);
            const row=place("panel talk-card",from.x,from.y,204,138);
            const grip=document.createElement("div");
            grip.className="talk-grip";grip.id="talk-grip-"+id;
            grip.style.height=px(24);
            grip.textContent="⠿  "+(node.type??"say")+" · "+labels.length;
            grip.onmousedown=e=>{
                if(e.button!==0)return;
                e.preventDefault();talkDrag={id,from,x:e.clientX,y:e.clientY};
            };
            row.append(grip);
            const key=talkKey;
            const button=document.createElement("button");
            button.className="button button-small "+(id===key?"button-primary":"button-normal");
            button.id="talk-node-"+id;
            button.textContent=(id===talk.entry?"★ ":"")+id;
            Object.assign(button.style,{fontSize:px(15),width:"100%",height:px(36)});
            button.onclick=talkAction(()=>{
                talkReady();
                if(talkLink){
                    if(talkSource!==$("talk-source").value||$("talk-text").value.trim())throw Error("请先应用修改，再重新连接");
                    talkConnect(id);talkSelect(talkKey);
                }
                else {talkApply();if(Object.hasOwn(talk.nodes,id))talkSelect(id);}
            });
            row.append(button);
            if(node.text!==undefined)labels.unshift(typeof node.text==="string"?node.text:JSON.stringify(node.text));
            labels.slice(0,3).forEach((text,i)=>{
                const line=document.createElement("div");line.className="talk-caption";
                line.textContent=i===2&&labels.length>3?"＋ "+(labels.length-2)+" …":text;
                Object.assign(line.style,{height:px(20),fontSize:px(14)});row.append(line);
            });
        }
    }
    $("talk-board").onmousedown=e=>{
        if(e.button!==1)return;
        e.preventDefault();talkDrag={x:e.clientX,y:e.clientY,left:$("talk-board").scrollLeft,top:$("talk-board").scrollTop};
    };
    window.addEventListener("mousemove",e=>{
        if(!talkDrag||!talkOpen())return;
        const {id,from,x,y,left,top}=talkDrag;
        if(!id){$("talk-board").scrollTo(left+x-e.clientX,top+y-e.clientY);return;}
        talkPositions.set(id,{x:clampTalk(from.x+(e.clientX-x)/talkZoom),y:clampTalk(from.y+(e.clientY-y)/talkZoom)});
        drawTalk();
    });
    for(const event of ["mouseup","blur"])window.addEventListener(event,()=>talkDrag=null);
    $("talk-layout").onclick=()=>{talkPositions.clear();drawTalk();$("talk-board").scrollTo(0,0);};
    for(const [id,delta] of [["minus",-.1],["zoom",0],["plus",.1]])$("talk-"+id).onclick=()=>{
        talkZoom=delta?Math.max(.6,Math.min(1.6,talkZoom+delta)):1;
        $("talk-zoom").textContent=Math.round(talkZoom*100)+"%";drawTalk();
    };
    function talkApply(){
        talkReady();
        const text=$("talk-text").value.trim();
        if(!text&&talkSource===$("talk-source").value)return;
        const value=JSON.parse($("talk-source").value);
        const next=talkKey===null?value:copy(talk);
        if(talkKey!==null){
            if(text)value.text=text;
            next.nodes[talkKey]=value;
        }
        validateTalk(next,false);
        talk=next;
        talkSelect(talkKey);
    }
    function talkConnect(next){
        const label=$("talk-label").value.trim(),node=copy(talk.nodes[talkKey]);
        switch(node.type??"say"){
            case "say":case "choice":{
                if(!label)throw Error("请填写选项文字");
                const options=node.options??=[];
                let i=1;
                while(options.some(o=>o.id==="option_"+i))i++;
                options.push({id:"option_"+i,label,next});
                break;
            }
            case "branch": (node.exits??=[]).push(label?{when:JSON.parse(label),next}:{next});break;
            case "service":
                if(node.success&&node.failure)throw Error("请在 JSON 修改已有连接");
                node[node.success?"failure":"success"]=next;break;
            default:throw Error("结束节点无法连接");
        }
        talk.nodes[talkKey]=node;
        $("talk-label").value="";
    }
    function loadTalk(){
        for(const field of ["label","id","shop"])$("talk-"+field).value="";
        talk=copy(projectTalk??{entry:"start",nodes:{start:{text:"你好。"},end:{type:"close"}}});
        talkPositions=new Map();
        for(const [key,p] of Object.entries(projectTalkLayout))
            if(p&&Number.isFinite(p.x)&&Number.isFinite(p.y))talkPositions.set(key,{x:clampTalk(p.x),y:clampTalk(p.y)});
        talkSelect(talk.entry);
        talkBase=talkFingerprint();
        $("talk-board").scrollTo(0,0);
        talkMessage(projectTalk?"已读取对话":"未绑定 · 写入工程后生效");
    }
    bind("talk-open",()=>{loadTalk();$("talk-panel").style.display="block";});
    $("talk-save").textContent="写入工程";
    $("talk-copy").textContent="导出对话";
    $("talk-back").onclick=()=>{if(!talkDirty()||confirm("放弃对话草稿？")){talkRule=null;edits=[];$("talk-panel").style.display="none";select(selected,edge);}};
    $("talk-save").onclick=talkAction(()=>{
        talkApply();validateTalk(talk,true);
        if(usesLocal(talk)&&!projectShop)throw Error("请先写入工程商店");
        checkpoint(snapshot());projectTalk=copy(talk);projectTalkLayout=Object.fromEntries(talkPositions);talkBase=talkFingerprint();
        title();talkMessage("已写入，返回画布下载工程即可保留对话");
    });
    $("talk-remove").onclick=()=>{
        if(!confirm("解除工程对话绑定？"))return;
        checkpoint(snapshot());projectTalk=undefined;projectTalkLayout={};loadTalk();title();
    };
    $("talk-copy").onclick=talkAction(()=>{talkApply();validateTalk(talk,true);download(talk,"dialogue.json");});
    $("talk-apply").onclick=talkAction(talkApply);
    $("talk-reset").onclick=()=>talkSelect(talkKey);
    $("talk-all").onclick=talkAction(()=>{talkApply();talkSelect(null);});
    for(const id of ["entry","delete","link"])$("talk-"+id).onclick=talkAction(()=>{
        if(talkKey===null)throw Error("请先选中节点");
        talkApply();
        if(id==="entry")talk.entry=talkKey;
        if(id==="delete"){
            if(talk.entry===talkKey)throw Error("请先更换开场");
            delete talk.nodes[talkKey];
            talkKey=talk.entry;
        }
        talkSelect(talkKey);
        if(id==="link"){talkLink=true;talkMessage("选择目标节点 · 分支留空为默认，商店依次连接成功和失败");}
    });
    for(const button of document.querySelectorAll("[data-node]"))button.onclick=talkAction(()=>{
        talkApply();
        const key=$("talk-id").value.trim();
        if(!validId(key)||Object.hasOwn(talk.nodes,key)||Object.keys(talk.nodes).length>=256)throw Error("节点 ID 无效或已满");
        const node=JSON.parse(button.dataset.node);
        if(node.type==="service"){
            node.shop=$("talk-shop").value.trim();
            if(!node.shop)throw Error("请填写商店 ID");
        }
        Object.defineProperty(talk.nodes,key,{value:node,writable:true,configurable:true,enumerable:true});
        $("talk-id").value="";
        talkSelect(key);
    });
    const actorFields=["name","appearance","behavior","machine","storage"];
    const transform=["scale","x","y","z"];
    let lookFields=[], loadedKind="";
    function lookKind(look){
        const renderer=look.renderer??"npco:player_skin";
        return renderer==="npco:player_skin"?"skin":renderer==="npco:geckolib"?"geo":
            renderer==="npco:entity_renderer"?String(look.settings?.entity_type??"").replace(/^minecraft:/,""):"";
    }
    function setLook(raw){
        const look=raw?JSON.parse(raw):{};
        const kind=raw?lookKind(look):"";
        loadedKind=kind;
        lookFields=[];
        for(const row of $("actor-options").children){
            const visible=row.dataset.kind.split(" ").includes(kind);
            row.style.display=visible?"block":"none";
            if(!visible)continue;
            const path=row.dataset.path.split(".");
            const input=row.querySelector("input");
            input.value=path.reduce((obj,key)=>obj?.[key],look)??"";
            lookFields.push({input,path,type:row.dataset.type,original:input.value});
        }
        $("actor-look").value=raw;
        transform.forEach(key=>$("actor-"+key).value="");
    }
    function lookDraft(){
        const raw=$("actor-look").value.trim();
        const values=transform.map(key=>$("actor-"+key).value.trim());
        if(!raw && !values.some(Boolean))return undefined;
        const look=JSON.parse(raw||"{}");
        if(!object(look))throw Error("外观必须是对象");
        for(const {input,path,type,original} of lookFields){
            const v=input.value.trim();
            if(!v||v===original)continue;
            if(lookKind(look)!==loadedKind)throw Error("渲染类型已变更，请先应用 JSON");
            const key=path.at(-1);
            if(type==="bool" && !["true","false"].includes(v))throw Error(key+" 需要 true / false");
            if(type==="int" && (!/^[0-9]+$/.test(v) || (key==="Color"?Number(v)>15:Number(v)<1||Number(v)>5)))
                throw Error(key+" 超出范围");
            const target=path.slice(0,-1).reduce((obj,k)=>obj[k]??={},look);
            target[key]=type==="bool"?v==="true":type==="int"?Number(v):v;
        }
        if(values[0])look.visual_scale=Number(values[0]);
        if("visual_scale" in look && !(Number.isFinite(look.visual_scale)&&look.visual_scale>0&&look.visual_scale<=16))
            throw Error("缩放需大于 0 且不超过 16");
        values.slice(1).forEach((v,i)=>{
            if(v)(look.visual_offset??=[0,0,0])[i]=Number(v);
        });
        const pos=look.visual_offset;
        if(pos!==undefined && (!Array.isArray(pos)||pos.length!==3||!pos.every(Number.isFinite)))throw Error("偏移需要三个数字");
        return look;
    }
    $("actor-switch").onclick=()=>{
        const visual=$("actor-basic").style.display!=="none";
        $("actor-basic").style.display=visual?"none":"block";
        $("actor-visual").style.display=visual?"block":"none";
        $("actor-switch").textContent=visual?"角色属性":"编辑外观";
    };
    for(const btn of document.querySelectorAll("[data-look]"))btn.onclick=()=>setLook(btn.dataset.look);
    $("actor-copy-look").textContent="下载外观";
    $("actor-copy-look").onclick=()=>{
        try {
            const look=lookDraft();
            if(!look)throw Error("尚未配置外观");
            download(look,"appearance.json");
        } catch(error){$("actor-message").textContent=error.message;}
    };
    const actorInputs=()=>JSON.stringify(["source","look",...transform,...actorFields].map(key=>$("actor-"+key).value).concat(lookFields.map(f=>f.input.value)));
    let actorBaseline=actorInputs();
    const actorOpen=()=>$("actor-panel").style.display==="block";
    bind("actor-open",()=>$("actor-panel").style.display="block");
    $("actor-back").onclick=()=>$("actor-panel").style.display="none";
    $("actor-load-row").style.display="none";
    $("actor-camera").style.display="none";
    $("actor-spawn").style.display="none";
    $("actor-save").textContent="写入工程";
    $("actor-save").onclick=()=>applyActor(false,true);
    $("actor-read").onclick=()=>{
        if(!projectActor){$("actor-message").textContent="工程尚未保存角色";return;}
        if(actorInputs()!==actorBaseline && !confirm("覆盖未保存的角色草稿？"))return;
        setLook(projectLook?JSON.stringify(projectLook,null,2):"");
        $("actor-source").value=JSON.stringify(projectActor,null,2);
        actorFields.forEach(key=>$("actor-"+key).value="");
        actorBaseline=actorInputs();
        $("actor-message").textContent="已读取工程角色";
    };
    $("actor-check").textContent="应用字段";
    $("actor-export").textContent="导出角色";
    $("actor-message").textContent="离线草稿 · 粘贴角色 JSON 后修改。注册表校验和模型预览请在游戏内进行。";
    function applyActor(save,store=false) {
        try {
            const actor=JSON.parse($("actor-source").value);
            if(!actor || typeof actor!=="object" || Array.isArray(actor)) throw Error("需要角色对象");
            const fields=actorFields;
            for(const key of fields) {
                const value=$("actor-"+key).value.trim();
                if(value)actor[key==="machine"?"state_machine":key]=value;
            }
            if(!actor.name && !actor.extends)throw Error("需要 name 或 extends");
            if("storage" in actor && !["chunk","ledger"].includes(actor.storage))throw Error("存档模式无效");
            const look=lookDraft();
            setLook(look?JSON.stringify(look,null,2):"");
            $("actor-source").value=JSON.stringify(actor,null,2);
            fields.forEach(key=>$("actor-"+key).value="");
            if(store){
                checkpoint(snapshot());
                projectActor=actor;
                projectLook=look;
                actorBaseline=actorInputs();
                title();
                $("actor-message").textContent="已写入，返回画布下载工程即可保留角色";
                return;
            }
            if(save){ download(actor,"actor.json"); if(!look) actorBaseline=actorInputs(); }
            $("actor-message").textContent=save?"已导出角色":"已应用字段，尚未导出";
        } catch(error) { $("actor-message").textContent=error.message; }
    }
    $("actor-check").onclick=()=>applyActor(false);
    $("actor-export").onclick=()=>applyActor(true);
    document.addEventListener("keydown",event=>{
        if(siteOpen()){
            if(event.key==="Escape")siteEl("back").click();
            if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="s"){event.preventDefault();siteEl("save").click();}
            return;
        }
        if(scheduleOpen()){
            if(event.key==="Escape")planEl("back").click();
            if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="s"){event.preventDefault();planEl("save").click();}
            return;
        }
        if(storeOpen()){
            if(event.key==="Escape")storeEl("back").click();
            if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="s"){event.preventDefault();storeEl("save").click();}
            return;
        }
        if(talkOpen()){
            if(event.key==="Escape")$("talk-back").click();
            if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="s"){
                event.preventDefault();$("talk-save").click();
            }
            return;
        }
        if(actorOpen()){
            if(event.key==="Escape")$("actor-back").click();
            if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="s"){
                event.preventDefault();
                applyActor(true);
            }
            return;
        }
        if(behaviorId!==null){
            if(event.key==="Escape")$("behavior-back").click();
            else if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==="s"){
                event.preventDefault();
                $("behavior-save").click();
            }
            return;
        }
        if(!(event.ctrlKey || event.metaKey) || event.repeat)return;
        const key=event.key.toLowerCase();
        if(key!=="s" && /^(INPUT|TEXTAREA)$/.test(event.target.tagName))return;
        if(!["s","z","y"].includes(key))return;
        event.preventDefault();
        $(key==="s"?"project":key==="z"&&!event.shiftKey?"undo":"redo").click();
    });
    window.addEventListener("beforeunload",event=>{
        if(!siteDirty() && !scheduleDirty() && !storeDirty() && !talkDirty() && actorBaseline===actorInputs() && !behaviorDirty() && saved===fingerprint() && ready())return;
        event.preventDefault();
        event.returnValue=true;
    });
    function bind(id, action) {
        $(id).onclick=()=>{ if (ready()) safe(action); };
    }
    $("apply").onclick=()=>safe(()=>{
        const part=JSON.parse($("source").value);
        if(selected===null) return commit(part,null);
        fields().forEach((key,i)=>{
            const text=$("field"+i).value.trim();
            if(text===originals[i])return;
            if(!text) delete part[key];
            else if(i<2) part[key]=text;
            else {
                if(!/^-?[0-9]+$/.test(text) || Number(text)<-2147483648 || Number(text)>2147483647)throw Error("请输入 32 位整数");
                part[key]=Number(text);
            }
        });
        const next=copy(graph);
        if(edge<0) next.states[selected]=part;
        else next.states[selected].transitions[edge]=part;
        commit(next,selected,edge);
    });
    $("cancel").onclick=()=>select(selected,edge);
    bind("all",()=>select(null));
    bind("add",()=>{
        const name=$("nodeId").value.trim(),next=copy(graph);
        if(!validId(name)||Object.hasOwn(next.states,name)) throw Error("节点 ID 非法或重复");
        Object.defineProperty(next.states,name,{value:{},enumerable:true,writable:true,configurable:true});
        commit(next,name);
        $("nodeId").value="";
    });
    bind("start",()=>{if(selected!==null)commit({...graph,initial:selected},selected);});
    bind("delete",()=>{
        if(selected===null)return;
        const next=copy(graph);
        if(edge>=0) next.states[selected].transitions.splice(edge,1);
        else delete next.states[selected];
        commit(next,next.initial);
    });
    bind("link",()=>{
        if(selected===null)return;
        linking=!linking;
        status(linking?"请选择目标节点":"已取消连接");
    });
    bind("undo",()=>history(undo,redo));
    bind("redo",()=>history(redo,undo));
    bind("layout",()=>{checkpoint(snapshot());positions.clear();draw();status("已重新排列节点");});
    function scaleCanvas(next) {
        zoom=Math.max(.55,Math.min(2.5,next));
        $("canvas-reset").textContent=Math.round(zoom*100)+"%";
        draw();
    }
    $("minus").onclick=()=>scaleCanvas(zoom-.15);
    $("plus").onclick=()=>scaleCanvas(zoom+.15);
    $("canvas-reset").onclick=()=>scaleCanvas(1);
    let uiScale=110;
    try {uiScale=Number(localStorage.getItem("npco:studio-ui")) || uiScale;} catch {}
    function scaleUI(next) {
        uiScale=Math.max(80,Math.min(200,next));
        document.documentElement.style.zoom=String(uiScale/100);
        $("ui-reset").textContent="界面 "+uiScale+"%";
        try {localStorage.setItem("npco:studio-ui",String(uiScale));} catch {}
    }
    $("ui-minus").onclick=()=>scaleUI(uiScale-10);
    $("ui-plus").onclick=()=>scaleUI(uiScale+10);
    $("ui-reset").onclick=()=>scaleUI(110);
    scaleUI(uiScale);
    $("offline").style.display="block";
    $("save").textContent="导出 JSON";
    function download(data,name) {
        const a=document.createElement("a");
        a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));
        a.download=name;
        a.click();
        setTimeout(()=>URL.revokeObjectURL(a.href),1000);
    }
    bind("save",()=>download(graph,fileName));
    bind("project",()=>{
        const layout=Object.fromEntries(Object.keys(graph.states).map(key=>[key,positions.get(key)]));
        saved=fingerprint();
        title();
        download({format:"npco:studio/1",graph,layout,behaviors,actor:projectActor,appearance:projectLook,dialogue:projectTalk,shop:projectShop,site:projectSite,schedule:projectSchedule,dialogueLayout:projectTalk?projectTalkLayout:undefined},fileName.replace(/\.json$/i,"")+".studio.json");
    });
    $("file").onchange=async e=>{
        const file=e.target.files[0];
        e.target.value="";
        if(!file||!ready())return;
        try {
            const data=JSON.parse(await file.text());
            const project=data.format==="npco:studio/1";
            const next=project ? data.graph : data;
            validate(next);
            const before=snapshot();
            const imported=project && data.behaviors!==undefined?data.behaviors:{};
            if(!object(imported)||!Object.values(imported).every(b=>object(b)&&(b.tasks===undefined||Array.isArray(b.tasks)&&b.tasks.every(object))))
                throw Error("无效的行为副本");
            if(project && data.actor!==undefined && !object(data.actor))throw Error("无效的工程角色");
            if(project && data.appearance!==undefined && (!object(data.appearance)||!data.actor))throw Error("无效的工程外观");
            if(project && data.dialogue!==undefined)validateTalk(data.dialogue,true);
            if(project&&data.shop!==undefined)validateStore(data.shop);
            if(project&&usesLocal(data.dialogue)&&!data.shop)throw Error("对话缺少工程商店");
            if(project&&data.site!==undefined)validateSite(data.site);
            if(project&&data.schedule!==undefined)validateSchedule(data.schedule);
            projectSite=project?data.site:undefined;
            projectSchedule=project?data.schedule:undefined;
            projectShop=project?data.shop:undefined;
            projectTalk=project?data.dialogue:undefined;
            projectTalkLayout=projectTalk&&object(data.dialogueLayout)?data.dialogueLayout:{};
            projectLook=project?data.appearance:undefined;
            projectActor=project?data.actor:undefined;
            behaviors=imported;
            positions.clear();
            if(project && object(data.layout)) {
                for(const [key,pos] of Object.entries(data.layout)) {
                    if(Object.hasOwn(next.states,key) && pos && Number.isFinite(pos.x) && Number.isFinite(pos.y))
                        positions.set(key,{x:Math.max(0,Math.min(8192,pos.x)),y:Math.max(0,Math.min(8192,pos.y))});
                }
            }
            commit(next,next.initial,-1,before);
            fileName=project ? file.name.replace(/\.studio\.json$/i,".json") : file.name;
            saved=fingerprint();
            title();
        } catch(error) {status(error.message);}
    };
    let catalog={event:["npco:tick","npco:hurt","npco:signal"]}, options=[], choose=null;
    function closePicker() {
        $("picker").style.display="none";
        choose=null;
    }
    function filterPicker() {
        const list=$("pick-list"),query=$("pick-query").value.trim().toLowerCase();
        list.replaceChildren();
        const matches=options.filter(name=>name.toLowerCase().includes(query));
        $("pick-count").textContent=matches.length+" 项"+(matches.length>40?" · 仅显示前 40 项，请继续筛选":"");
        if(!options.length)$("pick-count").textContent="没有可用条目，请导入目录或直接输入 ID";
        for(const name of matches.slice(0,40)) {
            const button=element(list,"button","",name);
            button.onclick=()=>safe(()=>{choose(name);closePicker();});
        }
    }
    function picker(category,accept) {
        let ids=catalog[category]||[];
        if(category==="anchor"&&projectSite)ids=["npco_studio:local",...Object.keys(projectSite.points??{}).map(k=>"npco_studio:local/"+k),...ids];
        if(category==="parent" || category==="target")
            ids=Object.keys(graph.states).filter(key=>category==="target" || key!==selected);
        if(category==="behavior")ids=[...ids,...Object.keys(behaviors)];
        if(category==="behavior" || category==="event") {
            const extra=Object.values(graph.states).flatMap(node=>category==="behavior"?[node.behavior]:
                (node.transitions||[]).map(rule=>rule.event));
            ids=[...new Set([...ids,...extra.filter(v=>typeof v==="string")])];
        }
        choose=accept;
        options=ids;
        $("pick-title").textContent="选择 / "+category;
        $("pick-query").value="";
        $("picker").style.display="block";
        filterPicker();
        $("pick-query").focus();
    }
    $("pick-query").oninput=filterPicker;
    $("pick-close").onclick=closePicker;
    $("pick0").onclick=()=>picker(edge<0?"behavior":"event",name=>$("field0").value=name);
    $("pick1").onclick=()=>picker(edge<0?"parent":"target",name=>$("field1").value=name);
    $("catalog").onchange=async e=>{
        const file=e.target.files[0];
        e.target.value="";
        if(!file)return;
        try {
            const data=JSON.parse(await file.text());
            if(!object(data) || !Array.isArray(data.behavior) ||
                    !Object.values(data).every(v=>Array.isArray(v)&&v.every(id=>typeof id==="string")))
                throw Error("无效的资源目录");
            catalog=data;
            closePicker();
            status("目录已导入 · "+file.name);
        } catch(error){status(error.message);}
    };
    function attachPicker(parent,input,entry,key,action) {
        const nested=["saturn:entity","saturn:bientity"].includes(entry.type) && key===(action?"action":"condition");
        if(!nested && key!=="dialogue")return;
        const category=(entry.type==="saturn:bientity"?"bi_":"")+key;
        const button=element(parent,"button","","选择 / "+category);
        button.onclick=()=>safe(()=>{
            if(!nested)return picker(category,name=>input.value=name);
            const value=JSON.parse(input.value);
            if(!object(value))throw Error("请选择单个 Saturn 对象，数组请逐项编辑");
            picker(category,name=>{value.type=name;input.value=JSON.stringify(value);});
        });
    }
    let hook=null, ruleDraft, edits=[];
    const rulesChanged=()=>edits.some(field=>field.input.value!==field.initial);
    function element(parent,tag,cls,text="") {
        const el=document.createElement(tag);
        const style=tag==="button" ? "button button-small "+(cls==="danger"?"button-danger":"button-normal") :
            tag==="input" ? "form-input" : tag==="textarea" ? "form-textarea" : cls==="rule-card" ? "card" : "";
        el.className=style+" "+cls;
        el.textContent=text;
        parent.append(el);
        return el;
    }
    function saveRules() {
        if(planRule){
            plan.periods[planIndex]=ruleDraft;
            planFill("source",JSON.stringify(ruleDraft,null,2));
            drawScheduleRules();drawSchedule();planMessage("已应用到日程草稿");return;
        }
        if(storeRule){
            if(storeRule==="open")store=ruleDraft;else store.offers[storeId]=ruleDraft;
            storeFill("source",JSON.stringify(storeId===null?store:store.offers[storeId],null,2));
            drawStoreRules();storeMessage("已应用到商店草稿");return;
        }
        if(talkRule){
            const {list,index}=talkRule;
            if(index<0)talk.nodes[talkKey]=ruleDraft;
            else talk.nodes[talkKey][list][index]=ruleDraft;
            talkSource=JSON.stringify(talk.nodes[talkKey],null,2);
            $("talk-source").value=talkSource;
            drawTalkRules();drawTalk();talkMessage("已应用到对话草稿");return;
        }
        const next=copy(graph);
        if(edge<0)next.states[selected]=ruleDraft;
        else next.states[selected].transitions[edge]=ruleDraft;
        commit(next,selected,edge);
    }
    function ruleButton(parent,label,operation) {
        const button=element(parent,"button",label==="删除"?"danger":"",label);
        button.onclick=()=>safe(()=>{
            if(planRule){if(rulesChanged())return planMessage("请先应用规则字段");}
            else if(storeRule){if(rulesChanged())return storeMessage("请先应用规则字段");}
            else if(talkRule){if(rulesChanged())return talkMessage("请先应用规则字段");}
            else if(!ready())return;
            operation();
            saveRules();
        });
    }
    function presets(parent,kind,add) {
        const row=element(parent,"div","rule-actions");
        for(const preset of $(kind+"-presets").children)
            ruleButton(row,"＋ "+preset.title,()=>add(JSON.parse(preset.textContent)));
    }
    function parameters(parent,entry,action) {
        for(const [key,value] of Object.entries(entry)) {
            if(key==="type" || (action && key==="when"))continue;
            const scalar=key==="value" && ["remember","set_variable","memory","variable"].includes(entry.type);
            element(parent,"span","rule-field",key);
            const input=element(parent,typeof value==="object"?"textarea":"input","rule-input");
            const initial=input.value=typeof value==="string" && !scalar ? value : JSON.stringify(value);
            attachPicker(parent,input,entry,key,action);
            edits.push({input,initial,apply:()=>{
                const text=input.value;
                if(text===initial)return;
                if(scalar && !/^(true|false|-?(0|[1-9][0-9]*))$/.test(text) && !text.startsWith('"'))
                    entry[key]=text;
                else if(!scalar && typeof value==="string")entry[key]=text;
                else {
                    const parsed=JSON.parse(text);
                    if(scalar && (parsed===null || typeof parsed==="object"))throw Error("需要布尔值、整数或文本");
                    if(!scalar && (typeof parsed!==typeof value || Array.isArray(parsed)!==Array.isArray(value)))
                        throw Error(key+" 的类型不匹配");
                    entry[key]=parsed;
                }
            }});
        }
    }
    function condition(parent,value,replace,remove,depth=0) {
        const card=element(parent,"div","rule-card");
        element(card,"div","rule-title",value.type);
        if(depth<12 && ["any","all"].includes(value.type) && Array.isArray(value.conditions)) {
            const children=value.conditions;
            ruleButton(card,value.type==="all"?"切换为任一":"切换为全部",()=>value.type=value.type==="all"?"any":"all");
            children.forEach((child,i)=>condition(card,child,next=>children[i]=next,
                ()=>children.length===1?remove():children.splice(i,1),depth+1));
            presets(card,"condition",next=>children.push(next));
        } else if(depth<12 && value.type==="not" && object(value.condition)) {
            ruleButton(card,"取消取反",()=>replace(value.condition));
            condition(card,value.condition,next=>value.condition=next,remove,depth+1);
        } else parameters(card,value,false);
        if(depth<12) {
            ruleButton(card,"全部",()=>replace({type:"all",conditions:[value]}));
            ruleButton(card,"任一",()=>replace({type:"any",conditions:[value]}));
            ruleButton(card,"取反",()=>replace({type:"not",condition:value}));
        }
        ruleButton(card,"删除",remove);
    }
    function guard(parent,owner,key="when") {
        if(owner[key])condition(parent,owner[key],next=>owner[key]=next,()=>delete owner[key]);
        else presets(parent,"condition",next=>owner[key]=next);
    }
    function renderRules(part) {
        const list=$("rule-list");
        list.replaceChildren();
        edits=[];
        $("rule-tabs").style.display=selected===null?"none":"block";
        for(const id of ["enter","exit","guard","actions"])
            $(id).style.display=(edge<0)===["enter","exit"].includes(id)?"inline-block":"none";
        $("attributes").style.display=hook?"none":"block";
        $("rules").style.display=hook?"block":"none";
        if(!hook)return;
        $("rule-caption").textContent=hook;
        renderRuleContents(list,part,hook);
    }
    function renderRuleContents(list,part,hook) {
        ruleDraft=copy(part);
        if(hook==="when"||hook==="enabled_when")return guard(list,ruleDraft,hook);
        const actions=ruleDraft[hook]||[];
        if(!Array.isArray(actions))throw Error(hook+" 必须为数组");
        presets(list,"action",action=>{actions.push(action);ruleDraft[hook]=actions;});
        actions.forEach((action,i)=>{
            const card=element(list,"div","rule-card");
            element(card,"div","rule-title",(i+1)+" / "+action.type);
            const swap=j=>[actions[i],actions[j]]=[actions[j],actions[i]];
            if(i>0)ruleButton(card,"上移",()=>swap(i-1));
            if(i+1<actions.length)ruleButton(card,"下移",()=>swap(i+1));
            ruleButton(card,"删除",()=>actions.splice(i,1));
            parameters(card,action,true);
            element(card,"div","rule-field","执行条件 · when");
            guard(card,action);
        });
    }
    for(const [id,key] of Object.entries({properties:null,enter:"on_enter",exit:"on_exit",actions:"actions",guard:"when"}))
        bind(id,()=>{hook=key;select(selected,edge);});
    $("rule-apply").onclick=()=>safe(()=>{edits.forEach(edit=>edit.apply());saveRules();});
    $("rule-reset").onclick=()=>select(selected,edge);
    // Offline behavior copies live in the project, never in the runtime graph JSON.
    let behaviorId=null, behaviorDraft, behaviorBase, taskIndex, taskSource, taskFields=[];
    const taskMessage=text=>$("task-message").textContent=text;
    const taskDirty=()=>taskFields.some(f=>f.input.value!==f.original) || $("task-source").value!==taskSource;
    const behaviorDirty=()=>behaviorId!==null && (taskDirty() || JSON.stringify(behaviorDraft)!==behaviorBase);
    function taskReady() {
        if(!taskDirty())return true;
        taskMessage("请先应用属性或放弃字段修改");
        return false;
    }
    $("debug-open").style.display="none";
    const groups=["sequence","parallel","random","repeat"];
    const newStep=type=>groups.includes(type)?{type,children:[newStep("wait")]}:type==="wait"?{type,duration:20}:{type};
    let taskPath=[];
    const stepSlot=()=>taskPath.at(-1)??taskIndex;
    function siblings(){
        let list=behaviorDraft.tasks, pos=taskIndex;
        for(const child of taskPath){list=list[pos].children;pos=child;}
        return list;
    }
    function checkStep(node,depth){
        if(depth>12||!object(node)||(depth>0||node.type!==undefined)&&typeof node.type!=="string")throw Error("步骤格式错误或超过 12 层");
        if(groups.includes(node.type)){
            const list=node.children;
            if(!Array.isArray(list)||!list.length||list.length>(node.type==="repeat"?1:32))throw Error("children 数量错误");
            list.forEach(child=>checkStep(child,depth+1));
        }else if(node.children)throw Error("请先移除 children");
    }
    function renderTask(index,path=[]) {
        taskPath=path;
        taskIndex=index;
        const tasks=behaviorDraft.tasks;
        $("tasks").replaceChildren();
        tasks.forEach((task,i)=>{
            const button=element($("tasks"),"button","",(i+1)+" / "+(task.id||"task"+i)+" · "+(task.type||"stand"));
            if(i===index)button.className="button button-primary button-small";
            button.onclick=()=>{if(taskReady())renderTask(i);};
        });
        const part=index<0?copy(behaviorDraft):siblings()[stepSlot()];
        $("task-path").textContent=index<0?"":"任务 "+[index,...path].map(i=>i+1).join(" / ")+" · "+part.type;
        $("task-parent").style.display=path.length?"block":"none";
        $("task-group").style.display=groups.includes(part.type)?"block":"none";
        $("task-children").replaceChildren();
        if(groups.includes(part.type)&&Array.isArray(part.children))part.children.forEach((child,i)=>{
            if(object(child))element($("task-children"),"button","button button-secondary button-small",(i+1)+" · "+child.type)
                .onclick=()=>{if(taskReady())renderTask(index,[...path,i]);};
        });
        if(index<0)delete part.tasks;
        $("task-pick-anchor").style.display=index>=0&&["visit","move_to"].includes(part.type)?"block":"none";
        $("task-pick-anchor").onclick=()=>picker("anchor",value=>$("task-anchor").value=value);
        $("task-controls").style.display=index<0?"none":"block";
        $("task-fields").replaceChildren();
        const keys=index<0?["leash","sense_interval","look_range","greeting","on_stuck"]:
            path.length?["type","duration","timeout","weight","radius","anchor","animation","poi","actor"]:
            ["id","type","priority","radius","cooldown","timeout","gesture","interruptible","anchor","duration","route"];
        if(part.type==="repeat")keys.push("count");
        taskFields=keys.map(key=>{
            const cell=element($("task-fields"),"div","task-field");
            element(cell,"span","",key);
            const input=element(cell,"input","");
            input.id="task-"+key;
            const original=input.value=String(part[key]??"");
            return {input,original,key};
        });
        taskSource=$("task-source").value=JSON.stringify(part,null,2);
        taskMessage("离线行为副本 · 应用字段后保存到工程，再下载工程或单独导出行为文件");
    }
    function loadBehavior(value) {
        if(!object(value) || value.tasks!==undefined && (!Array.isArray(value.tasks)||!value.tasks.every(object)))
            throw Error("无效的行为文件");
        behaviorDraft=copy(value);
        behaviorDraft.tasks??=[];
        renderTask(-1);
    }
    bind("edit-behavior",()=>{
        const key=graph.states[selected].behavior || "studio:local/"+selected;
        if(typeof key!=="string"||!key)return status("请先填写行为 ID 并应用属性");
        behaviorId=key;
        const existing=Object.hasOwn(behaviors,key);
        loadBehavior(existing?behaviors[key]:{tasks:[]});
        behaviorBase=JSON.stringify(behaviorDraft);
        $("behavior-panel").style.display="block";
        $("behavior-title").textContent="行为 / "+key;
        if(!existing)taskMessage("工程中没有此行为的内容。请导入对应 JSON 或从空白开始，目录仅提供名称。");
    });
    $("behavior-offline").style.display="block";
    $("behavior-save").textContent="写入工程";
    $("behavior-back").onclick=()=>{
        if(behaviorDirty()&&!confirm("放弃尚未写入工程的行为修改？"))return;
        behaviorId=null;
        $("behavior-panel").style.display="none";
    };
    function behaviorAction(id,fn,check=true) {
        $(id).onclick=()=>{
            if(check&&!taskReady())return;
            try {fn();} catch(error){taskMessage(error.message);}
        };
    }
    behaviorAction("behavior-general",()=>renderTask(-1));
    behaviorAction("task-reset",()=>renderTask(taskIndex,taskPath),false);
    behaviorAction("task-parent",()=>renderTask(taskIndex,taskPath.slice(0,-1)));
    for(const type of [...groups,"wait","go_home","go_work","move_to","sit","play_animation","visit_poi","sleep","action","interact","use_block"])
        behaviorAction("step-"+type,()=>{
            const parent=siblings()[stepSlot()];
            if(taskPath.length+(groups.includes(type)?2:1)>12)throw Error("嵌套最多 12 层");
            const list=parent.children??=[];
            if(list.length>=(parent.type==="repeat"?1:32))throw Error("子任务已满，请先删除要替换的步骤");
            list.push(newStep(type));
            renderTask(taskIndex,[...taskPath,list.length-1]);
        });
    behaviorAction("task-apply",()=>{
        const part=JSON.parse($("task-source").value);
        if(!object(part))throw Error("需要 JSON 对象");
        for(const {input,original,key} of taskFields) {
            const text=input.value.trim();
            if(text===original)continue;
            if(!text)delete part[key];
            else if(["animation","actor","poi","id","type","gesture","anchor","route","greeting","on_stuck"].includes(key))part[key]=text;
            else if(key==="interruptible"){
                if(!["true","false"].includes(text))throw Error("interruptible: true / false");
                part[key]=text==="true";
            }else{
                const n=Number(text);
                if(!Number.isFinite(n)||(!["radius","look_range"].includes(key)&&!Number.isInteger(n)))throw Error(key+" 数值格式错误");
                part[key]=n;
            }
        }
        if(taskIndex<0) {
            if(Object.hasOwn(part,"tasks"))throw Error("请在左侧单独编辑任务");
            behaviorDraft={...part,tasks:behaviorDraft.tasks};
        } else {
            checkStep(part,taskPath.length);
            siblings()[stepSlot()]=part;
        }
        renderTask(taskIndex,taskPath);
        taskMessage("属性已应用，请写入工程");
    },false);
    for(const type of ["stand","wander","look","guard","follow_owner","stay","visit","studio_patrol",...groups])behaviorAction("preset-"+type,()=>{
        const tasks=behaviorDraft.tasks;
        let n=1;
        while(tasks.some(task=>task.id===type+"_"+n))n++;
        tasks.push({id:type+"_"+n,...newStep(type),...(type==="studio_patrol"?{duration:20}:{})});
        renderTask(tasks.length-1);
    });
    for(const [id,delta] of [["task-up",-1],["task-down",1]])behaviorAction(id,()=>{
        const i=stepSlot(),j=i+delta,tasks=siblings();
        if(i<0||j<0||j>=tasks.length)return;
        [tasks[i],tasks[j]]=[tasks[j],tasks[i]];
        if(taskPath.length)renderTask(taskIndex,[...taskPath.slice(0,-1),j]);
        else renderTask(j);
    });
    behaviorAction("task-delete",()=>{
        if(taskIndex>=0)siblings().splice(stepSlot(),1);
        if(taskPath.length)return renderTask(taskIndex,taskPath.slice(0,-1));
        renderTask(-1);
    });
    behaviorAction("behavior-save",()=>{
        const ids=new Set();
        behaviorDraft.tasks.forEach((task,i)=>{
            checkStep(task,0);
            const id=task.id||"task"+i;
            if(ids.has(id))throw Error("重复任务 ID："+id);
            ids.add(id);
        });
        checkpoint(snapshot());
        if(!graph.states[selected].behavior) {
            graph=copy(graph);
            graph.states[selected].behavior=behaviorId;
            select(selected);
        }
        behaviors={...behaviors,[behaviorId]:copy(behaviorDraft)};
        behaviorBase=JSON.stringify(behaviorDraft);
        title();
        taskMessage("已写入本地草稿，返回后请保存工程");
    });
    $("behavior-file").onchange=async e=>{
        const file=e.target.files[0];
        e.target.value="";
        if(!file||!taskReady())return;
        try {loadBehavior(JSON.parse(await file.text()));}catch(error){taskMessage(error.message);}
    };
    behaviorAction("behavior-export",()=>download(behaviorDraft,behaviorId.replace(/[^a-z0-9_.-]/gi,"_")+".json"));
    select("idle");
    saved=fingerprint();
    title();
})();
