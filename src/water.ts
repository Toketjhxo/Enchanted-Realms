import * as T from 'three';
import {art} from './atelier';
import {streamX} from './gardens';
import { Reflector } from 'three/addons/objects/Reflector.js';

export function waters(){
  const falls=cascade();
  const surface=new T.PlaneGeometry(67,67,72,72)
  const reflection=new Reflector(surface,{
    textureWidth:512,textureHeight:288,multisample:0,clipBias:.001,
    shader:{
      uniforms:{localPlane:{value:new T.Vector4()},time:{value:0},stepAt:{value:new T.Vector3(0,0,-10)},color:{value:null},
        textureMatrix:{value:null},tDiffuse:{value:null},lagoon:{value:true},quality:{value:true}},
      vertexShader:`
        uniform float time;
        uniform mat4 textureMatrix;
        uniform vec4 localPlane;
        varying vec2 q;
        varying vec4 uvRef;
        varying vec3 p;
        void main(){
          q=position.xy*localPlane.xy+localPlane.zw;
          p=(modelMatrix*vec4(position,1.)).xyz;
          float wave=.018*sin(p.x*1.53+p.z+time*1.38)+.011*cos(p.z*2.-time*2.);
          p.y+=wave*(1.-smoothstep(30.,31.2,length(q)));
          uvRef=textureMatrix*vec4(position,1.);
          gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
        }`,
      fragmentShader:`
        varying vec2 q;
        uniform sampler2D tDiffuse;
        uniform float time;
        uniform bool lagoon,quality;
        uniform vec3 stepAt;
        varying vec4 uvRef;
        varying vec3 p;
        void main(){
          if(length(q)>32.7)discard;
          float d=distance(cameraPosition,p),t=time*.54;
          float w=sin(q.x*.68+sin(q.y*.53+t))*.45+cos(q.y*.63+cos(q.x*.82-t))*.45;
          float r=sin(q.x*1.73+sin(q.y*3.+t)+t)+cos(q.y*3.1+sin(q.x*2.-t));
          float ripple=sin(q.y*9.+q.x*4.+sin(q.x*3.+t*2.)*1.7+t*4.);
          vec2 uv=uvRef.xy/uvRef.w+vec2(.009*r,.014*ripple+.016*w);
          vec3 sky=quality?texture2D(tDiffuse,clamp(uv,.001,.999)).rgb:vec3(.59,.89,.99);
          float angle=1.-abs(normalize(cameraPosition-p).y);
          vec3 color=mix(vec3(.016,.365,.605),vec3(.166,.816,.773),.49+.44*w);
          float caustic=abs(sin(q.x*3.1+r+t)+cos(q.y*3.3+t+w));
          color+=.086*(1.-smoothstep(.0,.179,caustic));
          color=mix(color,sky,.106+.48*pow(angle,3.));
          color+=.68*smoothstep(1.71,1.98,r)*smoothstep(.27,.96,ripple);
          float age=time-stepAt.z;
          color+=.47*(1.-smoothstep(0.,.061,abs(distance(q,stepAt.xy)-age*2.7)))*(1.-smoothstep(.1,.77,age));
          if(lagoon){
            float shore=min(abs(length(q)-2.36),abs(length(q-vec2(11.,-10.))-4.04));
            color+=.41*(1.-smoothstep(0.,.115,shore+.062*r));
          }
          gl_FragColor=vec4(mix(color,vec3(.24,.69,.88),.68*smoothstep(30.,124.,d)),lagoon?1.:.77);
          #include <colorspace_fragment>
        }`
    }
  });
  const mat=reflection.material as T.ShaderMaterial;
  reflection.rotation.x=-Math.PI*.5;
  const reflect=reflection.onBeforeRender;
  let reflected=-Infinity;
  reflection.onBeforeRender=function(...args){
    // Reuse the matching projection and texture between reflection passes.
    const now=performance.now()
    if(mat.uniforms.quality.value&&now-reflected>=32){
      reflected=now;reflect.apply(this,args)
    }
  };
  return {reflection,falls,uniforms:mat.uniforms,configure(zone:number,quality:boolean){
    const lagoon=zone===2;
    reflection.visible=zone>=1&&zone<=3;
    falls.visible=reflection.visible;
    if(falls.visible){
      falls.position.set(lagoon?24.71:streamX(-28,zone),lagoon?0:-.094,lagoon?-14.94:-28);
      falls.rotation.y=lagoon?-1.03:zone===1?.371:-.371;
      falls.scale.setScalar(lagoon?1.09:1);
    }
    reflection.position.y=lagoon?0:-.094;
    mat.transparent=!lagoon;
    mat.uniforms.lagoon.value=lagoon;
    mat.uniforms.quality.value=quality;
    // The small ponds don't need a full-world mirror. Use the sky tint on low quality.
    if(!lagoon){
      reflection.scale.set(.155*138/67,.281*138/67,1);
      reflection.position.x=zone===1?-19:19;
      reflection.position.z=-19;
    }else{
      reflection.scale.setScalar(1);
      reflection.position.x=reflection.position.z=0;
    }
    // Island-local coordinates keep the shoreline and ripples aligned across crossings.
    mat.uniforms.localPlane.value.set(reflection.scale.x,-reflection.scale.y,reflection.position.x,reflection.position.z);
  }};
}

// A curved sheet over a rock lip. The stream and lagoon use the same material clock.
function cascade(){
  const group=new T.Group();
  const geo=new T.PlaneGeometry(1,1,29,25);
  const pos=geo.attributes.position;
  for(let i=0;i<pos.count;i++){
    const u=pos.getX(i),v=pos.getY(i)+.5;
    const z=1.21-1.42*v**6-.47*v+.071*Math.sin(u*48);
    pos.setXYZ(i,u*(3.52-.93*v),3.49*(1-(1-v)**1.39)-.11,z);
  }
  geo.computeVertexNormals();
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,
    uniforms:{time:{value:0}},
    vertexShader:`varying vec2 q;
      void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 q;uniform float time;
      void main(){
        float wave=sin(q.x*51.+time)+sin(q.x*79.-time);
        float jet=sin(q.y*13.+time*5.+sin(q.x*18.)*3.);
        vec3 blue=mix(vec3(.24,.75,.91),vec3(.73,.97,.99),.48+.18*wave+.15*jet);
        float foam=(1.-smoothstep(.067,.229,q.y+.027*wave))+smoothstep(.84,1.,q.y+.024*jet);
        gl_FragColor=vec4(mix(blue,vec3(1.),min(1.,foam)),1.);
      }`
  });
  const sheet=new T.Mesh(geo,mat);
  group.add(sheet);
  for(const k of [-1,1]){
    for(let i=0;i<4;i++){
      const stone=art(group,'Stone2',k*(2.15+i*.39),i*.836,-1.36);
      stone.rotation.y=i*1.52;
      stone.scale.set(2.94,3.8,3.21);
    }
    art(group,'Fir',k*3.1,3.78,-1.46,.712);
    art(group,'Stone2',k*2.09,-.086,1.215,1.521);
    art(group,'Shrub1',k*2.08,.337,1.304,.89);
  }
  art(group,'Stone3',0,1.96,-1.91).scale.set(4.67,3.78,3.76);
  const foam=new T.InstancedMesh(new T.SphereGeometry(1,9,6),new T.MeshBasicMaterial({color:'#e4ffff'}),27);
  const matrix=new T.Matrix4();
  for(let i=0;i<27;i++){
    const r=.137+.236*Math.cos(i*17)**2;
    matrix.makeScale(r,r*.648,r).setPosition((i-13)*.129,.026,1.16+.301*Math.sin(i*2.4));
    foam.setMatrixAt(i,matrix);
  }
  group.add(foam);
  return Object.assign(group,{update(t:number){
    mat.uniforms.time.value=t;
    foam.position.y=.044*Math.sin(t*4.12);
  }});
}
