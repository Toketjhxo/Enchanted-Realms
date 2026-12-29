import * as T from 'three'

// A shared object-space field continues across the joints between basalt blocks.
export function fissures(g:T.Group,energy:T.IUniform<number>){
 for(const child of g.children as T.InstancedMesh[]){
   const mat=(child.material as T.MeshStandardMaterial).clone()
   mat.emissive.set('#311932')
   mat.onBeforeCompile=shader=>{
     shader.uniforms.energy=energy
     shader.vertexShader='varying vec3 rockPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       rockPosition=(instanceMatrix*vec4(position,1.)).xyz;
     `)
     shader.fragmentShader='varying vec3 rockPosition;uniform float energy;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
       #include <emissivemap_fragment>
       vec3 p=rockPosition;
       vec2 q=p.xz/(1.+.045*p.y)*.105;
       q+=.14*sin(q.yx*3.4)+.04*sin(q*11.31);
       vec2 cell=floor(q),f=fract(q);
       float first=10.,second=10.;
       for(int x=-1;x<=1;x++)for(int z=-1;z<=1;z++){
         vec2 o=vec2(float(x),float(z)),a=o+cell;
         vec2 seed=fract(sin(vec2(dot(a,vec2(37.1,14.7)),dot(a,vec2(53.3,19.1))))*15413.);
         vec2 d=o+.15+seed*.7-f;
         float r=dot(d,d);
         second=min(max(r,first),second);first=min(r,first);
       }
       float line=sqrt(second)-sqrt(first);
       float vein=(1.-smoothstep(-2.,-.3,p.y))*smoothstep(-.45,.38,sin(p.x*.31+p.y*.47)+cos(p.z*.56));
       vec3 melt=vec3(1.,.04,.002)*exp(-line*16.)+vec3(1.,.32,.014)*(1.-smoothstep(.007,.039,line));
       totalEmissiveRadiance+=vein*melt*(.96+energy);
     `)
   }
   child.material=mat
 }
}

// A feathered edge and a warm lower rim keep distant banks soft against the sky.
function cloudTexture(variant:number){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=256
 const c=canvas.getContext('2d')!
 c.filter='blur(4px)'
 for(const [x,y,r] of [[88,168,59],[159,135,77],[343,139,73],[415,173,51],[251,118,102],[133,173,64],[325,169,61],[224,180,59]]){
   const cy=y+variant*.08*(152-y)+variant*.18*r*Math.sin(x)
   const wash=c.createLinearGradient(0,cy-r,0,cy+.87*r)
   wash.addColorStop(0,'#8c3458');wash.addColorStop(.64,'#cf4850');wash.addColorStop(1,'#ff9861')
   c.fillStyle=wash;c.beginPath();c.ellipse(x,cy,r*1.14,r*(.84-.065*variant),0,0,Math.PI*2);c.fill()
 }
 return new T.CanvasTexture(canvas)
}
export function cloudBanks(parent:T.Object3D){
 const maps=[0,1,2].map(variant=>{const map=cloudTexture(variant);map.colorSpace=T.SRGBColorSpace;return map})
 const banks:T.Sprite[]=[]
 for(let i=0;i<38;i++){
   const a=i*2.39996,r=i<24?37+10*Math.sin(i*1.76):69
   const mat=new T.SpriteMaterial({map:maps[i%3],fog:false,depthWrite:false,transparent:true,toneMapped:false})
   const puff=new T.Sprite(mat)
   const size=i<24?22+10*Math.cos(i):17+6*Math.cos(i*2)
   puff.position.set(r*Math.sin(a),i<24?-25+4*Math.sin(i*1.6):9+6*Math.sin(i),r*Math.cos(a))
   puff.scale.set(i%2?-size:size,size*(.38+.12*Math.cos(i*2.7)),1)
   banks.push(puff);parent.add(puff)
 }
 const world=new T.Vector3()
 return (active:boolean,camera:T.Camera)=>{
   banks.forEach((s,i)=>{
     s.visible=i<24||active
     if(!s.visible)return
     const d=s.getWorldPosition(world).distanceTo(camera.position)
     s.material.opacity=T.MathUtils.smoothstep(d,16,34)*(active?.89:.39)
   })
 }
}
