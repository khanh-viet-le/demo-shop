import { useEffect } from "react";
import { Link } from "react-router-dom";

interface MessagePageProps {
  heading: string;
  qa: string;
  lines: string[];
}

/** A one-message page: ACCOUNT CREATED!, ACCOUNT DELETED!, ORDER PLACED! */
export default function MessagePage({ heading, qa, lines }: MessagePageProps) {
  useEffect(() => {
    document.title = "FashionShop - " + heading;
  }, [heading]);

  return (
    <div className="message-page">
      <h2 className="title" data-qa={qa}><b>{heading}</b></h2>
      {lines.map((line) => <p key={line}>{line}</p>)}
      <Link to="/" className="btn" data-qa="continue-button">Continue</Link>
    </div>
  );
}
