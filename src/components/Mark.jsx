import markUrl from '../assets/heysolvely-mark.png';

/** HeySolvely mark used across the desktop shell. */
export default function Mark({ size = 28, className }) {
  return (
    <img
      className={className}
      src={markUrl}
      width={size}
      height={size}
      alt=""
      aria-hidden="true"
      draggable="false"
    />
  );
}
