import * as T from 'three';

// Concentric squares map one-to-one to rings. Every edge vertex belongs to the
// perimeter, with no overlapping triangles or pinched corners beyond the shore.
export function roundGround(radius:number,steps:number){
  const geo=new T.PlaneGeometry(2,2,steps,steps).rotateX(-Math.PI/2);
  const {position,uv}=geo.attributes;
  for(let i=0;i<position.count;i++){
    const u=position.getX(i),v=position.getZ(i);
    const horizontal=Math.abs(u)>Math.abs(v);
    const r=radius*(horizontal?u:v);
    const angle=r===0?0:Math.PI*.25*(horizontal?v/u:2-u/v);
    const x=r*Math.cos(angle),z=r*Math.sin(angle);
    position.setXYZ(i,x,0,z);
    // Keep the baked 96-unit ambient occlusion map in world coordinates.
    uv.setXY(i,.5+x/96,.5-z/96);
  }
  return geo;
}

export const moonSteps=160;
const smooth=T.MathUtils.smoothstep;
const mix=T.MathUtils.lerp;

// Sample a shared 3D noise field on the sphere so the maria meet across
// the longitude seam and retain their scale at the south pole.
function lattice(i:number){
  let h=Math.imul(i^(i>>>16),0x45d9f3b);
  h=Math.imul(h^(h>>>16),0x45d9f3b);
  return ((h^(h>>>16))>>>0)/4294967296;
}
function noise(x:number,y:number,z:number){
  const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);
  const a=smooth(x-i,0,1),b=smooth(y-j,0,1),c=smooth(z-k,0,1);
  const n=i+137*j+50021*k;
  const row=(s:number)=>mix(lattice(s),lattice(s+1),a);
  return mix(mix(row(n),row(n+137),b),mix(row(n+50021),row(n+50158),b),c);
}

export function lunarShell(radius:number){
  const start=Math.PI/3, size=radius/Math.sin(start);
  const geo=new T.SphereGeometry(size,4*moonSteps,128,0,Math.PI*2,start,Math.PI-start);
  geo.translate(0,-size*Math.cos(start),0);
  const normals=geo.attributes.normal;
  const colors=new T.BufferAttribute(new Float32Array(normals.count*3),3);
  const high=new T.Color('#fff3dc'),low=new T.Color('#9895b6');
  const dusk=new T.Color('#8781b7'),shade=new T.Color(),n=new T.Vector3();
  const light=new T.Vector3(-.69,-.47,.56).normalize();
  for(let i=0;i<normals.count;i++){
    n.fromBufferAttribute(normals,i);
    const {x,y,z}=n;
    const field=(s:number)=>noise(x*s+17.6,y*s+4.1,z*s-8.3)-.5;
    const broad=field(3.7),medium=field(8.7),small=field(21),dust=field(54)+.58*field(121);
    const sea=smooth(broad+.54*medium+.24*small+.12*dust,.025,.173);
    const mineral=.86*sea+.18*medium+.19*small+.16*dust;
    const sun=smooth(n.dot(light),-.64,.76);
    shade.copy(high).lerp(low,mineral).multiplyScalar(.8+.34*sun)
      .lerp(dusk,.64*(1-sun));
    colors.setXYZ(i,shade.r,shade.g,shade.b);
  }
  geo.setAttribute('color',colors);
  // Keep the Moon softly lit even beneath the horizon, independent of the
  // active island's local lights. The edge highlight follows the viewer.
  const mat=new T.MeshBasicMaterial({vertexColors:true});
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying float limb;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      float facing = dot(normalize(normalMatrix * normal),normalize(-mvPosition.xyz));
      limb = pow(1.0-clamp(facing,0.0,1.0),3.0);`);
    shader.fragmentShader='varying float limb;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight = mix(outgoingLight,vec3(1.05,1.04,1.32),limb*.76);
      #include <opaque_fragment>`);
  };
  return new T.Mesh(geo,mat);
}
