/** Ndan tekstin në fjalë që hyjnë me animacion. */
export function Words({ text, base = 0 }: { text: string; base?: number }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <span key={i}>
          <span className="word">
            <span style={{ ["--d" as string]: `${(base + i * 0.07).toFixed(2)}s` }}>{w}</span>
          </span>{" "}
        </span>
      ))}
    </>
  );
}
