import T = require('tenra');
import graph = require('tenra/graph');
const input:T.GraphData={nodeCount:2,edges:new Uint32Array([0,1])};
const csr:Uint32Array=graph.adjacency(2,new Uint32Array([0,1]));
new T.Tenra('#root',input).destroy();
