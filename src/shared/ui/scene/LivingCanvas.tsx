import { useEffect, useRef, type RefObject } from 'react'
import { DESKTOP_STAGE } from '@/shared/config/design'
import { prefersReducedMotion } from '@/shared/lib'
import { getStageScale } from '../stageScale'
import { toUniforms, type LivingEffects } from './livingEffects'
import { FRAGMENT_SHADER, VERTEX_SHADER } from './livingShader'

interface LivingCanvasProps {
  /** Картинка фона. Она же служит текстурой, второй раз ничего не скачивается. */
  imageRef: RefObject<HTMLImageElement | null>
  effects: LivingEffects
  className?: string
}

/** Больше стольки пикселей холст не рисует, даже на очень плотном экране. */
const PIXEL_BUDGET = 3_200_000
/** Кадр дольше этого считается тяжёлым: после серии таких качество снижается. */
const SLOW_FRAME_MS = 24

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? shader : null
}

/**
 * Холст поверх фоновой иллюстрации, на котором она оживает (см. livingShader.ts).
 * Без WebGL2 или при отключённых анимациях холст остаётся пустым и прозрачным,
 * под ним видна обычная картинка. Рисование останавливается, когда вкладка скрыта,
 * а разрешение снижается само, если устройство не успевает.
 */
export function LivingCanvas({ imageRef, effects, className }: LivingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const image = imageRef.current
    if (!canvas || !image || prefersReducedMotion()) return
    const gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      powerPreference: 'low-power',
    })
    if (!gl) return

    const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER)
    const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER)
    const program = gl.createProgram()
    if (!vertex || !fragment || !program) return
    gl.attachShader(program, vertex)
    gl.attachShader(program, fragment)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    gl.useProgram(program)

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, 'aPosition')
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

    const uniform = (name: string) => gl.getUniformLocation(program, name)
    const values = toUniforms(effects)
    gl.uniform4fv(uniform('uWind'), values.wind)
    gl.uniform4fv(uniform('uZoneRect'), values.zoneRect)
    gl.uniform4fv(uniform('uZoneFlow'), values.zoneFlow)
    gl.uniform4fv(uniform('uZoneExtra'), values.zoneExtra)
    gl.uniform4fv(uniform('uRays'), values.rays)
    gl.uniform3fv(uniform('uRayColor'), values.rayColor)
    const timeUniform = uniform('uTime')
    const pointerUniform = uniform('uPointer')
    const coverUniform = uniform('uCover')

    const texture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)

    let ready = false
    const upload = () => {
      if (!image.complete || !image.naturalWidth) return
      try {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
        gl.generateMipmap(gl.TEXTURE_2D)
      } catch {
        // Картинку не удалось прочитать (чужой источник): остаётся статичный фон.
        return
      }
      // Как object-fit: cover: картинка заполняет кадр, лишнее обрезается по центру.
      const stageRatio = DESKTOP_STAGE.width / DESKTOP_STAGE.height
      const imageRatio = image.naturalWidth / image.naturalHeight
      gl.uniform2f(
        coverUniform,
        Math.min(1, stageRatio / imageRatio),
        Math.min(1, imageRatio / stageRatio),
      )
      ready = true
    }
    upload()
    image.addEventListener('load', upload)

    // Разрешение холста: по размеру кадра на экране, в пределах бюджета пикселей.
    let quality = 1
    const resize = () => {
      const wanted = getStageScale() * Math.min(window.devicePixelRatio || 1, 2) * quality
      const cap = Math.sqrt(PIXEL_BUDGET / (DESKTOP_STAGE.width * DESKTOP_STAGE.height))
      const density = Math.max(0.35, Math.min(wanted, cap))
      const width = Math.round(DESKTOP_STAGE.width * density)
      const height = Math.round(DESKTOP_STAGE.height * density)
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
        gl.viewport(0, 0, width, height)
      }
    }
    resize()
    window.addEventListener('resize', resize)

    const pointer = { x: -1, y: -1 }
    const onPointerMove = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect()
      pointer.x = (event.clientX - box.left) / box.width
      pointer.y = (event.clientY - box.top) / box.height
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    let frame = 0
    let previous = 0
    let slowFrames = 0
    const startedAt = performance.now()
    const render = (now: number) => {
      frame = requestAnimationFrame(render)
      if (!ready) return
      // Следим за длительностью кадров и снижаем разрешение, если устройство не тянет.
      if (previous)
        slowFrames = now - previous > SLOW_FRAME_MS ? slowFrames + 1 : Math.max(0, slowFrames - 1)
      previous = now
      if (slowFrames > 40 && quality > 0.5) {
        quality *= 0.8
        slowFrames = 0
        resize()
      }
      gl.uniform1f(timeUniform, (now - startedAt) / 1000)
      gl.uniform2f(pointerUniform, pointer.x, pointer.y)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
      canvas.dataset.live = ''
    }
    const start = () => {
      cancelAnimationFrame(frame)
      previous = 0
      frame = requestAnimationFrame(render)
    }
    const onVisibilityChange = () => {
      if (document.hidden) cancelAnimationFrame(frame)
      else start()
    }
    start()
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('resize', resize)
      image.removeEventListener('load', upload)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    }
  }, [imageRef, effects])

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />
}
