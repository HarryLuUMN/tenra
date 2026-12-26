using Graphs,GraphMakie
mode=length(ARGS)>1 ? ARGS[2] : "GraphMakie"
if mode=="GLMakie"
    using GLMakie
    GLMakie.activate!(visible=false,px_per_unit=1)
elseif mode=="WGLMakie"
    using WGLMakie
    import Bonito
    WGLMakie.activate!()
else
    using CairoMakie
end
n=parse(Int,ARGS[1]);p="/tmp/swbench/public/inputs/$n"
xy=reinterpret(Point2f,read(p*".xy"))
ij=reinterpret(UInt32,read(p*".ij"))
g=SimpleDiGraph(n)
for k=1:2:length(ij)
 add_edge!(g,ij[k]+1,ij[k+1]+1)
end
@assert ne(g)==2*n
cs=["#72b9ff","#ff9471","#48ebde","#ba89ff","#ffcc70","#8696ff","#ff81bc"]
f=Figure(size=(1200,800),figure_padding=0,backgroundcolor="#030610")
a=Axis(f[1,1];aspect=DataAspect(),backgroundcolor="#030610")
hidedecorations!(a);hidespines!(a);limits!(a,-1.69,1.69,-1.12667,1.12667)
graphplot!(a,g;layout=collect(xy),edge_plottype=:linesegments,arrow_show=false,node_size=1.1,node_color=cs[Int.(read(p*".colors")).+1],edge_color=("#94a3b8",.045),edge_width=.45)
if mode=="WGLMakie"
    app=Bonito.App() do
        f
    end
    Bonito.export_static("/tmp/swbench/public/WGLMakie-$n.html",app)
else
    save("../shots/$mode-$n.png",f;px_per_unit=1)
end
