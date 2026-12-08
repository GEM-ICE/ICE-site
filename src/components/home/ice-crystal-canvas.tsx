"use client"

import { useEffect, useRef } from "react"
import * as THREE from "three"

import { useTheme, type Theme } from "@/components/theme/use-theme"

interface IceCrystalCanvasProps {
  onReady?: () => void
  onFallback?: () => void
}

interface ShardItem {
  orbitGroup: THREE.Group
  mesh: THREE.Mesh
  orbitSpeed: number
  spinSpeedX: number
  spinSpeedY: number
  baseRadius: number
  baseY: number
  phase: number
}

interface ThemePalette {
  crystalColor: number
  attenuationColor: number
  sheenColor: number
  coreColor: number
  coreEmissive: number
  coreEmissiveIntensity: number
  edgeColor: number
  edgeOpacity: number
  shardColor: number
  shardEmissive: number
  dustColor: number
  dustOpacity: number
  dustBlending: THREE.Blending
  ambientColor: number
  ambientIntensity: number
  keyLightColor: number
  keyLightIntensity: number
  rimLightColor: number
  rimLightIntensity: number
  cursorLightColor: number
  cursorLightIntensity: number
  envMapIntensity: number
  toneMappingExposure: number
}

const THEME_PALETTES: Record<Theme, ThemePalette> = {
  dark: {
    crystalColor: 0xe6f7ff,
    attenuationColor: 0x6ecbff,
    sheenColor: 0xc2ecff,
    coreColor: 0x2688c9,
    coreEmissive: 0x38bdf8,
    coreEmissiveIntensity: 0.72,
    edgeColor: 0xbfeaff,
    edgeOpacity: 0.34,
    shardColor: 0xbce9ff,
    shardEmissive: 0x165380,
    dustColor: 0x9eddff,
    dustOpacity: 0.72,
    dustBlending: THREE.AdditiveBlending,
    ambientColor: 0x8cc8f0,
    ambientIntensity: 0.55,
    keyLightColor: 0xf4fbff,
    keyLightIntensity: 2.1,
    rimLightColor: 0x4cc2ff,
    rimLightIntensity: 2.3,
    cursorLightColor: 0xc9eeff,
    cursorLightIntensity: 2.8,
    envMapIntensity: 1.55,
    toneMappingExposure: 1.12,
  },
  light: {
    crystalColor: 0xdff3ff,
    attenuationColor: 0x2d94d6,
    sheenColor: 0xffffff,
    coreColor: 0x0f72ad,
    coreEmissive: 0x1e8ec9,
    coreEmissiveIntensity: 0.45,
    edgeColor: 0x176fa3,
    edgeOpacity: 0.3,
    shardColor: 0x8bd0f5,
    shardEmissive: 0x155d8a,
    dustColor: 0x1d7eb8,
    dustOpacity: 0.42,
    dustBlending: THREE.NormalBlending,
    ambientColor: 0xdbeeff,
    ambientIntensity: 0.75,
    keyLightColor: 0xffffff,
    keyLightIntensity: 2.2,
    rimLightColor: 0x1e88c9,
    rimLightIntensity: 1.9,
    cursorLightColor: 0xe8f7ff,
    cursorLightIntensity: 2.4,
    envMapIntensity: 1.35,
    toneMappingExposure: 1.04,
  },
}

/**
 * 确定性伪随机数生成器：确保几何切面微扰与碎片分布跨次渲染保持一致。
 */
function createSeededRandom(seed: number) {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 0xffffffff
  }
}

/**
 * 雕刻多面双锥冰晶棱柱（七边形非对称截面 + 锐利平直刻面）。
 * 所有三角形均按右手定则逆时针绕序朝外排列，保证物理折射法线准确无反转。
 */
function createSculptedCrystalGeometry(options: {
  height: number
  radius: number
  sides?: number
  seed?: number
  taperTop?: number
}): THREE.BufferGeometry {
  const { height, radius, sides = 7, seed = 42, taperTop = 0.88 } = options
  const rand = createSeededRandom(seed)

  const upperRing: THREE.Vector3[] = []
  const waistRing: THREE.Vector3[] = []
  const keelRing: THREE.Vector3[] = []

  const topTip = new THREE.Vector3(
    (rand() - 0.5) * radius * 0.14,
    height * 0.56,
    (rand() - 0.5) * radius * 0.14,
  )
  const bottomTip = new THREE.Vector3(
    (rand() - 0.5) * radius * 0.12,
    -height * 0.53,
    (rand() - 0.5) * radius * 0.12,
  )

  for (let i = 0; i < sides; i += 1) {
    const baseAngle = (i / sides) * Math.PI * 2
    const jitterAngle = (rand() - 0.5) * 0.16
    const angle = baseAngle + jitterAngle

    const rJitter = 0.88 + rand() * 0.24
    const rUpper = radius * taperTop * rJitter
    const rWaist = radius * (0.96 + rand() * 0.14)
    const rKeel = radius * (0.54 + rand() * 0.12)

    const yUpper = height * (0.24 + (rand() - 0.5) * 0.1)
    const yWaist = height * (-0.15 + (rand() - 0.5) * 0.08)
    const yKeel = height * (-0.36 + (rand() - 0.5) * 0.05)

    upperRing.push(
      new THREE.Vector3(Math.cos(angle) * rUpper, yUpper, Math.sin(angle) * rUpper),
    )

    const waistAngle = angle + 0.09
    waistRing.push(
      new THREE.Vector3(
        Math.cos(waistAngle) * rWaist,
        yWaist,
        Math.sin(waistAngle) * rWaist,
      ),
    )

    const keelAngle = angle + 0.04
    keelRing.push(
      new THREE.Vector3(
        Math.cos(keelAngle) * rKeel,
        yKeel,
        Math.sin(keelAngle) * rKeel,
      ),
    )
  }

  const positions: number[] = []
  const pushTriangle = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => {
    positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z)
  }

  for (let i = 0; i < sides; i += 1) {
    const next = (i + 1) % sides

    // 顶部锥面（逆时针绕序：topTip -> upper[next] -> upper[i]）
    pushTriangle(topTip, upperRing[next], upperRing[i])

    // 上腰部主棱面
    pushTriangle(upperRing[i], upperRing[next], waistRing[i])
    pushTriangle(upperRing[next], waistRing[next], waistRing[i])

    // 下腰部收束面
    pushTriangle(waistRing[i], waistRing[next], keelRing[i])
    pushTriangle(waistRing[next], keelRing[next], keelRing[i])

    // 底部锥尖（逆时针绕序：bottomTip -> keel[i] -> keel[next]）
    pushTriangle(bottomTip, keelRing[i], keelRing[next])
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3))
  geometry.computeVertexNormals()
  return geometry
}

/**
 * 烘焙冷调工作室环境贴图：
 * 深色模式下提供清透冷白/青蓝高光灯箱；
 * 浅色模式下加入深海蓝阴影档板与高亮条，确保透明冰块在浅底上依然轮廓立体。
 */
function createStudioEnvironment(
  pmrem: THREE.PMREMGenerator,
  theme: Theme,
): THREE.WebGLRenderTarget {
  const envScene = new THREE.Scene()
  const isLight = theme === "light"

  const roomGeo = new THREE.BoxGeometry(20, 20, 20)
  const roomMat = new THREE.MeshBasicMaterial({
    color: isLight ? 0xcde6f7 : 0x071222,
    side: THREE.BackSide,
  })
  const room = new THREE.Mesh(roomGeo, roomMat)
  envScene.add(room)

  const addPanel = (
    color: number,
    size: [number, number],
    position: [number, number, number],
  ) => {
    const geo = new THREE.PlaneGeometry(size[0], size[1])
    const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide })
    const mesh = new THREE.Mesh(geo, mat)
    mesh.position.set(position[0], position[1], position[2])
    mesh.lookAt(0, 0, 0)
    envScene.add(mesh)
  }

  if (isLight) {
    // 浅底玻璃布光原则：深蓝暗部反射档板 + 极白高光条拉开明暗比
    addPanel(0xffffff, [9, 2.8], [0, 8.2, 2])
    addPanel(0x0b3961, [4.2, 12], [-8.2, 1, -1.5])
    addPanel(0x13598f, [4.6, 11], [8.2, -0.5, 2])
    addPanel(0xffffff, [2.2, 11], [5.8, 4.5, 5.5])
    addPanel(0x69c4f2, [7, 4], [0, -8.2, 1])
    addPanel(0x0e4773, [6, 8], [0, 0.5, -8.5])
  } else {
    // 深海夜间布光：多层冰白与青蓝柔光箱雕刻棱面折光
    addPanel(0xeaf8ff, [8.5, 3.2], [0, 8.2, 2.5])
    addPanel(0x63c7fa, [5.5, 11], [-8.4, 2, 1.5])
    addPanel(0xffffff, [2.2, 12], [7.8, 3.8, 4.5])
    addPanel(0x389fe0, [7, 6], [6.5, -4, -5.5])
    addPanel(0xaee6ff, [8, 4], [-2, -7.8, 3])
    addPanel(0x184873, [9, 9], [0, 0, -8.8])
  }

  const target = pmrem.fromScene(envScene, 0.035)

  envScene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose()
      if (Array.isArray(obj.material)) {
        obj.material.forEach((m) => m.dispose())
      } else {
        obj.material.dispose()
      }
    }
  })

  return target
}

/**
 * 程序化生成圆形柔光星尘纹理，避免粒子呈现生硬像素方块。
 */
function createSoftParticleTexture(): THREE.CanvasTexture {
  const size = 64
  const canvas = document.createElement("canvas")
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext("2d")
  if (ctx) {
    const center = size / 2
    const gradient = ctx.createRadialGradient(center, center, 0, center, center, center)
    gradient.addColorStop(0, "rgba(255, 255, 255, 1)")
    gradient.addColorStop(0.28, "rgba(220, 246, 255, 0.8)")
    gradient.addColorStop(0.65, "rgba(140, 215, 255, 0.22)")
    gradient.addColorStop(1, "rgba(140, 215, 255, 0)")
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, size, size)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

export function IceCrystalCanvas({ onReady, onFallback }: IceCrystalCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const theme = useTheme()
  const themeRef = useRef<Theme>(theme)
  const applyThemeRef = useRef<((nextTheme: Theme) => void) | null>(null)
  const onReadyRef = useRef(onReady)
  const onFallbackRef = useRef(onFallback)

  useEffect(() => {
    onReadyRef.current = onReady
    onFallbackRef.current = onFallback
  }, [onReady, onFallback])

  useEffect(() => {
    themeRef.current = theme
    applyThemeRef.current?.(theme)
  }, [theme])

  useEffect(() => {
    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
      })
    } catch {
      queueMicrotask(() => onFallbackRef.current?.())
      return
    }

    renderer.setClearColor(0x000000, 0)
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 40)
    camera.position.set(0, 0.05, 6.6)

    // 预烘焙深/浅两套光棚贴图，主题切换时毫秒级无卡顿切换
    const pmrem = new THREE.PMREMGenerator(renderer)
    const envTargets: Record<Theme, THREE.WebGLRenderTarget> = {
      dark: createStudioEnvironment(pmrem, "dark"),
      light: createStudioEnvironment(pmrem, "light"),
    }
    pmrem.dispose()

    // 灯光系统：基础漫反射 + 主轮廓光 + 青色背光 + 随光标游走的表面点光源
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.1)
    keyLight.position.set(3.5, 4.5, 4.2)

    const rimLight = new THREE.DirectionalLight(0x6fc3f0, 2.2)
    rimLight.position.set(-4.2, 2.4, -3.5)

    const cursorLight = new THREE.PointLight(0xd2f1ff, 2.6, 10, 1.5)
    cursorLight.position.set(0, 0.6, 3.2)

    scene.add(ambientLight, keyLight, rimLight, cursorLight)

    // 根节点拆分：dragRoot 承接 360° 轨道拖拽旋转，floatRoot 承接悬浮与悬停微倾
    const dragRoot = new THREE.Group()
    const floatRoot = new THREE.Group()
    floatRoot.add(dragRoot)
    scene.add(floatRoot)

    // 共享材质（支持主题热更新）
    const outerCrystalMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xe6f7ff,
      metalness: 0.02,
      roughness: 0.055,
      ior: 1.31, // 天然冰晶物理折射率
      transmission: 0.92,
      thickness: 1.9,
      attenuationColor: new THREE.Color(0x6ecbff),
      attenuationDistance: 1.75,
      dispersion: 0.44,
      iridescence: 0.38,
      iridescenceIOR: 1.33,
      iridescenceThicknessMinimum: 140,
      iridescenceThicknessMaximum: 420,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      specularIntensity: 1.0,
      sheen: 0.25,
      sheenColor: new THREE.Color(0xc2ecff),
      flatShading: true,
      side: THREE.FrontSide,
    })

    const innerCoreMaterial = new THREE.MeshStandardMaterial({
      color: 0x2688c9,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.72,
      roughness: 0.18,
      metalness: 0.15,
      flatShading: true,
    })

    const edgeMaterial = new THREE.LineBasicMaterial({
      color: 0xbfeaff,
      transparent: true,
      opacity: 0.34,
    })

    const shardMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xbce9ff,
      emissive: 0x165380,
      emissiveIntensity: 0.28,
      metalness: 0.05,
      roughness: 0.12,
      ior: 1.31,
      transmission: 0.72,
      thickness: 0.65,
      flatShading: true,
    })

    // 主冰晶群落：中央七棱主晶 + 内部发光晶核 + 两侧伴生冰簇
    const crystalCluster = new THREE.Group()
    crystalCluster.rotation.set(0.14, 0.2, -0.2)
    dragRoot.add(crystalCluster)

    const addCrystalBody = (
      parent: THREE.Object3D,
      geometry: THREE.BufferGeometry,
      material: THREE.Material,
      withEdges: boolean,
    ) => {
      const mesh = new THREE.Mesh(geometry, material)
      parent.add(mesh)
      if (withEdges) {
        const edgesGeo = new THREE.EdgesGeometry(geometry, 10)
        const lines = new THREE.LineSegments(edgesGeo, edgeMaterial)
        mesh.add(lines)
      }
      return mesh
    }

    const mainGeo = createSculptedCrystalGeometry({
      height: 2.75,
      radius: 0.76,
      sides: 7,
      seed: 108,
      taperTop: 0.86,
    })
    addCrystalBody(crystalCluster, mainGeo, outerCrystalMaterial, true)

    // 内部不透明发光晶核：被外层冰体光学折射与色散放大，带来内部晶莹纵深
    const coreGeo = createSculptedCrystalGeometry({
      height: 1.38,
      radius: 0.31,
      sides: 5,
      seed: 314,
      taperTop: 0.78,
    })
    const innerCoreMesh = new THREE.Mesh(coreGeo, innerCoreMaterial)
    crystalCluster.add(innerCoreMesh)

    // 左侧伴生晶体
    const leftSpireGeo = createSculptedCrystalGeometry({
      height: 1.48,
      radius: 0.38,
      sides: 6,
      seed: 204,
      taperTop: 0.82,
    })
    const leftSpire = addCrystalBody(crystalCluster, leftSpireGeo, outerCrystalMaterial, true)
    leftSpire.position.set(-0.52, -0.34, 0.22)
    leftSpire.rotation.set(0.18, 0.4, 0.48)

    // 右侧伴生晶体
    const rightSpireGeo = createSculptedCrystalGeometry({
      height: 1.24,
      radius: 0.32,
      sides: 6,
      seed: 512,
      taperTop: 0.84,
    })
    const rightSpire = addCrystalBody(crystalCluster, rightSpireGeo, outerCrystalMaterial, true)
    rightSpire.position.set(0.5, -0.44, -0.18)
    rightSpire.rotation.set(-0.22, -0.35, -0.52)

    // 环绕碎冰棱晶群
    const shards: ShardItem[] = []
    const shardGeo = createSculptedCrystalGeometry({
      height: 0.32,
      radius: 0.1,
      sides: 5,
      seed: 707,
      taperTop: 0.76,
    })
    const shardRand = createSeededRandom(909)
    const shardCount = 7

    for (let i = 0; i < shardCount; i += 1) {
      const orbitGroup = new THREE.Group()
      orbitGroup.rotation.set(
        (shardRand() - 0.5) * 0.75,
        (i / shardCount) * Math.PI * 2,
        (shardRand() - 0.5) * 0.55,
      )
      const mesh = new THREE.Mesh(shardGeo, shardMaterial)
      const scale = 0.68 + shardRand() * 0.62
      mesh.scale.setScalar(scale)

      const baseRadius = 1.32 + shardRand() * 0.52
      const baseY = (shardRand() - 0.5) * 0.95
      mesh.position.set(baseRadius, baseY, 0)
      mesh.rotation.set(shardRand() * Math.PI, shardRand() * Math.PI, 0)

      orbitGroup.add(mesh)
      floatRoot.add(orbitGroup)
      shards.push({
        orbitGroup,
        mesh,
        orbitSpeed: (0.14 + shardRand() * 0.14) * (i % 2 === 0 ? 1 : -1),
        spinSpeedX: 0.45 + shardRand() * 0.5,
        spinSpeedY: 0.55 + shardRand() * 0.6,
        baseRadius,
        baseY,
        phase: shardRand() * Math.PI * 2,
      })
    }

    // 漂浮冰尘微粒
    const particleCount = 68
    const dustPositions = new Float32Array(particleCount * 3)
    const dustRand = createSeededRandom(2026)
    for (let i = 0; i < particleCount; i += 1) {
      const angle = dustRand() * Math.PI * 2
      const r = 0.95 + dustRand() * 0.85
      dustPositions[i * 3] = Math.cos(angle) * r
      dustPositions[i * 3 + 1] = (dustRand() - 0.5) * 2.6
      dustPositions[i * 3 + 2] = Math.sin(angle) * r
    }
    const dustGeo = new THREE.BufferGeometry()
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3))
    const dustTexture = createSoftParticleTexture()
    const dustMaterial = new THREE.PointsMaterial({
      color: 0x9eddff,
      map: dustTexture,
      size: 0.075,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const dustPoints = new THREE.Points(dustGeo, dustMaterial)
    floatRoot.add(dustPoints)

    // 主题色彩实时同步函数
    const applyThemePalette = (nextTheme: Theme) => {
      const palette = THEME_PALETTES[nextTheme]
      scene.environment = envTargets[nextTheme].texture
      renderer.toneMappingExposure = palette.toneMappingExposure

      outerCrystalMaterial.color.setHex(palette.crystalColor)
      outerCrystalMaterial.attenuationColor.setHex(palette.attenuationColor)
      outerCrystalMaterial.sheenColor.setHex(palette.sheenColor)
      outerCrystalMaterial.envMapIntensity = palette.envMapIntensity

      innerCoreMaterial.color.setHex(palette.coreColor)
      innerCoreMaterial.emissive.setHex(palette.coreEmissive)
      innerCoreMaterial.emissiveIntensity = palette.coreEmissiveIntensity

      edgeMaterial.color.setHex(palette.edgeColor)
      edgeMaterial.opacity = palette.edgeOpacity

      shardMaterial.color.setHex(palette.shardColor)
      shardMaterial.emissive.setHex(palette.shardEmissive)
      shardMaterial.envMapIntensity = palette.envMapIntensity * 0.9

      dustMaterial.color.setHex(palette.dustColor)
      dustMaterial.opacity = palette.dustOpacity
      dustMaterial.blending = palette.dustBlending
      dustMaterial.needsUpdate = true

      ambientLight.color.setHex(palette.ambientColor)
      ambientLight.intensity = palette.ambientIntensity
      keyLight.color.setHex(palette.keyLightColor)
      keyLight.intensity = palette.keyLightIntensity
      rimLight.color.setHex(palette.rimLightColor)
      rimLight.intensity = palette.rimLightIntensity
      cursorLight.color.setHex(palette.cursorLightColor)
      cursorLight.intensity = palette.cursorLightIntensity
    }

    applyThemeRef.current = applyThemePalette
    applyThemePalette(themeRef.current)

    // 画布尺寸自适应
    const updateSize = (width: number, height: number) => {
      if (width <= 0 || height <= 0) return
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
    }

    const initialRect = container.getBoundingClientRect()
    updateSize(initialRect.width, initialRect.height)

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        updateSize(entry.contentRect.width, entry.contentRect.height)
      }
    })
    resizeObserver.observe(container)

    // 指针拖拽（四元数防万向节锁 + 松手惯性）与悬停扫光
    let isDragging = false
    let activePointerId: number | null = null
    let lastPointerX = 0
    let lastPointerY = 0
    let velYaw = 0
    let velPitch = 0
    let hoverTargetX = 0
    let hoverTargetY = 0
    let hoverCurrentX = 0
    let hoverCurrentY = 0

    const worldAxisY = new THREE.Vector3(0, 1, 0)
    const worldAxisX = new THREE.Vector3(1, 0, 0)
    const deltaQuatY = new THREE.Quaternion()
    const deltaQuatX = new THREE.Quaternion()

    const applyDragDelta = (dYaw: number, dPitch: number) => {
      deltaQuatY.setFromAxisAngle(worldAxisY, dYaw)
      deltaQuatX.setFromAxisAngle(worldAxisX, dPitch)
      dragRoot.quaternion.premultiply(deltaQuatY).premultiply(deltaQuatX).normalize()
    }

    const updateHoverCoords = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return
      const nx = ((clientX - rect.left) / rect.width) * 2 - 1
      const ny = ((clientY - rect.top) / rect.height) * 2 - 1
      hoverTargetX = Math.max(-1, Math.min(1, nx))
      hoverTargetY = Math.max(-1, Math.min(1, ny))
    }

    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0 && event.pointerType === "mouse") return
      isDragging = true
      activePointerId = event.pointerId
      lastPointerX = event.clientX
      lastPointerY = event.clientY
      velYaw = 0
      velPitch = 0
      updateHoverCoords(event.clientX, event.clientY)
      try {
        canvas.setPointerCapture(event.pointerId)
      } catch {
        // 某些合成指针事件不支持捕获，忽略即可
      }
    }

    const onPointerMove = (event: PointerEvent) => {
      updateHoverCoords(event.clientX, event.clientY)
      if (!isDragging || event.pointerId !== activePointerId) return

      const dx = event.clientX - lastPointerX
      const dy = event.clientY - lastPointerY
      lastPointerX = event.clientX
      lastPointerY = event.clientY

      const dYaw = dx * 0.0085
      const dPitch = dy * 0.0085
      applyDragDelta(dYaw, dPitch)

      // 记录瞬时角速度，松手后平滑衔接惯性滑行
      velYaw = THREE.MathUtils.lerp(velYaw, dYaw * 55, 0.45)
      velPitch = THREE.MathUtils.lerp(velPitch, dPitch * 55, 0.45)
    }

    const endDrag = (event: PointerEvent) => {
      if (!isDragging || event.pointerId !== activePointerId) return
      isDragging = false
      activePointerId = null
      if (canvas.hasPointerCapture(event.pointerId)) {
        try {
          canvas.releasePointerCapture(event.pointerId)
        } catch {
          // 忽略指针释放异常
        }
      }
    }

    const onPointerLeave = () => {
      if (!isDragging) {
        hoverTargetX = 0
        hoverTargetY = 0
      }
    }

    canvas.addEventListener("pointerdown", onPointerDown)
    canvas.addEventListener("pointermove", onPointerMove, { passive: true })
    canvas.addEventListener("pointerup", endDrag)
    canvas.addEventListener("pointercancel", endDrag)
    canvas.addEventListener("pointerleave", onPointerLeave)

    // 上下文丢失兜底降级
    const onContextLost = (event: Event) => {
      event.preventDefault()
      onFallbackRef.current?.()
    }
    canvas.addEventListener("webglcontextlost", onContextLost)

    // 视口与标签页可见性调度：不可见时暂停渲染以节省电量与 GPU
    let inViewport = true
    let pageVisible = !document.hidden
    let rafId = 0
    let lastTime = performance.now()
    let elapsed = 0
    let readyNotified = false

    const renderFrame = (now: number) => {
      rafId = 0
      if (!inViewport || !pageVisible) return

      const dt = Math.min((now - lastTime) / 1000, 0.05)
      lastTime = now
      elapsed += dt

      // 未拖拽时：温和惯性阻尼 + 自然自转
      if (!isDragging) {
        const autoYaw = 0.2 * dt
        applyDragDelta(autoYaw + velYaw * dt, velPitch * dt)
        const damping = Math.exp(-3.4 * dt)
        velYaw *= damping
        velPitch *= damping
        if (Math.abs(velYaw) < 0.0005) velYaw = 0
        if (Math.abs(velPitch) < 0.0005) velPitch = 0
      }

      // 悬停磁力跟随与垂直悬浮呼吸
      const hoverLerp = 1 - Math.exp(-6.5 * dt)
      hoverCurrentX = THREE.MathUtils.lerp(hoverCurrentX, hoverTargetX, hoverLerp)
      hoverCurrentY = THREE.MathUtils.lerp(hoverCurrentY, hoverTargetY, hoverLerp)

      floatRoot.position.y = Math.sin(elapsed * 1.15) * 0.075
      floatRoot.rotation.y = hoverCurrentX * 0.24
      floatRoot.rotation.x = hoverCurrentY * 0.16

      // 游走冷白高光随鼠标扫过冰晶棱面
      cursorLight.position.x = hoverCurrentX * 2.7
      cursorLight.position.y = -hoverCurrentY * 2.1 + 0.35

      // 内核微弱呼吸缩放
      const corePulse = 1 + Math.sin(elapsed * 1.8) * 0.035
      innerCoreMesh.scale.setScalar(corePulse)
      innerCoreMesh.rotation.y = -elapsed * 0.25

      // 碎冰环绕公转与自转
      for (const shard of shards) {
        shard.orbitGroup.rotation.y += shard.orbitSpeed * dt
        shard.mesh.position.y =
          shard.baseY + Math.sin(elapsed * 1.4 + shard.phase) * 0.08
        shard.mesh.rotation.x += shard.spinSpeedX * dt
        shard.mesh.rotation.y += shard.spinSpeedY * dt
      }

      // 冰尘微粒缓缓上升漂移
      dustPoints.rotation.y = elapsed * 0.045
      dustPoints.position.y = Math.sin(elapsed * 0.6) * 0.06

      renderer.render(scene, camera)

      if (!readyNotified) {
        readyNotified = true
        onReadyRef.current?.()
      }

      rafId = window.requestAnimationFrame(renderFrame)
    }

    const startLoop = () => {
      if (rafId || !inViewport || !pageVisible) return
      lastTime = performance.now()
      rafId = window.requestAnimationFrame(renderFrame)
    }

    const stopLoop = () => {
      if (!rafId) return
      window.cancelAnimationFrame(rafId)
      rafId = 0
    }

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          inViewport = entry.isIntersecting
          if (inViewport) startLoop()
          else stopLoop()
        }
      },
      { threshold: 0.02 },
    )
    intersectionObserver.observe(container)

    const onVisibilityChange = () => {
      pageVisible = !document.hidden
      if (pageVisible) startLoop()
      else stopLoop()
    }
    document.addEventListener("visibilitychange", onVisibilityChange)

    startLoop()

    return () => {
      stopLoop()
      applyThemeRef.current = null
      intersectionObserver.disconnect()
      resizeObserver.disconnect()
      document.removeEventListener("visibilitychange", onVisibilityChange)
      canvas.removeEventListener("pointerdown", onPointerDown)
      canvas.removeEventListener("pointermove", onPointerMove)
      canvas.removeEventListener("pointerup", endDrag)
      canvas.removeEventListener("pointercancel", endDrag)
      canvas.removeEventListener("pointerleave", onPointerLeave)
      canvas.removeEventListener("webglcontextlost", onContextLost)

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments || obj instanceof THREE.Points) {
          obj.geometry.dispose()
        }
      })

      outerCrystalMaterial.dispose()
      innerCoreMaterial.dispose()
      edgeMaterial.dispose()
      shardMaterial.dispose()
      dustMaterial.dispose()
      dustTexture.dispose()
      envTargets.dark.dispose()
      envTargets.light.dispose()
      renderer.dispose()
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full touch-pan-y cursor-grab active:cursor-grabbing"
    >
      <canvas
        ref={canvasRef}
        aria-label="可拖拽旋转的三维冰晶雕塑"
        role="img"
        className="block h-full w-full"
      />
    </div>
  )
}
