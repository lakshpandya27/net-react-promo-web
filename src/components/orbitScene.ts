import * as THREE from 'three'
import { services } from './orbitSession'

// A tinted glass shell with two softbox reflections and a bright grazing edge.
// Keeping the logo in the DOM makes its edges crisp at any pixel density.
const vertexShader = `
  varying vec3 n;
  void main() {
    n = normalMatrix * normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`
const fragmentShader = `
  varying vec3 n;
  uniform vec3 tint;
  uniform vec2 tilt;
  uniform float intensity;
  void main() {
    vec3 N = normalize(n);
    vec3 R = reflect(vec3(0.,0.,-1.),N);
    float edge = pow(1. - N.z, 1.5);
    float rim = smoothstep(.86,1.,length(N.xy));
    float top = smoothstep(.35,.96,N.y);
    float spot = pow(max(dot(R,normalize(vec3(-.62 + tilt.x,.75 + tilt.y,-.24))),0.),22.);
    float shine = pow(max(dot(R,normalize(vec3(.33,-.84,-.42))),0.),10.);
    float stripe = (1. - smoothstep(0.,.04,abs(N.y - .78 + N.x * .22 - tilt.y))) * top;
    vec3 base = vec3(.006,.009,.028) + tint*(.048 + top * .34 + edge * .68 + rim * .32);
    base += mix(tint,vec3(1.),.6) * (spot * .78 + .2 * stripe + .3 * shine);
    base += vec3(.68,.78,1.) * pow(edge,3.);
    gl_FragColor = vec4(mix(vec3(.032,.035,.06),base,intensity),1.);
    #include <colorspace_fragment>
  }
`

export function createOrbit(root: HTMLDivElement) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
  if (!context) throw new Error('WebGL 2 unavailable')
  const renderer = new THREE.WebGLRenderer({canvas,context,alpha:true,antialias:true})
  canvas.setAttribute('aria-hidden','true')
  const scene = new THREE.Scene()
  const camera = new THREE.OrthographicCamera(-1,1,1,-1,1,2000)
  camera.position.z = 1000
  const geometry = new THREE.SphereGeometry(1,56,36)
  const pointer = new THREE.Vector2()
  const tilt = new THREE.Vector2()
  const terminal = root.querySelector<HTMLElement>('.orbit-terminal')!
  const nodes = services.map(({mark,color})=>{
    const button = root.querySelector<HTMLButtonElement>('[data-mark="'+mark+'"]')!
    const material = new THREE.ShaderMaterial({
      vertexShader, fragmentShader,
      uniforms:{tint:{value:new THREE.Color(color)},tilt:{value:tilt},intensity:{value:1}},
    })
    const mesh = new THREE.Mesh(geometry,material)
    scene.add(mesh)
    return {mesh,button,x:0,y:0,radius:0}
  })
  root.insertBefore(canvas,nodes[0].button)
  let active=false, lost=false, frame=0, previous=0, time=0
  function resize(){
    const w=root.clientWidth,h=root.clientHeight
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,1.5))
    renderer.setSize(w,h,false)
    camera.left=-w/2
    camera.right=w/2
    camera.top=h/2
    camera.bottom=-h/2
    camera.updateProjectionMatrix()
    for (const node of nodes) {
      node.x=node.button.offsetLeft-w/2
      node.y=h/2-node.button.offsetTop
      node.radius=node.button.offsetWidth/2
    }
  }
  function move(event:PointerEvent){
    if(event.pointerType!=='mouse') return
    const rect=root.getBoundingClientRect()
    pointer.set((event.clientX-rect.left)/rect.width-.5,(event.clientY-rect.top)/rect.height-.5)
  }
  function reset(){pointer.set(0,0)}
  function animate(now:number){
    if(!active) return
    const dt=Math.min(.05,(now-previous)/1000)
    previous=now
    time+=dt
    tilt.lerp(pointer,1-Math.exp(-dt*6))
    camera.position.x=tilt.x*22
    camera.position.y=-tilt.y*14
    terminal.style.setProperty('--rx',(-tilt.y*5)+'deg')
    terminal.style.setProperty('--ry',(tilt.x*6)+'deg')
    nodes.forEach(({mesh,button,x,y,radius},i)=>{
      const level=mesh.material.uniforms.intensity
      const on=button.dataset.phase!=='Stopped'
      level.value=THREE.MathUtils.damp(level.value,on?1:.08,6,dt)
      // Bounded ellipses keep hit targets in separate quadrants at every width.
      const angle=time*.52+i*Math.PI/2
      const dx=Math.cos(angle)*radius*.44*level.value
      const dy=Math.sin(angle)*radius*.24*level.value
      const scale=.85+level.value*(.15+.045*Math.sin(angle))
      mesh.position.set(x+dx,y+dy,0)
      mesh.scale.setScalar(radius*scale)
      button.style.transform=`translate(-50%,-50%) translate(${dx-camera.position.x}px,${-dy+camera.position.y}px)`
      button.style.setProperty('--scale',String(scale))
    })
    renderer.render(scene,camera)
    frame=requestAnimationFrame(animate)
  }

  function setActive(next:boolean){
    if(lost || active===next) return
    active=next
    root.classList.toggle('orbit-3d',active)
    canvas.hidden=!active
    if(active){
      resize()
      previous=performance.now()
      animate(previous)
    }else{
      cancelAnimationFrame(frame)
      reset()
      terminal.style.removeProperty('--rx')
      terminal.style.removeProperty('--ry')
      nodes.forEach(({button})=>{
        button.style.removeProperty('transform')
        button.style.removeProperty('--scale')
      })
    }
  }
  function onLoss(){setActive(false);lost=true}
  function onRestore(){lost=false;setActive(root.classList.contains('orbit-active') && window.innerWidth>=821)}
  const observer=new ResizeObserver(()=>{if(active)resize()})
  observer.observe(root)
  root.addEventListener('pointermove',move)
  root.addEventListener('pointerleave',reset)
  canvas.addEventListener('webglcontextlost',onLoss)
  canvas.addEventListener('webglcontextrestored',onRestore)
  return {
    setActive,
    dispose(){
      setActive(false)
      observer.disconnect()
      root.removeEventListener('pointermove',move)
      root.removeEventListener('pointerleave',reset)
      canvas.removeEventListener('webglcontextlost',onLoss)
      canvas.removeEventListener('webglcontextrestored',onRestore)
      nodes.forEach(({mesh})=>mesh.material.dispose())
      geometry.dispose()
      renderer.dispose()
      canvas.remove()
    },
  }
}
