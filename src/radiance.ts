import * as T from 'three';
import { LightProbeGenerator } from 'three/addons/lights/LightProbeGenerator.js';

// Capture the lit world at the central clearing once per visit to a new realm.
// Store just nine irradiance coefficients per color. No per-frame GI pass.
export function radiance(renderer:T.WebGLRenderer,scene:T.Scene){
  const light=new T.LightProbe();
  const cache=new Map<number,T.SphericalHarmonics3>();
  const pending=new Set<number>();
  const blank=new T.SphericalHarmonics3();
  scene.add(light);
  return function illuminate(zone:number,quality:boolean,water:T.IUniform<boolean>){
    const baked=cache.get(zone);
    light.intensity=quality?.213:0;
    light.sh.copy(baked??blank);
    if(quality&&!baked&&!pending.has(zone)){
      pending.add(zone);
      const target=new T.WebGLCubeRenderTarget(24);
      const camera=new T.CubeCamera(.25,135,target);
      camera.position.set(0,3.54,4.92);
      // Avoid nested reflection passes and reuse the shadow map from the main view.
      const mirrors=water.value;
      water.value=false;
      try{
        camera.update(renderer,scene);
      }finally{
        water.value=mirrors;
      }
      LightProbeGenerator.fromCubeRenderTarget(renderer,target)
        .then(probe=>cache.set(zone,probe.sh))
        .catch(error=>console.warn('Using sky illumination only',error))
        .finally(()=>target.dispose());
    }
    return quality&&baked ? .265:0;
  };
}
