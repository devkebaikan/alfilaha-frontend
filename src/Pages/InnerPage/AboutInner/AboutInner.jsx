

import About from "../../../Componant2/About/About";
import Counter from "../../../Componant1/Counter/Counter";
import Process from "../../../Componant1/Process/Process";
import Brand from "./Brand/Brand";

import Testimonial from "../../../Componant1/Testimonial/Testimonial";
import ContentSlider2 from "../../../Componant2/ContentSlider2/ContentSlider2";
import aboutDecorShape from "/images/about2-shape.png";

const AboutInner = () => {
  return (
    <>
      <div className="page-top-spacing">
        <div className="relative overflow-x-clip bg-surface">
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none z-0 bg-[url('/images/about-bg.jpg')] dark:bg-none bg-cover bg-center bg-no-repeat"
            style={{
              maskImage:
                "linear-gradient(to bottom, black 0%, black 55%, transparent 90%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, black 0%, black 55%, transparent 90%)",
            }}
          />
          <img
            decoding="async"
            loading="lazy"
            src={aboutDecorShape}
            draggable="false"
            aria-hidden="true"
            className="absolute -right-20 top-[18%] hidden sm:block pointer-events-none z-[1] w-[420px] lg:w-[520px] xl:w-auto max-w-none"
            style={{
              maskImage:
                "linear-gradient(to bottom, transparent 0%, black 12%, black 72%, transparent 100%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, transparent 0%, black 12%, black 72%, transparent 100%)",
            }}
          />
          <div className="relative z-10">
            <About transparentBg showDecor={false} />
            <Counter transparentBg />
          </div>
        </div>
        <Process />
        <Brand />
        {/* <TeamMember /> */}
        <ContentSlider2 />
        <Testimonial />
      </div>
    </>
  );
};

export default AboutInner;
