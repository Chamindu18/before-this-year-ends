uniform vec4 view;
varying vec2 bay;
void main() {
  bay = vec2(uv.x, 1.0 - uv.y);
  float water = 1.0 - view.z / view.y;
  gl_Position = vec4(position.x, -1.0 + 2.0 * uv.y * water, 0.0, 1.0);
}
