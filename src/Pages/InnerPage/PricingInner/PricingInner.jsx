import { FaArrowRightLong } from "react-icons/fa6";
import BreadCrumb from "../../../Shared/BreadCrumb/BreadCrumb";
import PricingFaq from "./Accordion/PricingFaq";
import Pricing from "../../../Componant3/Pricing/Pricing";

const PricingInner = () => {
  return (
    <>
      
      <div className="page-top-spacing">
        <Pricing />
      <div>
        <PricingFaq />
      </div>
    </div>

    </>
  );
};

export default PricingInner;
