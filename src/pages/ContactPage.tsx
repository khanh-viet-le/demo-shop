import { FormEvent, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";

export default function ContactPage() {
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    document.title = "FashionShop - Contact Us";
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!window.confirm("Press OK to proceed!")) {
      return;
    }
    const result = await api.sendContact(new FormData(event.currentTarget));
    setSuccessMessage(result.message);
  }

  return (
    <>
      <h2 className="title">Contact <strong>Us</strong></h2>
      <div className="contact-form">
        <h2 className="title">Get In Touch</h2>
        {successMessage !== "" ? (
          <>
            <div className="status alert-success" data-qa="contact-success">{successMessage}</div>
            <Link to="/" className="btn btn-success"><span>Home</span></Link>
          </>
        ) : (
          <>
            <p>Below contact form is for testing purpose.</p>
            <form id="contact-us-form" onSubmit={submit}>
              <input type="text" name="name" placeholder="Name" required data-qa="name" />
              <input type="email" name="email" placeholder="Email" required data-qa="email" />
              <input type="text" name="subject" placeholder="Subject" data-qa="subject" />
              <textarea name="message" id="message" placeholder="Your Message Here" rows={6} data-qa="message"></textarea>
              <input type="file" name="upload_file" data-qa="upload-file" />
              <input type="submit" name="submit" value="Submit" className="btn" data-qa="submit-button" />
            </form>
          </>
        )}
      </div>
    </>
  );
}
