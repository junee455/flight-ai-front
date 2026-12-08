import * as THREE from 'three';

export const vertexShader = `
  uniform float uWidth;
  uniform float uHeight;

  varying vec2 vPosition;

  void main() {
    vPosition = position.xz + vec2(uWidth, uHeight) / 2.0;

    gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
  }
`;

export const fragmentShader = `
  varying vec2 vPosition;

  void main() {
    gl_FragColor = vec4(1.0, 1.0, 1.0, 1.0);

    ivec2 iPosition = ivec2(vPosition);
    
    int index = (iPosition.x % 2 + iPosition.y % 2) % 2;
    
    if(index > 0) {
      gl_FragColor = vec4(0.2, 0.2, 0.2, 1.0);
    } else {
      gl_FragColor = vec4(0.5, 0.5, 0.5, 1.0);
    }
  }
`;

export function generateQuadMesh(width: number, height: number) {
	const planeGeometry = new THREE.PlaneGeometry(width, height);

  planeGeometry.rotateX(90 / (180 / Math.PI));

	const quadMaterial = new THREE.ShaderMaterial({
		vertexShader,
		fragmentShader,
		side: 2,
		uniforms: {
			uWidth: { value: width },
			uHeight: { value: height }
		}
	});

	return new THREE.Mesh(planeGeometry, quadMaterial);
}
