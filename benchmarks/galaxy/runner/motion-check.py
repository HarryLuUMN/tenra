from pathlib import Path
p=Path('../Starweave-Gallery.html')
Path('/tmp/swbench/QA.html').write_text(p.read_text().replace('window.camera=(...v)', 'window.testXY=xy;window.testEdges=layoutEdges;window.testMove=move;window.camera=(...v)').replace('</script></html>',Path('motion-check.js').read_text()+'</script></html>'))
