import * as T from 'three';
import { explorerColors, type Save } from '../data';
import { makeLotje } from './lotje.js';
import { animal } from './animal.js';
import { human } from './human.js';
import { release } from './sculpt.js';

type Avatar = Save['avatar'];

export function appearance(v: Avatar) {
  const colors = explorerColors(v.gender);
  return {
    skin: [v.gender ? '#ea9964' : '#ffb986', '#d28c65', '#935643'][v.face],
    glow: [v.gender ? '#ffbf83' : '#ffdbb0', '#f7be8e', '#c78666'][v.face],
    cut: v.hair,
    hair: colors.hairColor[v.hairColor],
    top: colors.coat[v.coat],
    trim: colors.pants[v.pants]
  };
}

// The stage origin is the ground between the feet. Navigation owns its world
// position and yaw. All gait, gesture and face animation stays inside the rig.
type Pose = (time:number, phase:number, stride:number, greeting:number) => void;

function rig(root:T.Group, pose:Pose, scale:number, cycle:number) {
  root.scale.setScalar(scale);
  let time=0, phase=0, stride=0, greeting=0, frozen=false;
  pose(0,0,0,0);
  return {
    root,
    update(dt:number, motion:boolean, walking:boolean, greet:boolean) {
      if (!motion) {
        if (!frozen) pose(0,0,0,0);
        stride=greeting=0;
        frozen=true;
        return;
      }
      frozen=false;
      time+=dt;
      stride=T.MathUtils.damp(stride, walking ? 1 : 0, 10, dt);
      greeting=T.MathUtils.damp(greeting, greet ? 1 : 0, 6, dt);
      phase=(phase+dt*stride/cycle)%1;
      pose(time,phase,stride,greeting);
    },
    dispose() {
      root.removeFromParent();
      release(root);
    }
  };
}

export type Character = ReturnType<typeof rig>;

export function explorer(v:Avatar) {
  const root=new T.Group();
  root.name=v.gender ? 'ExplorerOveralls' : 'ExplorerCardigan';
  return rig(root,human(root,v.gender ? 3 : 1,appearance(v)),.80,v.gender ? 1.06 : 1.125);
}

export function guideFor(zone:number) {
  const root=new T.Group();
  root.name=['Lotje','Foxy','Walter','Pippa','Merlin'][zone];
  switch(zone) {
    case 0: return rig(root,makeLotje(root),.929,1.065);
    case 1: return rig(root,animal(root,4),.875,1.03);
    case 2: return rig(root,animal(root,6),.935,.88);
    case 3: return rig(root,animal(root,5),.895,1.19);
    case 4: return rig(root,human(root,2,undefined),.805,1.241);
    default: throw new Error('Unknown guide zone '+zone);
  }
}
