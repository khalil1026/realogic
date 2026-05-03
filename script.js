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
    logic: "#c7f2ff",
    memory: "#76d2ff",
    emotion: "#e4f7ff",
    spark: "#3f8fff",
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

  const brainPath = (width, height) => {
    const path = new Path2D()
    path.moveTo(width * 0.5, height * 0.07)
    path.bezierCurveTo(
      width * 0.405,
      height * 0.03,
      width * 0.234,
      height * 0.11,
      width * 0.153,
      height * 0.29
    )
    path.bezierCurveTo(
      width * 0.095,
      height * 0.42,
      width * 0.105,
      height * 0.61,
      width * 0.192,
      height * 0.69
    )
    path.bezierCurveTo(
      width * 0.22,
      height * 0.8,
      width * 0.34,
      height * 0.81,
      width * 0.39,
      height * 0.72
    )
    path.bezierCurveTo(
      width * 0.406,
      height * 0.79,
      width * 0.425,
      height * 0.88,
      width * 0.46,
      height * 0.93
    )
    path.bezierCurveTo(
      width * 0.485,
      height * 0.97,
      width * 0.515,
      height * 0.97,
      width * 0.54,
      height * 0.93
    )
    path.bezierCurveTo(
      width * 0.575,
      height * 0.88,
      width * 0.594,
      height * 0.79,
      width * 0.61,
      height * 0.72
    )
    path.bezierCurveTo(
      width * 0.66,
      height * 0.81,
      width * 0.78,
      height * 0.8,
      width * 0.808,
      height * 0.69
    )
    path.bezierCurveTo(
      width * 0.895,
      height * 0.61,
      width * 0.905,
      height * 0.42,
      width * 0.847,
      height * 0.29
    )
    path.bezierCurveTo(
      width * 0.766,
      height * 0.11,
      width * 0.595,
      height * 0.03,
      width * 0.5,
      height * 0.07
    )
    path.closePath()
    return path
  }

  const buildNodes = () => {
    const nodes = []
    const targetCount = state.width < 560 ? 58 : 90
    const path = brainPath(state.width, state.height)

    while (nodes.length < targetCount) {
      const candidate = {
        x: lerp(state.width * 0.08, state.width * 0.92, Math.random()),
        y: lerp(state.height * 0.05, state.height * 0.9, Math.random()),
      }

      ctx.save()
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      const isInside = ctx.isPointInPath(path, candidate.x, candidate.y)
      ctx.restore()

      if (!isInside) {
        continue
      }

      const tooClose = nodes.some((node) => Math.hypot(node.baseX - candidate.x, node.baseY - candidate.y) < 22)
      if (tooClose) {
        continue
      }

      const category = categoryList[nodes.length % categoryList.length]
      nodes.push({
        baseX: candidate.x,
        baseY: candidate.y,
        x: candidate.x,
        y: candidate.y,
        driftX: 4 + Math.random() * 8,
        driftY: 4 + Math.random() * 9,
        speed: 0.45 + Math.random() * 0.95,
        phase: Math.random() * Math.PI * 2,
        radius: 2.4 + Math.random() * 4.2,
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
        .filter(({ otherIndex, dist }) => otherIndex !== index && dist < 148)
        .sort((a, b) => a.dist - b.dist)
        .slice(0, 4)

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
      speed: 0.009 + Math.random() * 0.011,
      radius: 2.8 + Math.random() * 2.6,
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
    gradient.addColorStop(0.25, `${colors[node.category]}9b`)
    gradient.addColorStop(0.5, `${colors[node.category]}44`)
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
    haze.addColorStop(0, "rgba(204, 228, 248, 0.06)")
    haze.addColorStop(0.5, "rgba(91, 161, 255, 0.06)")
    haze.addColorStop(1, "rgba(23, 49, 92, 0.08)")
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
      ctx.strokeStyle = `rgba(122, 186, 255, ${0.11 + edge.bias * 0.14 + boost})`
      ctx.lineWidth = 1 + edge.bias * 0.9 + boost
      ctx.moveTo(from.x, from.y)
      ctx.lineTo(to.x, to.y)
      ctx.stroke()
    })

    if (!prefersReducedMotion.matches && time - state.lastSpawn > 90) {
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
