/** Shared soft lighting for scenes with lit materials. */
export function Lights({ accent }: { accent: string }) {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight position={[4, 6, 5]} intensity={2} />
      <pointLight position={[-5, -2, 3]} intensity={25} color={accent} />
    </>
  );
}
