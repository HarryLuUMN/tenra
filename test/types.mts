import {Tenra,createGraph,render,capabilities,atlas,type GraphOptions} from 'tenra';
import {force} from 'tenra/force';
import {layoutGPU,createLayoutGPU} from 'tenra/layout';
import {adjacency,indexGraph} from 'tenra/graph';
import {networkGPU} from 'tenra/webgpu';
import {treeGPU} from 'tenra/tree';
const edges = new Uint32Array([0,1]);
const xy = new Float32Array([0,0,1,1]);
const options:GraphOptions = {positions:xy,edges,layout:{type:'force'}};
const v:Tenra=createGraph('#root',options);
v.on('nodeClick',e=>v.selectNode(e.id)).on('edgeClick',e=>console.log(e.index)).on('error',e=>console.log(e.error));
const x:Float32Array=force(xy,edges).step(2);
const canvas=document.createElement('canvas');
const state=await networkGPU(canvas,2,edges);
await state.step();
state.destroy();
await createLayoutGPU(2,edges);
await layoutGPU(2,edges,{cutoff:256});
await treeGPU(canvas,2);
render('id',x,edges);
indexGraph(2,edges);
adjacency(2,edges);
capabilities();
atlas(canvas,[[0,1,0]]);
// @ts-expect-error Unknown rendering backend.
new Tenra('#root',{renderer:'svg'});
// @ts-expect-error Packed endpoints are unsigned 32 bit.
force(xy,new Float32Array(2));
