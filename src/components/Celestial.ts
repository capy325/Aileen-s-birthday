import * as THREE from 'three'
import { live } from '../sky'

/**
 * The celestial layer: a deep volume of stars, drifting motes of light and the odd
 * shooting star. All movement happens in the vertex shader, so thousands of points
 * cost the CPU almost nothing.
 */
const vertex = /* glsl */ `
  attribute float aSize; attribute float aSeed; attribute vec3 aTint;
  uniform float uTime, uTravel, uRise, uPixel, uOpacity, uTouch, uAspect, uMote;
  uniform vec2 uPointer;
  varying float vAlpha; varying vec3 vTint;
  void main() {
    vec3 p = position;
    // scrolling flies gently forward through the stars; motes float upwards
    p.z = mod(p.z + uTravel * (1.0 - uMote) + 40.0, 40.0) - 40.0;
    p.y = mod(p.y + (uRise + uTime * 0.12 * (0.4 + aSeed)) * uMote + 14.0, 28.0) - 14.0;
    p.x += sin(uTime * 0.25 + aSeed * 40.0) * 0.5 * uMote;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    // the pointer (or a finger) parts the lights and makes them glow
    vec2 ndc = gl_Position.xy / gl_Position.w;
    vec2 away = (ndc - uPointer) * vec2(uAspect, 1.0);
    float near = smoothstep(0.34, 0.0, length(away)) * uTouch;
    gl_Position.xy += normalize(away + 0.0001) * vec2(1.0 / uAspect, 1.0) * near * 0.055 * gl_Position.w;
    float twinkle = 0.65 + 0.35 * sin(uTime * (0.5 + aSeed * 1.6) + aSeed * 90.0);
    float depth = smoothstep(-40.0, -26.0, p.z) * smoothstep(0.0, -5.0, p.z);
    vAlpha = uOpacity * twinkle * depth * (1.0 + near);
    vTint = aTint;
    gl_PointSize = aSize * uPixel * (1.0 + near * 0.9) * (18.0 / -mv.z);
  }
`
const fragment = /* glsl */ `
  varying float vAlpha; varying vec3 vTint;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float a = (smoothstep(0.32, 0.0, d) + pow(max(1.0 - d, 0.0), 3.0) * 0.45) * vAlpha;
    if (a < 0.004) discard;
    gl_FragColor = vec4(vTint, a);
  }
`

export function createCelestial(host: HTMLElement, still: boolean) {
  const small = window.innerWidth < 700
  let renderer: THREE.WebGLRenderer
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false })
  } catch {
    return () => {} // no WebGL: the CSS sky still carries the story
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2))
  host.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 60)

  const uniforms = {
    uTime: { value: 0 }, uTravel: { value: 0 }, uRise: { value: 0 }, uPixel: { value: 1 },
    uTouch: { value: 0 }, uAspect: { value: 1 }, uPointer: { value: new THREE.Vector2(9, 9) },
  }

  const field = (count: number, mote: number, size: [number, number], palette: string[]) => {
    const pos = new Float32Array(count * 3), tint = new Float32Array(count * 3)
    const sizes = new Float32Array(count), seeds = new Float32Array(count)
    const colors = palette.map((c) => new THREE.Color(c))
    for (let i = 0; i < count; i++) {
      pos.set([(Math.random() - 0.5) * 64, (Math.random() - 0.5) * 28, -Math.random() * 40], i * 3)
      const c = colors[Math.floor(Math.random() ** 2 * colors.length)]
      tint.set([c.r, c.g, c.b], i * 3)
      sizes[i] = size[0] + Math.random() ** 3 * size[1]
      seeds[i] = Math.random()
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    geo.setAttribute('aTint', new THREE.BufferAttribute(tint, 3))
    geo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1))
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1))
    const mat = new THREE.ShaderMaterial({
      vertexShader: vertex, fragmentShader: fragment, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { ...uniforms, uOpacity: { value: 0 }, uMote: { value: mote } },
    })
    const points = new THREE.Points(geo, mat)
    points.frustumCulled = false
    scene.add(points)
    return { geo, mat }
  }

  const stars = field(small ? 1100 : 2600, 0, [2.2, 7], ['#fff8f0', '#dcd3ff', '#f1d9a9', '#f3c9d5'])
  const motes = field(small ? 90 : 190, 1, [6, 17], ['#f1d9a9', '#ffe7bd', '#f3c9d5'])

  // one shooting star, reused
  const trail = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(2.6, 1.1, 0)])
  trail.setAttribute('color', new THREE.BufferAttribute(new Float32Array([1, 0.97, 0.9, 0, 0, 0]), 3))
  const meteorMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, opacity: 0 })
  const meteor = new THREE.Line(trail, meteorMat)
  scene.add(meteor)
  let meteorStart = 5

  const pointer = new THREE.Vector2(9, 9)
  let touch = 0, finale = 0, raf = 0, last = performance.now()

  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight
    renderer.setSize(w, h, false)
    camera.aspect = uniforms.uAspect.value = w / h
    camera.updateProjectionMatrix()
    uniforms.uPixel.value = renderer.getPixelRatio()
  }
  const move = (e: PointerEvent) => {
    pointer.set((e.clientX / host.clientWidth) * 2 - 1, 1 - (e.clientY / host.clientHeight) * 2)
    touch = 1
  }
  const leave = (e: PointerEvent) => { if (e.pointerType !== 'mouse') touch = 0 }

  const frame = (now: number) => {
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    if (!still) uniforms.uTime.value += dt
    finale += (live.finale - finale) * 0.02
    uniforms.uTravel.value = still ? 0 : window.scrollY * 0.0022 + uniforms.uTime.value * (0.05 + finale * 0.9)
    uniforms.uRise.value = still ? 0 : uniforms.uRise.value + dt * finale * 0.9
    uniforms.uPointer.value.lerp(pointer, 0.08)
    uniforms.uTouch.value += ((still ? 0 : touch) - uniforms.uTouch.value) * 0.06
    stars.mat.uniforms.uOpacity.value = live.stars
    motes.mat.uniforms.uOpacity.value = live.motes * 0.85
    if (!still && touch) {
      camera.position.x += (pointer.x * 0.5 - camera.position.x) * 0.03
      camera.position.y += (pointer.y * 0.3 - camera.position.y) * 0.03
    }
    const age = uniforms.uTime.value - meteorStart
    if (age > 1.4) {
      meteorStart = uniforms.uTime.value + 4 + Math.random() * 7 - finale * 3
    }
    meteorMat.opacity = age > 0 && age < 1.4 && live.stars > 0.6 ? Math.sin((age / 1.4) * Math.PI) * 0.8 : 0
    if (age > 0 && age < 1.4) meteor.position.set(6 - age * 9 - (meteorStart % 5), 7 - age * 3.6, -14)
    renderer.render(scene, camera)
    raf = requestAnimationFrame(frame)
  }

  const visibility = () => {
    cancelAnimationFrame(raf)
    if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame) }
  }

  resize()
  visibility()
  window.addEventListener('resize', resize)
  window.addEventListener('pointermove', move, { passive: true })
  window.addEventListener('pointerdown', move, { passive: true })
  window.addEventListener('pointerup', leave, { passive: true })
  window.addEventListener('pointercancel', leave, { passive: true })
  document.addEventListener('visibilitychange', visibility)

  return () => {
    cancelAnimationFrame(raf)
    window.removeEventListener('resize', resize)
    window.removeEventListener('pointermove', move)
    window.removeEventListener('pointerdown', move)
    window.removeEventListener('pointerup', leave)
    window.removeEventListener('pointercancel', leave)
    document.removeEventListener('visibilitychange', visibility)
    for (const f of [stars, motes]) { f.geo.dispose(); f.mat.dispose() }
    trail.dispose(); meteorMat.dispose()
    renderer.dispose()
    renderer.domElement.remove()
  }
}
