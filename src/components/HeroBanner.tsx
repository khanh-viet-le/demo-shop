// Home page banner: slides from the banners folder, changing by themselves every few seconds.
// With no image in the folder, the plain welcome banner is shown instead.
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, bannerImageUrl } from "../api";
import { Banner } from "../types";

const SLIDE_SECONDS = 5;

export default function HeroBanner() {
  const [banners, setBanners] = useState<Banner[] | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    api.getBanners().then(setBanners).catch(() => setBanners([]));
  }, []);

  const slideCount = banners === null ? 0 : banners.length;

  // Next slide after SLIDE_SECONDS; the wait starts again after every change, and stops while the mouse is on the banner.
  useEffect(() => {
    if (slideCount < 2 || paused) {
      return;
    }
    const timer = window.setTimeout(() => {
      setActiveIndex((current) => (current + 1) % slideCount);
    }, SLIDE_SECONDS * 1000);
    return () => window.clearTimeout(timer);
  }, [activeIndex, paused, slideCount]);

  function showPrevious() {
    setActiveIndex((current) => (current - 1 + slideCount) % slideCount);
  }

  function showNext() {
    setActiveIndex((current) => (current + 1) % slideCount);
  }

  if (banners === null) {
    return <section className="hero-slider loading" data-qa="home-hero" />;
  }

  if (banners.length === 0) {
    return (
      <section className="hero" data-qa="home-hero">
        <h1>Fashion<span>Shop</span></h1>
        <h2>Full-Fledged practice website for Automation Engineers</h2>
        <p>New season styles for women, men and kids.</p>
        <Link to="/products" className="btn">Shop now</Link>
      </section>
    );
  }

  return (
    <section
      className="hero-slider"
      data-qa="home-hero"
      aria-roledescription="carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="hero-track" style={{ transform: `translateX(-${activeIndex * 100}%)` }}>
        {banners.map((banner, index) => (
          <div
            className="hero-slide"
            key={banner.id}
            data-qa={`banner-slide-${banner.id}`}
            aria-hidden={index !== activeIndex}
            aria-label={`Slide ${index + 1} of ${banners.length}`}
          >
            <img src={bannerImageUrl(banner.id)} alt={banner.title || `Banner ${banner.id}`} />
            <div className="hero-caption">
              {banner.title !== "" && <h2 className="hero-title">{banner.title}</h2>}
              {banner.subtitle !== "" && <p className="hero-subtitle">{banner.subtitle}</p>}
              <Link to="/products" className="hero-shop-now" tabIndex={index === activeIndex ? 0 : -1}>
                Shop now <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        ))}
      </div>

      {banners.length > 1 && (
        <div className="hero-controls">
          <div className="hero-progress" aria-hidden="true">
            {banners.map((banner, index) => {
              let barClass = "hero-progress-bar";
              if (index < activeIndex) {
                barClass = "hero-progress-bar done";
              } else if (index === activeIndex) {
                barClass = paused ? "hero-progress-bar active paused" : "hero-progress-bar active";
              }
              return (
                <span className={barClass} key={`${banner.id}-${index === activeIndex ? activeIndex : "x"}`}
                      style={{ animationDuration: `${SLIDE_SECONDS}s` }} />
              );
            })}
          </div>
          <button type="button" className="hero-arrow" aria-label="Previous banner" onClick={showPrevious}>‹</button>
          <button type="button" className="hero-arrow" aria-label="Next banner" onClick={showNext}>›</button>
        </div>
      )}
    </section>
  );
}
