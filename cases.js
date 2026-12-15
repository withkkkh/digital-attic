// Rounded cartridge mesh. The existing HTML buttons own selection and input.
// If WebGL is unavailable the CSS version uses the same Blender atlases.
(() => {
  window.createCases = function createCases(room,tracks,mouldURL) {
    if (!window.WebGL2RenderingContext || !window.OffscreenCanvas || !window.Worker ||
        !HTMLCanvasElement.prototype.transferControlToOffscreen || !CanvasRenderingContext2D.prototype.roundRect) return null;
    // Do not request cross-origin pixels for a WebGL texture. Regular image
    // elements can still show these covers, including on a file: preview.
    function readable(src) {
      if(!src)return false;
      try{
        const u=new URL(src,document.baseURI);
        return u.protocol==='data:' || (u.protocol!=='file:' && u.origin===location.origin);
      }catch{return false}
    }
    if(!readable(mouldURL(0)) || !tracks.every(t=>readable(t.cover)))return null;
    const rack=room.querySelector('.music-rack'),cards=room.querySelector('.music-cards');
    const canvas=document.createElement('canvas');
    canvas.className='music-optics';
    canvas.setAttribute('aria-hidden','true');
    // Creating a new context, compiling shaders and uploading the print atlas
    // must not delay the first click or compete with a drag on the main thread.
    const script=URL.createObjectURL(new Blob(['('+caseWorker.toString()+')()'],{type:'text/javascript'}));
    let worker;
    try{worker=new Worker(script)}finally{URL.revokeObjectURL(script)}
    const offscreen=canvas.transferControlToOffscreen();
    const images=tracks.map((t,i)=>({
      title:t.title,cover:new URL(t.cover,document.baseURI).href,shell:new URL(mouldURL(i),document.baseURI).href
    }));
    let frame=[],stopped=false,size=null,busy=false,dirty=false;
    const state=()=>document.documentElement.dataset.theme;
    function paint(){
      if(stopped||!frame.length||!size||room.hidden||document.hidden)return;
      // Drop obsolete pointer positions if drawing falls behind on a phone.
      if(busy){dirty=true;return}
      busy=true;
      worker.postMessage({frame,size,theme:state(),playing:room.classList.contains('music-playing')});
    }
    function measure(){
      const w=rack.clientWidth,h=rack.clientHeight;
      if(!w||!h||stopped)return;
      const scale=Math.min(window.devicePixelRatio,2,2500/w);
      size=[Math.round(w*scale),Math.round(h*scale),2*cards.clientWidth/w,2*cards.clientWidth/h];
      paint();
    }
    function stop(){
      if(stopped)return;
      stopped=true;
      rack.classList.remove('moulded');
      observer.disconnect();sizeObserver.disconnect();
      document.removeEventListener('visibilitychange',paint);
      canvas.hidden=true;worker.terminate();
    }
    rack.append(canvas);
    const observer=new MutationObserver(paint);
    observer.observe(room,{attributeFilter:['class']});
    observer.observe(document.documentElement,{attributeFilter:['data-theme']});
    const sizeObserver=new ResizeObserver(measure);
    sizeObserver.observe(rack);
    document.addEventListener('visibilitychange',paint);
    canvas.addEventListener('webglcontextlost',stop);
    worker.onmessage=({data})=>{
      if(data.failed){stop();return}
      if(data.drawn){
        busy=false;
        if(dirty){dirty=false;paint()}
        return;
      }
      if(data.theme===state())rack.classList.toggle('moulded',data.ready);
    };
    worker.onerror=stop;
    worker.postMessage({canvas:offscreen,tracks:images,compact:innerWidth<700},[offscreen]);
    measure();
    return poses=>{frame=poses;paint()};
  };

  function caseWorker(){
    let render;
    self.onmessage=({data})=>{
      try{
        if(data.canvas)render=start(data);
        else {render(data);self.postMessage({drawn:true})}
      }catch(error){
        console.warn('Using CSS cases because WebGL could not start.',error.message);
        self.postMessage({failed:true});
      }
    };
    function start({canvas,tracks,compact}){
      const gl=canvas.getContext('webgl2',{antialias:true,alpha:true,depth:false,premultipliedAlpha:true});
      if(!gl)throw new Error('WebGL2 unavailable');
      const program=gl.createProgram();
      function compile(type,source) {
        const s=gl.createShader(type);
        gl.shaderSource(s,source);gl.compileShader(s);
        if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));
        gl.attachShader(program,s);gl.deleteShader(s);
      }
      compile(gl.VERTEX_SHADER,`#version 300 es
      precision highp float;
      layout(location=0) in vec3 pos;
      layout(location=1) in vec3 n;
      uniform vec4 pose;
      uniform vec2 layoutSize;
      uniform float lean;
      out vec3 point;
      out vec3 normal;
      out vec3 local;
      out vec3 localNormal;
      mat2 spin(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
      vec3 rotateCase(vec3 v){
        v.xy=spin(-pose.w)*v.xy;
        v.xz=spin(-pose.z)*v.xz;
        v.yz=spin(-lean)*v.yz;
        return v;
      }
      void main(){
        local=pos;localNormal=n;
        normal=rotateCase(n);
        point=rotateCase(pos);
        float w=1.-point.z/3.6;
        vec2 xy=point.xy*pose.y+w*vec2(pose.x,-.054*(1.-pose.y));
        gl_Position=vec4(layoutSize*xy,0.,w);
      }`);
      compile(gl.FRAGMENT_SHADER,`#version 300 es
      precision highp float;
      uniform sampler2D surface;
      uniform vec4 pose;
      uniform float lamp;
      uniform float light;
      uniform float theme;
      in vec3 point;
      in vec3 normal;
      in vec3 local;
      in vec3 localNormal;
      out vec4 outColor;
      float rect(vec2 p,vec2 halfSize,float r){
        vec2 q=abs(p)-halfSize+r;
        return min(max(q.x,q.y),0.)+length(max(q,vec2(0)))-r;
      }
      float band(float x,float a,float b,float softness){
        return smoothstep(a-softness,a,x)*(1.-smoothstep(b,b+softness,x));
      }
      void main(){
        vec3 N=normalize(normal), V=normalize(vec3(0.,0.,3.6)-point),R=reflect(-V,N);
        float f=pow(1.-clamp(dot(V,N),0.,1.),3.);
        vec2 uv=vec2(local.x+.5,.5-local.y/.895);
        float facing=smoothstep(.14,.86,localNormal.z);
        vec2 at=clamp(uv,vec2(.006),vec2(.994));
        vec2 sideUV=vec2(1120./1200.-local.z*1024./1200.,at.y);
        vec2 front=vec2(at.x*1024./1200.,at.y);
        vec4 face=texture(surface,front);
        vec4 side=texture(surface,sideUV);
        vec3 base=mix(side.rgb,face.rgb,face.a*facing);
        float printWindow=1.-smoothstep(-.002,.001,rect(uv-vec2(.5,.3627),vec2(.4455,.2602),.016));
        float label=1.-smoothstep(-.003,.001,rect(uv-vec2(.5,.7903),vec2(.4356,.1255),.015));
        float sticker=1.-smoothstep(-.002,.002,rect(uv-vec2(.8228,.755),vec2(.0783,.0576),.013));
        float angle=pose.z;
        vec2 under=front+vec2(sin(angle)*.016,light*.001);
        under=clamp(under,vec2(.0468,.105),vec2(.8064,.620));
        vec3 art=texture(surface,under).rgb;
        art*=1.-.26*exp(-.9*max(0.,uv.y-.102)*200.);
        base=mix(base,art,printWindow);
        const float PI=3.14159265359;
        vec3 foil=.83+.122*cos(2.*PI*(uv.x*8.2+uv.y*4.4+angle*.51+light*.42+vec3(.36,.08,.7)));
        base=mix(base,base*foil*1.14,sticker*(1.-step(1.5,theme)));
        float key=dot(R,normalize(vec3(.52,.74,.44)));
        float studio=R.x-R.y*.35-.07*light;
        float wide=band(studio,.07,.25,.26)*.24;
        float strip=band(studio,.106,.127,.015)*.28;
        float rim=1.-abs(localNormal.z);
        float lid=smoothstep(.015,.23,1.-abs(localNormal.z))*smoothstep(.0,.9,abs(localNormal.z));
        float panel=point.x-.34*point.y+sin(angle)*1.65+light*.35;
        float wall=band(panel,-.47,-.3,.15)*.145+band(panel,-.29,-.26,.015)*.08;
        float ridge=pow(max(0.,key),22.)*.63+pow(max(0.,dot(R,normalize(vec3(-.8,.15,.58)))),26.)*.36;
        float flare=point.y+local.z*1.91+.19*sin(pose.x*6.+.77)+.12*R.x;
        float grip=band(flare,-.094,.018,.119)*.28+band(flare,-.04,-.011,.016)*.19;
        float rimLine=band(local.z,.027,.032,.006)*.26+band(local.z,-.044,-.036,.009)*.15;
        float lit=wall+wide*.24+strip*.12+(grip+rimLine)*rim*.84+ridge*(.37+lid);
        float filament=abs(R.y+.3*R.x-.11);
        float edgeSparkle=band(filament,.0,.054,.078)*lid*.55;
        lit+=edgeSparkle+.21*lid+.022*rim;
        float tint=smoothstep(.0,.9,abs(sin(angle)));
        vec3 col=base*(1.-tint*.072+rim*.044-.051*abs(pose.x));
        col+=vec3(.014,.017,.018)*rim;
        col+=.047*base*base*lid;
        vec3 reflection=mix(vec3(1.,.992,.985),vec3(.843,.949,1.),.46+.40*sin(5.*R.x));
        col=mix(col,reflection,clamp(lit*(1.-.65*label)+f*.28,0.,.86));
        float led=length((uv-vec2(.1416,.054))*vec2(1.,.895));
        col=mix(col,mix(vec3(.52,.60,.62),vec3(.8,1.,1.),lamp),1.-smoothstep(.007,.010,led));
        col+=vec3(.1,.78,1.)*lamp*.72*exp(-led*80.);
        outColor=vec4(col,1.);
      }`);
      gl.linkProgram(program);
      if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);gl.enable(gl.CULL_FACE);
      const verts=[],indices=[];
      const steps=10,row=(steps+1)*4;
      function section(z,round){
        const curve=.014,fillet=curve*(1-Math.cos(round)),r=.0475-fillet;
        for(let k=0;k<4;k++)for(let i=0;i<=steps;i++){
          const a=(k+i/steps)*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
          const cx=(k===0||k===3) ? .4525 : -.4525, cy=k<2 ? .4 : -.4;
          verts.push(cx+r*c,cy+r*s,z,c*Math.cos(round),s*Math.cos(round),Math.sin(round));
        }
      }
      for(let side of [-1,1])for(let j=0;j<6;j++){
        const a=(side<0?j-5:j)*Math.PI/10;
        section(side*.0385+.014*Math.sin(a),a);
      }
      for(let j=0;j<11;j++)for(let i=0;i<row;i++){
        const a=j*row+i,b=j*row+(i+1)%row;
        indices.push(a,b,a+row,b,b+row,a+row);
      }
      const center=verts.length/6;
      verts.push(0,0,.0525,0,0,1);
      for(let i=0;i<row;i++)indices.push(center,11*row+i,11*row+(i+1)%row);
      const vertex=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vertex);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);
      for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)}
      const elements=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,elements);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
      const u={};for(const k of ['pose','layoutSize','lamp','light','lean','theme'])u[k]=gl.getUniformLocation(program,k);
      const textures=new Map();
      const ext=gl.getExtension('EXT_texture_filter_anisotropic');
      const maxAnisotropy=ext?Math.min(4,gl.getParameter(ext.MAX_TEXTURE_MAX_ANISOTROPY_EXT)):1;
      const c=new OffscreenCanvas(compact?720:1200,compact?550:916);
      const g=c.getContext('2d');
      g.scale(c.width/1200,c.height/916);
      async function load(src){
        const response=await fetch(src);
        if(!response.ok)throw new Error('Texture response '+response.status);
        return createImageBitmap(await response.blob());
      }
      function rounded(g,x,y,w,h,r){
        g.beginPath();g.roundRect(x,y,w,h,r);
      }
      async function build(t,i,theme){
        const [shell,print]=await Promise.all([load(t.shell),load(t.cover)]);
        g.clearRect(0,0,1200,916);
        g.drawImage(shell,0,0,1200,916);
        g.save();
        rounded(g,55,93,914,478,16);g.clip();
        if(theme==='tower'){
          g.fillStyle='#792929';g.fillRect(55,93,914,478);
          g.beginPath();g.ellipse(512,456,439,360,0,Math.PI,2*Math.PI);g.lineTo(951,571);g.lineTo(73,571);g.closePath();g.clip();
        }
        const r=Math.max(914/print.width,478/print.height);
        g.drawImage(print,512-r*print.width/2,332-r*print.height/2,r*print.width,r*print.height);
        shell.close();print.close();
        g.restore();
        const tech=theme==='neon',tower=theme==='tower';
        g.save();rounded(g,65,609,894,230,13);g.clip();
        const paper=g.createLinearGradient(0,600,50,838);paper.addColorStop(0,'#f4efe8');paper.addColorStop(.52,'#fffdf7');paper.addColorStop(1,'#edeae3');
        g.fillStyle=tech?'#06111d':tower?'#ffe192':paper;g.fillRect(65,609,894,230);
        g.fillStyle=tech?'#d7ff46':tower?'#6c2124':'#29242e';
        g.font=tech?'bold 68px Consolas':tower?'72px Georgia':'italic 600 82px "Segoe Print","Bradley Hand",Georgia,serif';
        g.save();g.translate(tower?512:100,722);g.rotate(tower||tech?0:-.025);g.textAlign=tower?'center':'left';
        let title=String(t.title||'Track '+String(i+1).padStart(2,'0'));
        if(tech)title=title.toUpperCase();
        const width=tower?830:634,letters=Array.from(title);
        if(g.measureText(title).width>width*1.24){
          while(letters.length>1&&g.measureText(letters.join('')+'…').width>width*1.24)letters.pop();
          title=letters.join('')+'…';
        }
        g.fillText(title,0,0,width);g.restore();
        g.fillRect(65,771,894,1.6);g.font='bold 22px Consolas,monospace';g.letterSpacing='1.7px';
        g.fillText('DA · '+String(i+1).padStart(2,'0')+' / '+String(tracks.length).padStart(2,'0')+'   DIGITAL ATTIC',100,814);
        for(let x=743,k=0;x<918;k++){
          const w=[5,1.5,2.5,4,3,7,2,1.5,3,8,3,2][(k+i)%12];
          g.fillRect(x,781,w,46);x+=w+2+(k*11%4);
        }
        if(!tower){
          g.fillStyle=tech?'#d7ff46':'#f7f9fa';rounded(g,763,639,160,105,14);g.fill();
          g.lineWidth=1;g.strokeStyle='#838895';g.stroke();g.fillStyle='#252239';g.font='italic 900 50px Arial';g.letterSpacing='-4px';g.fillText('kkkh',785,709);
        }
        g.restore();
        const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
        gl.generateMipmap(gl.TEXTURE_2D);
        if(gl.getError()!==gl.NO_ERROR)throw new Error('Texture upload failed');
        if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,maxAnisotropy);
        return tex;
      };
      // Keep texture memory bounded even when a longer playlist is supplied.
      let poses=[],theme='',playing=false,ready=false,serial=0,stamp=0;
      const pending=new Map();
      const degrees=Math.PI/180;
      function fallback(){
        if(ready){ready=false;self.postMessage({ready,theme})}
      }
      function release(){
        serial++;
        for(const {texture} of textures.values())gl.deleteTexture(texture);
        textures.clear();pending.clear();
        fallback();
      }
      function lost(){
        self.postMessage({failed:true});
      }
      function request(i){
        if(pending.has(i))return;
        const job=serial;
        const task=build(tracks[i],i,theme).then(texture=>{
          if(job!==serial){gl.deleteTexture(texture);return}
          pending.delete(i);
          textures.set(i,{texture,used:stamp});
          if(textures.size>16){
            let oldest,age=Infinity;
            for(const [key,value] of textures)if(value.used<age){oldest=key;age=value.used}
            if(oldest!==undefined){gl.deleteTexture(textures.get(oldest).texture);textures.delete(oldest)}
          }
          if(!pending.size)draw();
        }).catch(error=>{
          if(job!==serial)return;
          console.warn('Using CSS cases because a texture was unavailable.',error);
          lost();
        });
        pending.set(i,task);
      }
      function draw(){
        if(!poses.length)return;
        stamp++;
        let missing=false;
        for(const p of poses){
          const index=p.i%tracks.length,entry=textures.get(index);
          if(entry)entry.used=stamp;
          else {missing=true;request(index)}
        }
        if(tracks.length>10 && poses.length<14){
          const ends=[poses.reduce((a,b)=>a.x<b.x?a:b),poses.reduce((a,b)=>a.x>b.x?a:b)];
          ends.forEach((p,j)=>{
            const i=(p.i+tracks.length+(j?1:-1))%tracks.length;
            if(!textures.has(i))request(i);
          });
        }
        if(missing){fallback();return}
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(u.theme,theme==='tower'?2:theme==='neon'?1:0);
        for(const p of poses.slice().sort((a,b)=>b.f-a.f)){
          gl.bindTexture(gl.TEXTURE_2D,textures.get(p.i%tracks.length).texture);
          gl.uniform4f(u.pose,p.x,p.scale,p.angle*degrees,p.tilt*degrees);
          gl.uniform1f(u.lean,p.lean*degrees);gl.uniform1f(u.light,p.light);
          gl.uniform1f(u.lamp,p.f<.5&&playing?1:0);
          gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);
        }
        if(!ready){ready=true;self.postMessage({ready,theme})}
      }
      canvas.addEventListener('webglcontextlost',lost);
      return data=>{
        const [w,h,sx,sy]=data.size;
        if(canvas.width!==w||canvas.height!==h){
          canvas.width=w;canvas.height=h;
          gl.viewport(0,0,w,h);
        }
        gl.uniform2f(u.layoutSize,sx,sy);
        if(theme!==data.theme){
          theme=data.theme;release();
          if(tracks.length<=10)tracks.forEach((_,i)=>request(i));
        }
        poses=data.frame;playing=data.playing;
        draw();
      };
    }
  }
})();
