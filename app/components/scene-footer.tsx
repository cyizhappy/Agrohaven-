import Image from "next/image";

export function SceneFooter({ waitlistUrl }: { waitlistUrl: string }) {
  return (
    <footer className="scene-footer" aria-labelledby="footer-title">
      <div className="footer-callout">
        <h2 id="footer-title">Grow something good.</h2>
        <a className="btn footer-waitlist" href={waitlistUrl}>Join the waitlist</a>
      </div>

      <div className="footer-art" aria-hidden="true">
        <Image src="/footer/sleeping-farmer-day.webp" alt="" fill unoptimized />
        <Image className="footer-art-night" src="/footer/sleeping-farmer-night.webp" alt="" fill unoptimized />
      </div>

      <div className="footer-row">
        <a className="footer-brand" href="#top" aria-label="AgroHaven home">
          <Image src="/mascot/leaf-mark.svg" alt="" width={28} height={28} unoptimized />
          <span>AgroHaven</span>
        </a>
        <nav aria-label="Footer">
          <a href="#how-it-works">How it works</a>
          <a href="#ask-us-more">Ask us more</a>
        </nav>
        <a className="footer-top" href="#top">Back to top <span aria-hidden="true">↑</span></a>
      </div>
    </footer>
  );
}
