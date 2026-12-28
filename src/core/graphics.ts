/** Release the temporary context so a later renderer can allocate its own. */
export function supportsWebGL2(): boolean {
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl || gl.isContextLost()) return false;
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return true;
}
