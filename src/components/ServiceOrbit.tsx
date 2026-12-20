import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

// A glowing terminal with the four services orbiting it. Click a service to stop or start it.
const services = [
  { name: '.NET API', port: ':5083', color: 0x8a70ff, shape: 'oct' },
  { name: 'React', port: ':3000', color: 0x61dafb, shape: 'ico' },
  { name: 'Angular', port: ':4200', color: 0xff5d7a, shape: 'tet' },
  { name: 'Expo', port: ':8081', color: 0xdfe3ff, shape: 'dod' },
] as const

const hex = (c: number) => '#' + c.toString(16).padStart(6, '0')
const shapeOf = (k: string) =>
  k === 'oct' ? new THREE.OctahedronGeometry(.8) : k === 'ico' ? new THREE.IcosahedronGeometry(.8)
  : k === 'tet' ? new THREE.TetrahedronGeometry(.95) : new THREE.DodecahedronGeometry(.8)

function label(name: string, port: string, mono: string) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 96
  const x = c.getContext('2d')!
  x.textAlign = 'center'
  x.fillStyle = '#fff'; x.font = 'bold 38px sans-serif'; x.fillText(name, 128, 44)
  x.fillStyle = '#a9aed0'; x.font = `26px ${mono}`; x.fillText(port, 128, 80)
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }))
  s.scale.set(2.4, .9, 1)
  return s
}

export default function ServiceOrbit() {
  const host = useRef<HTMLDivElement>(null)
  const [running, setRunning] = useState([true, true, true, true])
  const toggleRef = useRef<(i: number) => void>(() => {})
  const stateRef = useRef(running)
  stateRef.current = running

  useEffect(() => {
    const el = host.current!
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const mono = getComputedStyle(document.documentElement).getPropertyValue('--mono').trim() || 'monospace'
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    el.appendChild(renderer.domElement)
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(50, 1, .1, 100)
    scene.add(new THREE.AmbientLight(0x9aa0ff, .6))
    const key = new THREE.PointLight(0xffffff, 1.2, 40); key.position.set(5, 6, 8); scene.add(key)

    // Terminal core
    const core = new THREE.Group(); scene.add(core)
    const box = new THREE.BoxGeometry(3.2, 2.1, .4)
    core.add(new THREE.Mesh(box, new THREE.MeshStandardMaterial({ color: 0x10121f, metalness: .6, roughness: .35 })))
    core.add(new THREE.LineSegments(new THREE.EdgesGeometry(box), new THREE.LineBasicMaterial({ color: 0xae9aff })))
    const tc = document.createElement('canvas'); tc.width = 512; tc.height = 336
    const tx = tc.getContext('2d')!
    const tex = new THREE.CanvasTexture(tc)
    const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 1.9), new THREE.MeshBasicMaterial({ map: tex }))
    screen.position.z = .21; core.add(screen)
    const glow = new THREE.PointLight(0x7c5cff, 1.5, 12); core.add(glow)
    let lastKey = ''
    function drawTerm(st: boolean[], blink: boolean) {
      const k = st.join() + blink
      if (k === lastKey) return
      lastKey = k
      tx.fillStyle = '#070816'; tx.fillRect(0, 0, 512, 336)
      tx.font = `22px ${mono}`
      const rows = ['$ netreact start', '', ...services.map((s, i) => (st[i] ? '✓ ' : '✗ ') + s.name.padEnd(9, ' ') + s.port)]
      rows.forEach((r, i) => { tx.fillStyle = i === 0 ? '#75caff' : r[0] === '✗' ? '#ff6b7a' : '#9dffb5'; tx.fillText(r, 24, 48 + i * 40) })
      if (blink) { tx.fillStyle = '#75caff'; tx.fillRect(24 + 17 * 13.2, 30, 12, 24) }
      tex.needsUpdate = true
    }

    // Services, links and pulses
    const nodes = services.map((s, i) => {
      const g = new THREE.Group()
      const mat = new THREE.MeshStandardMaterial({ color: s.color, emissive: s.color, emissiveIntensity: .5, metalness: .3, roughness: .35, flatShading: true })
      const mesh = new THREE.Mesh(shapeOf(s.shape), mat); mesh.userData.i = i; g.add(mesh)
      const wire = new THREE.LineSegments(new THREE.WireframeGeometry(shapeOf(s.shape)), new THREE.LineBasicMaterial({ color: s.color, transparent: true, opacity: .35 }))
      wire.scale.setScalar(1.35); g.add(wire)
      const lb = label(s.name, s.port, mono); lb.position.y = -1.6; g.add(lb)
      scene.add(g)
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]),
        new THREE.LineBasicMaterial({ color: s.color, transparent: true, opacity: .4 }))
      scene.add(line)
      const pulses = Array.from({ length: 5 }, (_, k) => {
        const m = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 8), new THREE.MeshBasicMaterial({ color: s.color }))
        scene.add(m); return { m, t: k / 5 }
      })
      return { g, mesh, wire, mat, line, pulses, angle: i * Math.PI / 2, tilt: (i % 2 ? 1 : -1) * .35, speed: .25 + i * .04, scale: 1 }
    })

    // Interaction
    const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(9, 9)
    let yaw = 0, targetYaw = 0
    const pickables = nodes.map(n => n.mesh)
    const ndc = (e: PointerEvent) => {
      const r = renderer.domElement.getBoundingClientRect()
      mouse.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
    }
    const onMove = (e: PointerEvent) => {
      ndc(e); targetYaw = mouse.x * .5
      ray.setFromCamera(mouse, camera)
      renderer.domElement.style.cursor = ray.intersectObjects(pickables).length ? 'pointer' : 'default'
    }
    const onClick = (e: PointerEvent) => {
      ndc(e); ray.setFromCamera(mouse, camera)
      const hit = ray.intersectObjects(pickables)[0]
      if (hit) toggleRef.current(hit.object.userData.i)
    }
    renderer.domElement.addEventListener('pointermove', onMove)
    renderer.domElement.addEventListener('click', onClick as EventListener)

    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight
      renderer.setSize(w, h); camera.aspect = w / h
      camera.position.set(0, 2.6, w / h < .8 ? 17 : 11.5); camera.updateProjectionMatrix()
    }
    const ro = new ResizeObserver(resize); ro.observe(el); resize()

    // Only render while visible
    let visible = true, raf = 0
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }, { threshold: 0 }); io.observe(el)
    const clock = new THREE.Clock(), v = new THREE.Vector3()
    const frame = () => {
      raf = requestAnimationFrame(frame)
      const dt = clock.getDelta(), t = clock.elapsedTime
      if (!visible) return
      const st = stateRef.current
      yaw += (targetYaw - yaw) * .05
      camera.position.x = Math.sin(yaw) * 11.5; camera.position.z = Math.cos(yaw) * (camera.position.z > 12 ? 17 : 11.5)
      camera.lookAt(0, 0, 0)
      core.rotation.y = Math.sin(t * .4) * .25; core.position.y = Math.sin(t * .8) * .12
      glow.intensity = .4 + st.filter(Boolean).length * .4
      drawTerm(st, Math.floor(t * 2) % 2 === 0)
      nodes.forEach((n, i) => {
        const on = st[i]
        if (on && !reduced) n.angle += dt * n.speed
        n.g.position.set(Math.cos(n.angle) * 5.2, Math.sin(n.angle * 1.3) * 1.2 + n.tilt, Math.sin(n.angle) * 5.2)
        if (!reduced) { n.mesh.rotation.x += dt * (on ? .6 : .05); n.mesh.rotation.y += dt * (on ? .8 : .05) }
        n.scale += ((on ? 1 : .7) - n.scale) * .1; n.g.scale.setScalar(n.scale)
        n.mat.emissiveIntensity += ((on ? .5 + Math.sin(t * 3 + i) * .15 : .02) - n.mat.emissiveIntensity) * .15
        const p = n.line.geometry.attributes.position as THREE.BufferAttribute
        p.setXYZ(0, 0, core.position.y, 0); p.setXYZ(1, n.g.position.x, n.g.position.y, n.g.position.z); p.needsUpdate = true
        ;(n.line.material as THREE.LineBasicMaterial).opacity = on ? .4 : .08
        n.pulses.forEach(pl => {
          pl.m.visible = on
          if (on) { pl.t = (pl.t + dt * .35) % 1; v.set(0, core.position.y, 0).lerp(n.g.position, pl.t); pl.m.position.copy(v) }
        })
      })
      renderer.render(scene, camera)
    }
    frame()

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect()
      renderer.domElement.removeEventListener('pointermove', onMove)
      renderer.domElement.removeEventListener('click', onClick as EventListener)
      scene.traverse(o => {
        const m = o as THREE.Mesh
        m.geometry?.dispose()
        const mat = m.material as THREE.Material | THREE.Material[] | undefined
        ;[mat].flat().forEach(x => { if (x) { (x as THREE.SpriteMaterial).map?.dispose(); x.dispose() } })
      })
      tex.dispose(); renderer.dispose(); renderer.domElement.remove()
    }
  }, [])

  toggleRef.current = (i: number) => setRunning(r => r.map((x, k) => (k === i ? !x : x)))

  return <div className="orbit">
    <div ref={host} className="orbit-canvas" role="img"
      aria-label="3D scene: a terminal at the centre with the .NET API, React, Angular and Expo services orbiting it" />
    <div className="orbit-chips" role="group" aria-label="Services">
      {services.map((s, i) => <button key={s.name} type="button" aria-pressed={running[i]}
        className={'orbit-chip' + (running[i] ? '' : ' off')} onClick={() => toggleRef.current(i)}>
        <i style={{ background: hex(s.color), boxShadow: `0 0 8px ${hex(s.color)}` }} />{s.name} <span>{s.port}</span>
      </button>)}
    </div>
  </div>
}
