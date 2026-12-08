import { v2_mulScalar, v2_rotate, type Vector2 } from '#lib';

class Simulation {
  // mass, kg
  mass  = 10000;

  // thrust force, N
  thrustAbs = 10000;

  //
  airDragCoefficient = 0.1;
  
	position: Vector2 = [0, 0];
	rotationAngle: number = 0;
	velocity: Vector2 = [1, 0];

	public step(dt: number) {
    const rotationDirection = v2_rotate([1, 0], this.rotationAngle);
    
		this.position = v2_mulScalar(this.velocity, dt);
	}
}
