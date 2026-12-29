import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const models = new Map<string,T.BufferGeometry>();
const glazes = new Map<string,T.MeshStandardMaterial>();

// A fine repeating tooth across the painted surfaces, with a much fainter woven stripe.
function grain() {
  const size=128, bytes=new Uint8Array(size*size*4);
  for(let i=0;i<bytes.length;i+=4){
    const value=248+5*Math.sin(i*139.37)+2*Math.cos(i*.25*Math.PI);
    bytes.set([value,value,value,255],i);
  }
  const map=new T.DataTexture(bytes,size,size);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.magFilter=T.LinearFilter;
  map.needsUpdate=true;
  return map;
}
const weave=grain();
export const breeze={value:0};

export async function loadAtelier(){
  for(const file of ['atelier.glb?v=112','storybook.glb?v=2']){
  const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(import.meta.env.BASE_URL+file);
  gltf.scene.traverse(object=>{
    const node=object as T.Mesh<T.BufferGeometry,T.Material>;
    if(node.isMesh){
      const geo=node.geometry;
      if(!geo.attributes.color || !geo.attributes.uv) throw Error('Incomplete artwork '+node.name);
      models.set(node.name,geo);
      node.material.dispose();
    }
  });
  }
  if(!models.has('Face'))throw Error('Incomplete model library');
}
export function art(parent:T.Object3D,name:string,x=0,y=0,z=0,size=1,color='#ffffff'){
  const geo=models.get(name);
  if(!geo)throw Error('Missing atelier model '+name);
  const polished=/Lens|Coil|Gear|Clockwork|Screw|Cell|Tile|Dew|Eye|Amethyst|Glimmer|Lamp|Post/.test(name);
  const foliage=/Orchard|Horizon|Grass|Bells|Shrub|House|Hair|Fir|Twig/.test(name);
  const sway=/Bells|Grass|Shrub/.test(name);
  const key=color+polished+foliage+sway;
  if(!glazes.has(key)){
    const material=new T.MeshStandardMaterial({
      color,vertexColors:true,roughness:polished?.34:.81,metalness:polished?.09:0,
      map:weave,roughnessMap:weave,side:foliage?T.DoubleSide:T.FrontSide,
    });
    if(sway)material.onBeforeCompile=shader=>{
      shader.uniforms.breeze=breeze;
      shader.vertexShader='uniform float breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        #ifdef USE_INSTANCING
          float phase=instanceMatrix[3].x*.76+instanceMatrix[3].z*.33;
          float gust=sin(breeze*1.94+phase)*.077+.039*cos(breeze*3.1+phase);
          transformed.x+=gust*pow(max(0.,position.y),2.);
        #endif
      `);
    };
    glazes.set(key,material);
  }
  const mesh=new T.Mesh(geo,glazes.get(key)!);
  mesh.name=name;
  mesh.position.set(x,y,z);
  mesh.scale.setScalar(size);
  parent.add(mesh);
  return mesh;
}

const shadowMap=(()=>{
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=96;
  const ctx=canvas.getContext('2d')!,brush=ctx.createRadialGradient(48,48,0,48,48,48);
  brush.addColorStop(0,'rgba(61,32,49,.46)');
  brush.addColorStop(.52,'rgba(65,40,58,.24)');
  brush.addColorStop(1,'rgba(63,35,48,0)');
  ctx.fillStyle=brush;
  ctx.fillRect(0,0,96,96);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  return map;
})();
const shadowMaterial=new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false});
const quad=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2);
export function contact(g:T.Object3D,x:number,y:number,z:number,r:number){
  const q=new T.Mesh(quad,shadowMaterial);
  q.name='Contact';
  q.position.set(x,y+.045,z);
  q.scale.set(r,1,r*.91);
  g.add(q);
  return q;
}

// Keep a full copy for the cached shadow pass. Compact only the visible transforms
// of scattered foliage into the draw buffer. InstancedMesh culls whole batches.
export function gardenCulling(group:T.Object3D){
  const batches=group.children.flatMap(mesh=>{
    if(!(mesh instanceof T.InstancedMesh)||mesh.count<5||!mesh.name)return [];
    mesh.computeBoundingSphere();
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    const all=mesh.instanceMatrix.array.slice();
    const tall=/Orchard|Horizon|Fir/.test(mesh.name);
    const small=/Bells|Grass|Toadstools|Twig/.test(mesh.name);
    const radius=tall?7:mesh.name.startsWith('Stone')?8:1.55;
    // Shore rocks support the skyline trees. Cull both by view, never by distance.
    const range=small?26:tall||mesh.name.startsWith('Stone')?Infinity:56;
    return [{all,mesh,radius,range}];
  });
  const matrix=new T.Matrix4(),frustum=new T.Frustum(),sphere=new T.Sphere();
  const previous=new T.Matrix4();
  return (camera:T.Camera,shadows:boolean,quality:boolean)=>{
    camera.updateMatrixWorld();
    matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
    if(!shadows&&matrix.equals(previous))return;
    if(shadows)previous.identity();
    else previous.copy(matrix);
    frustum.setFromProjectionMatrix(matrix);
    for(const {mesh,all,range,radius} of batches){
      const attr=mesh.instanceMatrix;
      if(shadows){
        attr.array.set(all);
        mesh.count=all.length/16;
      }else{
        mesh.count=0;
        const max=range*(quality?1:.75);
        sphere.radius=radius;
        for(let i=0;i<all.length;i+=16){
          sphere.center.fromArray(all,i+12);
          if(camera.position.distanceToSquared(sphere.center)>max*max||!frustum.intersectsSphere(sphere)) continue;
          const offset=mesh.count++*16;
          for(let j=0;j<16;j++)attr.array[offset+j]=all[i+j];
        }
      }
      attr.needsUpdate=true;
    }
  };
}

export function butterflies(scene:T.Scene){
  const flock=new T.Group();
  scene.add(flock);
  const flights=Array.from({length:9},(_,i)=>{
    const moth=new T.Group();
    flock.add(moth);
    const wings=[-1,1].map(k=>{
      const wing=art(moth,'Wing',0,0,0,.69);
      wing.scale.x*=k;
      return wing;
    });
    return {moth,wings,r:5+i*2.7,a:i*2.4+.49};
  });
  return (time:number,visible:boolean)=>{
    flock.visible=visible;
    if(!visible)return;
    for(const {moth,wings,r,a} of flights){
      const theta=a+time*1.35;
      moth.position.set(r*Math.sin(a)+1.19*Math.sin(theta),
        1.24+.17*Math.sin(2.42*theta)+.36*Math.cos(theta*.72),r*Math.cos(a)+.98*Math.cos(theta));
      moth.rotation.y=theta+Math.PI/2;
      wings[0].rotation.z=-.29-.67*Math.sin(14*theta);
      wings[1].rotation.z=-wings[0].rotation.z;
    }
  };
}
