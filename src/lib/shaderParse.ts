/**
 * Extracts vertex/fragment GLSL from pasted Three.ShaderMaterial code.
 * Accepts a full module (with `const vertexShader = \`...\``), an object literal
 * (`vertexShader: \`...\``), or a bare fragment shader.
 */
export const DEFAULT_VERT = `varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

export const DEFAULT_FRAG = `precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform float uAngle;
uniform float uSpeed;
void main() {
  vec2 dir = vec2(cos(uAngle), sin(uAngle));
  float t = dot(vUv - 0.5, dir) + 0.5;
  t += 0.15 * sin(uTime * uSpeed + vUv.x * 6.2831);
  t = clamp(t, 0.0, 1.0);
  vec3 col = mix(uColorA, uColorB, smoothstep(0.0, 1.0, t));
  gl_FragColor = vec4(col, 1.0);
}`;

export function parseShader(code: string | undefined): { vertex: string; fragment: string } {
  if (!code || !code.trim()) return { vertex: DEFAULT_VERT, fragment: DEFAULT_FRAG };
  const vMatch = code.match(/vertexShader\s*[=:]\s*`([\s\S]*?)`/);
  const fMatch = code.match(/fragmentShader\s*[=:]\s*`([\s\S]*?)`/);
  const fragment = fMatch ? fMatch[1] : code.includes("gl_FragColor") || code.includes("pc_fragColor") ? code : DEFAULT_FRAG;
  return { vertex: vMatch ? vMatch[1] : DEFAULT_VERT, fragment };
}

/**
 * Extracts the uniform defaults from a pasted `uniforms: { name: { value: X } }`
 * block. Returns name -> number | number[] (THREE objects are built by the caller).
 */
export function parseUniforms(code: string | undefined): Record<string, number | number[]> {
  const out: Record<string, number | number[]> = {};
  if (!code) return out;
  const idx = code.indexOf("uniforms");
  if (idx < 0) return out;
  const braceStart = code.indexOf("{", idx);
  if (braceStart < 0) return out;
  let depth = 0;
  let end = -1;
  for (let i = braceStart; i < code.length; i++) {
    const ch = code[i];
    if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) {
        end = i;
        break;
      }
    }
  }
  const block = code.slice(braceStart + 1, end < 0 ? code.length : end);
  const re = /(\w+)\s*:\s*\{\s*value\s*:\s*([^}]+?)\}/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(block))) {
    const name = m[1];
    const raw = m[2].trim().replace(/,\s*$/, "");
    const arr = raw.match(/^\[([^\]]*)\]$/);
    if (arr) {
      const nums = arr[1].split(",").map((s) => parseFloat(s.trim())).filter((n) => !Number.isNaN(n));
      if (nums.length) out[name] = nums;
    } else {
      const num = parseFloat(raw);
      if (!Number.isNaN(num)) out[name] = num;
    }
  }
  return out;
}
