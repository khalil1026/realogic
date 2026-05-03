const stage = document.querySelector(".brain-stage")
const canvas = document.querySelector(".brain-canvas")
const neurons = Array.from(document.querySelectorAll(".js-neuron"))
const synapses = Array.from(document.querySelectorAll(".js-synapse"))
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")

if (stage) {
  stage.addEventListener("pointermove", (event) => {
    const rect = stage.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width
    const y = (event.clientY - rect.top) / rect.height
    const tiltY = (x - 0.5) * 8
    const tiltX = (0.5 - y) * 8

    stage.style.setProperty("--tilt-x", `${tiltX}deg`)
    stage.style.setProperty("--tilt-y", `${tiltY}deg`)
  })

  stage.addEventListener("pointerleave", () => {
    stage.style.setProperty("--tilt-x", "0deg")
    stage.style.setProperty("--tilt-y", "0deg")
  })
}

if (neurons.length > 0 && synapses.length > 0) {
  const activateBurst = () => {
    neurons.forEach((node) => node.classList.remove("is-active"))
    synapses.forEach((line) => line.classList.remove("is-active"))

    const hotNeurons = [...neurons].sort(() => Math.random() - 0.5).slice(0, 5)
    const hotSynapses = [...synapses].sort(() => Math.random() - 0.5).slice(0, 4)

    hotNeurons.forEach((node) => node.classList.add("is-active"))
    hotSynapses.forEach((line) => line.classList.add("is-active"))
  }

  activateBurst()

  if (!prefersReducedMotion.matches) {
    window.setInterval(activateBurst, 1200)
  }
}

if (canvas) {
  const ctx = canvas.getContext("2d")
  const colors = {
    logic: "#bfffee",
    memory: "#ffdba8",
    emotion: "#ffb9ad",
    spark: "#8ef0d6",
  }

  const state = {
    width: 0,
    height: 0,
    dpr: 1,
    nodes: [],
    edges: [],
    pulses: [],
    pointer: {
      active: false,
      x: 0.5,
      y: 0.5,
    },
    lastSpawn: 0,
  }

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

  const lerp = (a, b, t) => a + (b - a) * t

  const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

  const categoryList = ["logic", "memory", "emotion", "spark"]

  const pointInBrain = (x, y, width, height) => {
    const left = ((x - width * 0.35) ** 2) / (width * 0.25) ** 2 + ((y - height * 0.35) ** 2) / (height * 0.24) ** 2 <= 1
    const right = ((x - width * 0.65) ** 2) / (width * 0.25) ** 2 + ((y - height * 0.35) ** 2) / (height * 0.24) ** 2 <= 1
    const stem = x > width * 0.44 && x < width * 0.58 && y > height * 0.42 && y < height * 0.82
    const stemCurve = ((x - width * 0.51) ** 2) / (width * 0.07) ** 2 + ((y - height * 0.63) ** 2) / (height * 0.2) ** 2 <= 1

    return left || right || (stem && stemCurve)
  }

  const brainPath = (width, height) => {
    const path = new Path2D()
    path.ellipse(width * 0.35, height * 0.35, width * 0.25, height * 0.24, 0, 0, Math.PI * 2)
    path.ellipse(width * 0.65, height * 0.35, width * 0.25, height * 0.24, 0, 0, Math.PI * 2)
    path.moveTo(width * 0.47, height * 0.45)
    path.bezierCurveTo(
      width * 0.45,
      height * 0.54,
      width * 0.46,
      height * 0.7,
      width * 0.49,
      height * 0.8
    )
    path.bezierCurveTo(
      width * 0.505,
      height * 0.86,
      width * 0.54,
      height * 0.85,
      width * 0.556,
      height * 0.79
    )
    path.bezierCurveTo(
      width * 0.58,
      height * 0.69,
      width * 0.58,
      height * 0.55,
      width * 0.538,
      height * 0.45
    )
    path.closePath()
    return path
  }

  const buildNodes = () => {
    const nodes = []
    const targetCount = state.width < 560 ? 48 : 68

    while (nodes.length < targetCount) {
      const candidate = {
        x: lerp(state.width * 0.12, state.width * 0.88, Math.random()),
        y: lerp(state.height * 0.08, state.height * 0.82, Math.random()),
      }

      if (!pointInBrain(candidate.x, candidate.y, state.width, state.height)) {
        continue
      }

      const tooClose = nodes.some((node) => Math.hypot(node.baseX - candidate.x, node.baseY - candidate.y) < 26)
      if (tooClose) {
        continue
      }

      const category = categoryList[nodes.length % categoryList.length]
      nodes.push({
        baseX: candidate.x,
        baseY: candidate.y,
        x: candidate.x,
        y: candidate.y,
        driftX: 5 + Math.random() * 10,
        driftY: 5 + Math.random() * 10,
        speed: 0.4 + Math.random() * 0.8,
        phase: Math.random() * Math.PI * 2,
        radius: 2.8 + Math.random() * 4.8,
        category,
      })
    }

    return nodes
  }

  const buildEdges = (nodes) => {
    const edges = []
    const seen = new Set()

    nodes.forEach((node, index) => {
      const candidates = nodes
        .map((other, otherIndex) => ({ other, otherIndex, dist: distance({ x: node.baseX, y: node.baseY }, { x: other.baseX, y: other.baseY }) }))
        .filter(({ otherIndex, dist }) => otherIndex !== index && dist < 160)
        .sort((a, b) => a.dist - b.dist)
        .slice(0, 3)

      candidates.forEach(({ otherIndex }) => {
        const key = [index, otherIndex].sort((a, b) => a - b).join("-")
        if (!seen.has(key)) {
          seen.add(key)
          edges.push({
            a: index,
            b: otherIndex,
            bias: 0.2 + Math.random() * 0.8,
          })
        }
      })
    })

    return edges
  }

  const spawnPulse = (time, forcedX = null, forcedY = null) => {
    if (state.edges.length === 0) {
      return
    }

    let edge = state.edges[Math.floor(Math.random() * state.edges.length)]

    if (forcedX !== null && forcedY !== null) {
      const ranked = state.edges
        .map((entry) => {
          const a = state.nodes[entry.a]
          const b = state.nodes[entry.b]
          const midX = (a.x + b.x) * 0.5
          const midY = (a.y + b.y) * 0.5
          return { entry, score: Math.hypot(midX - forcedX, midY - forcedY) }
        })
        .sort((left, right) => left.score - right.score)

      edge = ranked[0].entry
    }

    const source = state.nodes[edge.a]
    const target = state.nodes[edge.b]
    const category = Math.random() > 0.45 ? source.category : target.category

    state.pulses.push({
      edge,
      t: 0,
      speed: 0.007 + Math.random() * 0.012,
      radius: 3 + Math.random() * 3,
      color: colors[category],
      bornAt: time,
    })
  }

  const resize = () => {
    const rect = canvas.getBoundingClientRect()
    const dpr = clamp(window.devicePixelRatio || 1, 1, 2)

    state.width = rect.width
    state.height = rect.height
    state.dpr = dpr

    canvas.width = Math.round(rect.width * dpr)
    canvas.height = Math.round(rect.height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    state.nodes = buildNodes()
    state.edges = buildEdges(state.nodes)
    state.pulses = []
  }

  const drawNode = (node, time) => {
    const pulse = 0.55 + (Math.sin(time * 0.0023 * node.speed + node.phase) + 1) * 0.25
    const pointerDistance = state.pointer.active
      ? Math.hypot(node.x - state.pointer.x * state.width, node.y - state.pointer.y * state.height)
      : 9999
    const pointerBoost = state.pointer.active ? clamp(1.6 - pointerDistance / 180, 0, 1) : 0
    const glowRadius = node.radius * (3 + pulse + pointerBoost)

    ctx.beginPath()
    const gradient = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, glowRadius)
    gradient.addColorStop(0, `${colors[node.category]}ff`)
    gradient.addColorStop(0.35, `${colors[node.category]}88`)
    gradient.addColorStop(1, `${colors[node.category]}00`)
    ctx.fillStyle = gradient
    ctx.arc(node.x, node.y, glowRadius, 0, Math.PI * 2)
    ctx.fill()

    ctx.beginPath()
    ctx.fillStyle = colors[node.category]
    ctx.arc(node.x, node.y, node.radius * (0.8 + pulse * 0.35 + pointerBoost * 0.2), 0, Math.PI * 2)
    ctx.fill()
  }

  const render = (time) => {
    if (state.width === 0 || state.height === 0) {
      resize()
    }

    ctx.clearRect(0, 0, state.width, state.height)

    const clip = brainPath(state.width, state.height)
    ctx.save()
    ctx.clip(clip)

    const haze = ctx.createLinearGradient(0, 0, state.width, state.height)
    haze.addColorStop(0, "rgba(255, 255, 255, 0.06)")
    haze.addColorStop(0.5, "rgba(157, 242, 217, 0.04)")
    haze.addColorStop(1, "rgba(255, 198, 151, 0.05)")
    ctx.fillStyle = haze
    ctx.fillRect(0, 0, state.width, state.height)

    state.nodes.forEach((node, index) => {
      node.x = node.baseX + Math.sin(time * 0.0011 * node.speed + node.phase) * node.driftX
      node.y = node.baseY + Math.cos(time * 0.0014 * node.speed + node.phase * 1.1) * node.driftY

      if (index % 9 === 0 && state.pointer.active) {
        const pullX = state.pointer.x * state.width
        const pullY = state.pointer.y * state.height
        node.x += (pullX - node.x) * 0.012
        node.y += (pullY - node.y) * 0.012
      }
    })

    ctx.lineCap = "round"

    state.edges.forEach((edge) => {
      const from = state.nodes[edge.a]
      const to = state.nodes[edge.b]
      const midX = (from.x + to.x) * 0.5
      const midY = (from.y + to.y) * 0.5
      const pointerDistance = state.pointer.active
        ? Math.hypot(midX - state.pointer.x * state.width, midY - state.pointer.y * state.height)
        : 9999
      const boost = state.pointer.active ? clamp(1.25 - pointerDistance / 260, 0, 0.6) : 0

      ctx.beginPath()
      ctx.strokeStyle = `rgba(214, 255, 242, ${0.09 + edge.bias * 0.12 + boost})`
      ctx.lineWidth = 1 + edge.bias * 0.7 + boost
      ctx.moveTo(from.x, from.y)
      ctx.lineTo(to.x, to.y)
      ctx.stroke()
    })

    if (!prefersReducedMotion.matches && time - state.lastSpawn > 120) {
      spawnPulse(time)
      if (state.pointer.active && Math.random() > 0.45) {
        spawnPulse(time, state.pointer.x * state.width, state.pointer.y * state.height)
      }
      state.lastSpawn = time
    }

    state.pulses = state.pulses.filter((pulse) => pulse.t < 1)
    state.pulses.forEach((pulse) => {
      pulse.t += pulse.speed
      const from = state.nodes[pulse.edge.a]
      const to = state.nodes[pulse.edge.b]
      const px = lerp(from.x, to.x, pulse.t)
      const py = lerp(from.y, to.y, pulse.t)

      const glow = ctx.createRadialGradient(px, py, 0, px, py, pulse.radius * 5)
      glow.addColorStop(0, `${pulse.color}ff`)
      glow.addColorStop(0.45, `${pulse.color}9a`)
      glow.addColorStop(1, `${pulse.color}00`)
      ctx.beginPath()
      ctx.fillStyle = glow
      ctx.arc(px, py, pulse.radius * 5, 0, Math.PI * 2)
      ctx.fill()

      ctx.beginPath()
      ctx.fillStyle = pulse.color
      ctx.arc(px, py, pulse.radius, 0, Math.PI * 2)
      ctx.fill()
    })

    state.nodes.forEach((node) => drawNode(node, time))

    ctx.restore()

    if (!prefersReducedMotion.matches) {
      window.requestAnimationFrame(render)
    }
  }

  stage?.addEventListener("pointerenter", () => {
    state.pointer.active = true
  })

  stage?.addEventListener("pointermove", (event) => {
    const rect = stage.getBoundingClientRect()
    state.pointer.x = clamp((event.clientX - rect.left) / rect.width, 0, 1)
    state.pointer.y = clamp((event.clientY - rect.top) / rect.height, 0, 1)
  })

  stage?.addEventListener("pointerleave", () => {
    state.pointer.active = false
    state.pointer.x = 0.5
    state.pointer.y = 0.5
  })

  window.addEventListener("resize", resize)
  prefersReducedMotion.addEventListener?.("change", resize)

  resize()
  window.requestAnimationFrame(render)
}
