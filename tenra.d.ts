/** Tenra · typed-array graph visualization. Coordinates and endpoints are interleaved. */
export type NodeId = string | number
export interface GraphNode { id?: NodeId; label?: string; x?: number; y?: number }
export interface GraphEdge { source: NodeId; target: NodeId }
export interface GraphData {
  nodes?: readonly GraphNode[]
  nodeCount?: number
  positions?: Float32Array
  edges?: Uint32Array | readonly GraphEdge[]
}
export type Backend = 'canvas' | 'webgl2' | 'software' | 'webgpu'
export interface GraphSettings {
  renderer?: 'auto' | Backend
  layout?: {
    type?: 'static' | 'force'
    engine?: 'auto' | 'wasm' | 'webgpu'
    continuous?: boolean
    strength?: number
    distance?: number
  }
  style?: {
    background?: string
    nodeColor?: string
    edgeColor?: string
    nodeSize?: number
    edgeWidth?: number
    labels?: boolean
    arrows?: boolean
  }
  interaction?: { zoom?: boolean; pan?: boolean; drag?: boolean; select?: boolean }
  network?: Omit<NetworkOptions, 'consume' | 'positions'>
}
export interface GraphOptions extends GraphSettings, GraphData {}
export type GraphEventType = 'ready' | 'tick' | 'destroy' | 'zoom' | 'error' | 'nodeClick' | 'nodeHover' | 'nodeDrag' | 'edgeClick'
export type GraphEvent<K extends GraphEventType = GraphEventType> = K extends GraphEventType ?
  { type: K; graph: Tenra } & (
    K extends 'zoom' ? {scale: number} :
    K extends 'error' ? {error: unknown} :
    K extends 'edgeClick' ? {index:number; x:number; y:number} :
    K extends 'nodeClick' | 'nodeHover' | 'nodeDrag' ?
      {id: K extends 'nodeHover' ? NodeId | null : NodeId; index:number; x?:number; y?:number} : {}
  ) : never
export type GraphListener<K extends GraphEventType> = (event: GraphEvent<K>) => void
export type Plugin = (graph: Tenra) => void | (() => void)
export class Tenra {
  constructor(target: string | HTMLElement, options: GraphOptions)
  readonly ready: Promise<this>
  readonly backend: Backend | undefined
  readonly running: boolean
  setData(data: GraphData): Promise<this>
  setOptions(options: GraphSettings): Promise<this>
  resize(): Promise<this>
  step(count?: number): Promise<this>
  getPositions(count?: number): Promise<Float32Array>
  exportPNG(): Promise<Blob>
  start(): this
  stop(): this
  restart(): this
  zoom(factor: number): this
  pan(dx: number, dy: number): this
  fit(): this
  reset(): this
  selectNode(id: NodeId | null): this
  focusNode(id: NodeId): this
  on<K extends GraphEventType>(type: K, listener: GraphListener<K>): this
  off<K extends GraphEventType>(type: K, listener: GraphListener<K>): this
  use(plugin: Plugin): this
  destroy(): void
}
export function createGraph(target: string | HTMLElement, options: GraphOptions): Tenra
export function capabilities(): {wasm:boolean; webgl2:boolean; canvas:boolean; webgpu:boolean; worker:boolean}
export const version: string

export interface ForceOptions { strength?:number; distance?:number; centerX?:number; centerY?:number }
export interface PinControls {
  readonly positions: Float32Array
  readonly alpha: number
  pin(index:number, x:number, y:number):void
  release():void
  reheat():void
}
export interface Simulation extends PinControls {step(count?:number):Float32Array}
export function force(xy:Float32Array, edges:Uint32Array, settings?:ForceOptions):Simulation
export interface Motion extends PinControls {
  start():void
  restart():void
  stop():void
  tick(count?:number):void
  grab(event:PointerEvent):boolean
  move(event:PointerEvent):boolean
}
export interface RenderOptions {
  renderer?: Exclude<Backend,'webgpu'> | 'auto'
  interactive?:boolean
  hideEdges?:boolean
  colors?:Uint32Array
  size?:number
  background?:string
  nodeColor?:string
  edgeColor?:string
  software?:boolean
  simulation?:boolean | {strength?:number; distance?:number; autostart?:boolean; screenCoordinates?:boolean}
}
export interface View {
  readonly canvas: HTMLCanvasElement
  readonly backend: Exclude<Backend,'webgpu'>
  readonly projection: {cx:number;cy:number;fit:number}
  readonly motion?:Motion
  redraw():void
  setCamera(scale:number,x:number,y:number):void
  destroy():void
}
export function render(containerId:string|HTMLElement, xy:Float32Array, edges:Uint32Array, options?:RenderOptions):View
export function adjacency(n:number, edges:Uint32Array):Uint32Array
export interface GraphStats {
  n:number; m:number; heavy:number; isolates:number; maxDegree:number; displayEdges:number; reorder:boolean
}
export interface GraphIndex {
  offsets:Uint32Array; ids:Uint32Array; hubs:Uint32Array; lines:Uint32Array
  order:Uint32Array|null
  samples: Array<{root:number;nodes:number[];links:number[]}>
  stats:GraphStats
}
export function indexGraph(n:number, edges:Uint32Array, budget?:number, reorder?:boolean, neighborhoods?:number):GraphIndex

export interface LayoutOptions {steps?:number;cutoff?:32|256;seed?:number}
export function layoutGPU(n:number, edges:Uint32Array, options?:LayoutOptions):Promise<Float32Array>
export interface SessionOptions extends Omit<LayoutOptions,'steps'> {
  coolingSteps?:number
  positions?:Float32Array
  signal?:AbortSignal
}
export interface LayoutSession extends Omit<PinControls,'alpha'> {
  readonly iteration:number
  readonly temperature:number
  step(count?:number):Promise<Float32Array>
  read():Promise<Float32Array>
  destroy():void
}
export function createLayoutGPU(n:number, edges:Uint32Array, options?:SessionOptions):Promise<LayoutSession>
export interface NetworkOptions {
  positions?:Float32Array; monochrome?:boolean; edgeBudget?:number; neighborhoods?:number
  rest?:number; rate?:number; damping?:number; opacity?:number; charge?:number; seedBlock?:number
  reorder?:boolean; consume?:boolean
}
export interface GPUInfo {vendor:string; arch:string; n:number; w:number; h:number}
export interface GPUView {
  readonly camera:Float32Array
  frame(onComplete?:()=>void):Promise<void>
  done():Promise<void>
  destroy():void
}
export interface NetworkView extends GPUView {
  readonly info:GraphStats & GPUInfo & Required<Pick<NetworkOptions,'monochrome'|'rest'|'rate'|'damping'|'opacity'|'charge'|'seedBlock'>> & {indexMs:number;queueDepth:number}
  readonly neighborhoods: Array<{root:number;nodes:number;edges:number}>
  tick(audit?:boolean,advance?:boolean,paintFrame?:boolean):void
  frame(onComplete?:()=>void,paintFrame?:boolean):Promise<void>
  redrawFrame(onComplete?:()=>void):Promise<void>
  step():Promise<void>
  positionsAt(count:number):Promise<Float32Array>
  select(index:number|null):void
  fit():Promise<void>
  redraw():void
  audit():Promise<{frame:number;mass:number;incidences:number;occupied:number;peak:number;moved:number;border:number}>
}
export function networkGPU(canvas:HTMLCanvasElement, n:number, edges:Uint32Array, options?:NetworkOptions):Promise<NetworkView>
export interface TreeView extends GPUView {
  readonly info:GPUInfo & {fullEdges:boolean}
  tick():void
  audit():Promise<{frame:number;displayedStep:number;mass:number;occupied:number;peak:number;edges:number;interior:number;
    samples:Array<{start:number;count:number;changed:number;finite:boolean;xy:number[]}>}>
  verify():Promise<{valid:number;moved:number}>
}
export function treeGPU(canvas:HTMLCanvasElement,n:number,options?:{fullEdges?:boolean}):Promise<TreeView>
export function mountTree(root:HTMLElement,n:number,options?:{fullEdges?:boolean}):Promise<{close():void;camera:Float32Array}>
export interface Atlas {
  load(count:number,base:Float32Array,targets:Uint32Array,starts:number[]):void
  setPositions(xy:Float32Array,base:Float32Array):void
  frame(cam:ArrayLike<number>,clock:ArrayLike<number>,pointer:ArrayLike<number>,wave:ArrayLike<number>,showEdges:boolean,scale:number):void
  pick(x:number,y:number,radius:number):number
  positions():Float32Array
  check():boolean
}
export function atlas(canvas:HTMLCanvasElement,palette:number[][]):Atlas
