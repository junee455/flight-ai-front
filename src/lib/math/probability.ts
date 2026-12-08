/**
 * key is result, value is distribution between 0 and 1
 */
export type Distribution = {
  [key: number]: number;
};

/**
 * distribution is between 0 and 1
 */
export function randomFromProbability(distribution: Distribution) {
  const num = Math.random();

  // const keys = Object.keys(distribution) {}
}

export function randomColor() {
  const randomRGBcomponent = () => {
    const num = ((Math.random() * 255) | 0).toString(16);
    return `0${num}`.slice(-2);
  };

  const r = randomRGBcomponent();
  const g = randomRGBcomponent();
  const b = randomRGBcomponent();

  return `#${r}${g}${b}`;
}
