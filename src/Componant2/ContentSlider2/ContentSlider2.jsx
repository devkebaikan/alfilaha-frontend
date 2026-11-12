import "./content-slider2.css";
import contentSliderImg from "/images/logo.png";

const ContentSlider2 = () => {
  // Konten yang akan diulang (lebih banyak items untuk smooth scroll)
  const marqueeContent = (
    <>
      <div className="content-slider-item2">
        <h1>ALFILAHA</h1>
      </div>
      <div className="content-slider-item2">
        <img 
          decoding="async"
          loading="lazy"
          src={contentSliderImg}
          alt="Alfilaha Logo"
        />
      </div>
      <div className="content-slider-item2">
        <h1>ALFILAHA</h1>
      </div>
      <div className="content-slider-item2">
        <img 
          decoding="async"
          loading="lazy"
          src={contentSliderImg}
          alt="Alfilaha Logo"
        />
      </div>
      <div className="content-slider-item2">
        <h1>ALFILAHA</h1>
      </div>
      <div className="content-slider-item2">
        <img 
          decoding="async"
          loading="lazy"
          src={contentSliderImg}
          alt="Alfilaha Logo"
        />
      </div>
      <div className="content-slider-item2">
        <h1>ALFILAHA</h1>
      </div>
      <div className="content-slider-item2">
        <img 
          decoding="async"
          loading="lazy"
          src={contentSliderImg}
          alt="Alfilaha Logo"
        />
      </div>
      <div className="content-slider-item2">
        <h1>ALFILAHA</h1>
      </div>
      <div className="content-slider-item2">
        <img 
          decoding="async"
          loading="lazy"
          src={contentSliderImg}
          alt="Alfilaha Logo"
        />
      </div>
      <div className="content-slider-item2">
        <h1>ALFILAHA</h1>
      </div>
      <div className="content-slider-item2">
        <img 
          decoding="async"
          loading="lazy"
          src={contentSliderImg}
          alt="Alfilaha Logo"
        />
      </div>
    </>
  );

  return (
    <div className="content-slider-section2">
      <div className="content-slider-wrapper2">
        <div className="content-slider-track2">
          {marqueeContent}
          {marqueeContent}
        </div>
      </div>
    </div>
  );
};

export default ContentSlider2;
