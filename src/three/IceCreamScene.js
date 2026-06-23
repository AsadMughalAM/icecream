import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

/* ---------- small math helpers ---------- */
const clamp01 = (v) => Math.min(1, Math.max(0, v))
const smooth01 = (v) => {
  const t = clamp01(v)
  return t * t * (3 - 2 * t)
}
// back-out overshoot for a "plop" when a scoop lands
const backOut = (t, s = 1.7) => {
  const x = clamp01(t) - 1
  return x * x * ((s + 1) * x + s) + 1
}
const lerp = (a, b, t) => a + (b - a) * t

/**
 * A self-contained, procedurally-built ice-cream cone rendered with a soft
 * pastel studio lighting rig. Everything is generated in code (no asset
 * downloads): waffle cone, three squashed scoops, a cherry, and a cloud of
 * instanced sprinkles. Public surface:
 *
 *   scene.setStackTarget(0..1)  // how assembled the cone is (drives stacking)
 *   scene.setScrollProg(0..1)   // whole-page progress -> rotation + camera drift
 *   scene.setPointer(x, y)      // -1..1 normalised pointer for parallax
 *   scene.resize() / scene.dispose()
 */
export class IceCreamScene {
  constructor(canvas, { reducedMotion = false } = {}) {
    this.canvas = canvas
    this.reducedMotion = reducedMotion
    this.stackTarget = 0.22 // hero pose: cone + one full scoop
    this.stackCurrent = reducedMotion ? 1 : 0
    this.scrollProg = 0
    this.baseX = 0 // horizontal offset (cone sits right-of-centre on desktop)
    this.pointer = { x: 0, y: 0 }
    this.pointerSmooth = { x: 0, y: 0 }
    this.scoops = []
    this.disposables = []

    this._initRenderer()
    this._initScene()
    this._initLights()
    this._buildConeGroup()
    this._buildSprinkles()
    this.resize()

    this.clock = new THREE.Clock()
    this._raf = this._tick.bind(this)
    this._frame = requestAnimationFrame(this._raf)
  }

  /* ------------------------------------------------------------------ */
  _initRenderer() {
    const renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true, // let the cream page background show through
      powerPreference: 'high-performance',
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.05
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.renderer = renderer
  }

  _initScene() {
    this.scene = new THREE.Scene()
    this.camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100)
    this.camera.position.set(0, 0.35, 9.2)
    this.camera.lookAt(0, 0.2, 0)

    // PBR studio reflections from a procedural room — gives the cream that
    // soft, edible sheen without loading an HDR file.
    const pmrem = new THREE.PMREMGenerator(this.renderer)
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04)
    this.scene.environment = env.texture
    this.disposables.push(env.texture, pmrem)
    pmrem.dispose()
  }

  _initLights() {
    const hemi = new THREE.HemisphereLight(0xfff4ea, 0xffd9e6, 0.55)
    this.scene.add(hemi)

    const ambient = new THREE.AmbientLight(0xffffff, 0.25)
    this.scene.add(ambient)

    // Warm key light, top-right, casts the soft shadow.
    const key = new THREE.DirectionalLight(0xfff1df, 2.6)
    key.position.set(4.5, 7.5, 5)
    key.castShadow = true
    key.shadow.mapSize.set(1024, 1024)
    key.shadow.radius = 7
    key.shadow.bias = -0.0008
    const s = key.shadow.camera
    s.near = 1
    s.far = 30
    s.left = s.bottom = -8
    s.right = s.top = 8
    this.scene.add(key)
    this.key = key

    // Pastel rim lights: strawberry from the left, pistachio from the right.
    const rimPink = new THREE.PointLight(0xff7e9d, 22, 22, 2)
    rimPink.position.set(-5, 1.5, 2.5)
    this.scene.add(rimPink)

    const rimMint = new THREE.PointLight(0x8fd0a6, 16, 22, 2)
    rimMint.position.set(5, -1, 3)
    this.scene.add(rimMint)

    const fill = new THREE.PointLight(0xb9a8ff, 8, 26, 2)
    fill.position.set(0, -4, 6)
    this.scene.add(fill)
    this.rimPink = rimPink
    this.rimMint = rimMint
  }

  /* ---------- procedural waffle texture for the cone ---------- */
  _waffleTexture() {
    const size = 256
    const c = document.createElement('canvas')
    c.width = c.height = size
    const ctx = c.getContext('2d')
    ctx.fillStyle = '#7a4a32'
    ctx.fillRect(0, 0, size, size)
    // subtle vertical warm gradient
    const g = ctx.createLinearGradient(0, 0, 0, size)
    g.addColorStop(0, 'rgba(255,220,180,0.18)')
    g.addColorStop(1, 'rgba(60,30,15,0.28)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, size, size)
    // diagonal waffle grid
    ctx.lineWidth = 6
    ctx.strokeStyle = 'rgba(40,20,10,0.55)'
    const step = 30
    ctx.save()
    ctx.translate(size / 2, size / 2)
    ctx.rotate(Math.PI / 4)
    ctx.translate(-size, -size)
    for (let i = 0; i <= (size * 2) / step; i++) {
      ctx.beginPath()
      ctx.moveTo(i * step, 0)
      ctx.lineTo(i * step, size * 2)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(0, i * step)
      ctx.lineTo(size * 2, i * step)
      ctx.stroke()
    }
    ctx.restore()
    // tiny highlight dots at intersections for a baked look
    ctx.fillStyle = 'rgba(255,230,200,0.25)'
    for (let x = 0; x < size; x += step) {
      for (let y = 0; y < size; y += step) {
        ctx.beginPath()
        ctx.arc(x, y, 2, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    const tex = new THREE.CanvasTexture(c)
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(7, 3)
    tex.anisotropy = 4
    this.disposables.push(tex)
    return tex
  }

  /* ---------- a single hand-scooped sphere ---------- */
  _makeScoop(color, sheen) {
    const geo = new THREE.SphereGeometry(0.96, 64, 48)
    // organic jitter so it reads as a scoop, not a billiard ball
    const pos = geo.attributes.position
    const v = new THREE.Vector3()
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i)
      const n =
        Math.sin(v.x * 6) * Math.cos(v.y * 5) * 0.025 +
        Math.sin(v.z * 7 + v.y * 3) * 0.02
      v.multiplyScalar(1 + n)
      pos.setXYZ(i, v.x, v.y, v.z)
    }
    geo.computeVertexNormals()
    const mat = new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.45,
      clearcoat: 0.4,
      clearcoatRoughness: 0.65,
      sheen: 0.7,
      sheenColor: new THREE.Color(sheen),
      sheenRoughness: 0.6,
      envMapIntensity: 0.55,
    })
    const mesh = new THREE.Mesh(geo, mat)
    mesh.scale.y = 0.9
    mesh.castShadow = true
    mesh.receiveShadow = true
    this.disposables.push(geo, mat)
    return mesh
  }

  _buildConeGroup() {
    const group = new THREE.Group()
    this.group = group

    // ---- waffle cone (apex pointing down) ----
    const coneGeo = new THREE.ConeGeometry(1.05, 2.9, 64, 1, true)
    const coneMat = new THREE.MeshStandardMaterial({
      map: this._waffleTexture(),
      bumpMap: this._waffleTexture(),
      bumpScale: 0.04,
      color: 0xb0763f,
      roughness: 0.78,
      metalness: 0,
      side: THREE.DoubleSide,
    })
    const cone = new THREE.Mesh(coneGeo, coneMat)
    cone.rotation.x = Math.PI // flip apex down
    cone.position.y = 0 // rim at +1.45, apex at -1.45
    cone.castShadow = true
    cone.receiveShadow = true
    group.add(cone)
    this.disposables.push(coneGeo, coneMat)

    // ---- three scoops ----
    const flavors = [
      { c: 0xff8fb0, s: 0xffd6e2, y: 1.78 }, // strawberry
      { c: 0x9bd9af, s: 0xe2f6e8, y: 2.86 }, // pistachio
      { c: 0xffd271, s: 0xfff0c9, y: 3.82 }, // mango
    ]
    flavors.forEach((f, i) => {
      const scoop = this._makeScoop(f.c, f.s)
      scoop.position.y = f.y
      scoop.userData.baseY = f.y
      scoop.userData.index = i
      group.add(scoop)
      this.scoops.push(scoop)
    })

    // ---- cherry + stalk ----
    const cherry = new THREE.Group()
    const ballGeo = new THREE.SphereGeometry(0.3, 32, 32)
    const ballMat = new THREE.MeshPhysicalMaterial({
      color: 0xe14b6a,
      roughness: 0.18,
      clearcoat: 0.9,
      clearcoatRoughness: 0.15,
      envMapIntensity: 1,
    })
    const ball = new THREE.Mesh(ballGeo, ballMat)
    ball.castShadow = true
    cherry.add(ball)
    const stalkGeo = new THREE.CylinderGeometry(0.025, 0.04, 0.6, 8)
    const stalkMat = new THREE.MeshStandardMaterial({
      color: 0x5b8a3a,
      roughness: 0.6,
    })
    const stalk = new THREE.Mesh(stalkGeo, stalkMat)
    stalk.position.set(0.06, 0.42, 0)
    stalk.rotation.z = -0.3
    cherry.add(stalk)
    cherry.position.y = 4.78
    cherry.userData.baseY = 4.78
    group.add(cherry)
    this.cherry = cherry
    this.disposables.push(ballGeo, ballMat, stalkGeo, stalkMat)

    // ---- a scatter of sprinkles crowning the top scoop (last beat of the stack) ----
    const topping = new THREE.Group()
    const topGeo = new THREE.CapsuleGeometry(0.042, 0.14, 4, 8)
    this.disposables.push(topGeo)
    const topColors = [0xff7e9d, 0x8fd0a6, 0xffc95c, 0xb9a8ff, 0xffffff, 0xe14b6a]
    const topMats = topColors.map(
      (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.4 }),
    )
    topMats.forEach((m) => this.disposables.push(m))

    this.topping = []
    const topCenterY = 3.82 // top scoop centre (group-relative)
    const TOP_N = 42
    for (let i = 0; i < TOP_N; i++) {
      // random point biased toward the upper cap of the top scoop
      const phi = Math.acos(1 - Math.random() * 0.82)
      const theta = Math.random() * Math.PI * 2
      const nx = Math.sin(phi) * Math.cos(theta)
      const ny = Math.cos(phi)
      const nz = Math.sin(phi) * Math.sin(theta)
      const R = 0.94
      const spk = new THREE.Mesh(topGeo, topMats[i % topMats.length])
      spk.position.set(nx * R, topCenterY + ny * R * 0.9, nz * R)
      spk.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI,
      )
      spk.castShadow = true
      spk.userData.delay = Math.random() * 0.5
      spk.scale.setScalar(0)
      topping.add(spk)
      this.topping.push(spk)
    }
    topping.visible = false
    group.add(topping)
    this.toppingGroup = topping

    // ---- soft shadow catcher under the cone ----
    const shadowGeo = new THREE.CircleGeometry(3.4, 48)
    const shadowMat = new THREE.ShadowMaterial({ opacity: 0.16 })
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat)
    shadowPlane.rotation.x = -Math.PI / 2
    shadowPlane.position.y = -1.5
    shadowPlane.receiveShadow = true
    group.add(shadowPlane)
    this.disposables.push(shadowGeo, shadowMat)

    // centre the stack vertically in frame
    group.position.y = -1.1
    this.scene.add(group)
  }

  _buildSprinkles() {
    const COUNT = 110
    const geo = new THREE.CapsuleGeometry(0.035, 0.16, 4, 8)
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.4 })
    const mesh = new THREE.InstancedMesh(geo, mat, COUNT)
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)

    const palette = [0xff7e9d, 0x8fd0a6, 0xffc95c, 0xb9a8ff, 0xffffff]
    const dummy = new THREE.Object3D()
    this.sprinkleData = []
    for (let i = 0; i < COUNT; i++) {
      const radius = 3.2 + Math.random() * 3.6
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      const data = {
        x: radius * Math.sin(phi) * Math.cos(theta),
        y: (Math.random() - 0.5) * 9,
        z: radius * Math.sin(phi) * Math.sin(theta) - 1,
        rx: Math.random() * Math.PI,
        ry: Math.random() * Math.PI,
        rz: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.6,
        drift: 0.15 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
      }
      this.sprinkleData.push(data)
      dummy.position.set(data.x, data.y, data.z)
      dummy.rotation.set(data.rx, data.ry, data.rz)
      dummy.updateMatrix()
      mesh.setMatrixAt(i, dummy.matrix)
      mesh.setColorAt(
        i,
        new THREE.Color(palette[i % palette.length]),
      )
    }
    mesh.instanceColor.needsUpdate = true
    this.scene.add(mesh)
    this.sprinkles = mesh
    this._sprinkleDummy = dummy
    this.disposables.push(geo, mat)
  }

  /* ------------------------------------------------------------------ */
  /* public setters                                                     */
  setStackTarget(v) {
    this.stackTarget = clamp01(v)
  }
  setScrollProg(v) {
    this.scrollProg = clamp01(v)
  }
  setPointer(x, y) {
    this.pointer.x = x
    this.pointer.y = y
  }

  /* map a 0..1 assembly value onto each scoop + cherry */
  _applyStack(s) {
    const ranges = [
      [0.0, 0.24],
      [0.24, 0.52],
      [0.52, 0.8],
    ]
    this.scoops.forEach((scoop, i) => {
      const [a, b] = ranges[i]
      const t = backOut(smooth01((s - a) / (b - a)))
      const scale = clamp01(t)
      scoop.scale.set(scale, scale * 0.9, scale)
      // drop in from a little above
      scoop.position.y = scoop.userData.baseY + (1 - clamp01(t)) * 0.9
      scoop.visible = scale > 0.01
    })
    // sprinkles scatter onto the top scoop near the end of the stack
    const cp = smooth01((s - 0.72) / 0.28)
    this.toppingGroup.visible = cp > 0.01
    this.topping.forEach((spk) => {
      const tp = smooth01(clamp01((cp - spk.userData.delay * 0.5) / 0.45))
      spk.scale.setScalar(tp)
    })

    // cherry lands last, on top of the chocolate
    const cs = clamp01(backOut(smooth01((s - 0.9) / 0.1)))
    this.cherry.scale.setScalar(cs)
    this.cherry.position.y = this.cherry.userData.baseY + (1 - cs) * 0.7
    this.cherry.visible = cs > 0.01
  }

  _tick() {
    const dt = Math.min(this.clock.getDelta(), 0.05)
    const t = this.clock.getElapsedTime()

    // ease assembly toward its target
    this.stackCurrent = lerp(
      this.stackCurrent,
      this.stackTarget,
      this.reducedMotion ? 1 : 1 - Math.pow(0.001, dt),
    )
    this._applyStack(this.stackCurrent)

    // smooth pointer
    this.pointerSmooth.x = lerp(this.pointerSmooth.x, this.pointer.x, 0.06)
    this.pointerSmooth.y = lerp(this.pointerSmooth.y, this.pointer.y, 0.06)

    // glide the stack to its anchor and let it drift TOWARD the cursor
    const px = this.reducedMotion ? 0 : this.pointerSmooth.x
    const py = this.reducedMotion ? 0 : this.pointerSmooth.y
    this.group.position.x = lerp(this.group.position.x, this.baseX + px * 0.8, 0.08)

    if (!this.reducedMotion) {
      // idle float; the cone follows the mouse (moves the same way it does)
      this.group.position.y = -1.1 + Math.sin(t * 0.9) * 0.08 - py * 0.55
      this.group.rotation.y =
        -0.35 + this.scrollProg * 1.4 + Math.sin(t * 0.4) * 0.06 + px * 0.35
      this.group.rotation.x = lerp(this.group.rotation.x, py * 0.18, 0.08)
      this.group.rotation.z = Math.sin(t * 0.7) * 0.02

      // Frame the cone: pull the camera back as the stack grows. The camera
      // holds steady horizontally so the cone's own motion reads as following
      // the mouse (not opposite parallax).
      const targetZ = 9.0 + this.stackCurrent * 3.9
      this.camera.position.x = lerp(this.camera.position.x, 0, 0.05)
      this.camera.position.y = lerp(this.camera.position.y, 0.4, 0.05)
      this.camera.position.z = lerp(this.camera.position.z, targetZ, 0.05)
      this.camera.lookAt(0, 0.1 + this.stackCurrent * 0.9, 0)

      // drifting sprinkles
      const d = this._sprinkleDummy
      this.sprinkleData.forEach((p, i) => {
        const y = p.y + Math.sin(t * p.drift + p.phase) * 0.6
        d.position.set(p.x, y, p.z)
        d.rotation.set(
          p.rx + t * p.spin,
          p.ry + t * p.spin * 0.7,
          p.rz,
        )
        d.updateMatrix()
        this.sprinkles.setMatrixAt(i, d.matrix)
      })
      this.sprinkles.instanceMatrix.needsUpdate = true
    } else {
      this.group.rotation.y = -0.2
      this.camera.position.set(0, 0.4, 9.0 + this.stackCurrent * 3.9)
      this.camera.lookAt(0, 0.1 + this.stackCurrent * 0.9, 0)
    }

    this.renderer.render(this.scene, this.camera)
    this._frame = requestAnimationFrame(this._raf)
  }

  resize() {
    // use the canvas's real client box so the draw buffer matches CSS exactly
    // (no scrollbar-width stretch); setSize(.., false) leaves the CSS size alone
    const w = this.canvas.clientWidth || window.innerWidth
    const h = this.canvas.clientHeight || window.innerHeight
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    // on wide screens nudge the cone right so the hero copy owns the left
    this.baseX = w > 900 ? 1.7 : 0
  }

  dispose() {
    cancelAnimationFrame(this._frame)
    this.disposables.forEach((d) => d?.dispose?.())
    this.sprinkles?.dispose?.()
    this.renderer.dispose()
  }
}
