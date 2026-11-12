import { FaArrowRightLong } from "react-icons/fa6";
import BreadCrumb from "../../../Shared/BreadCrumb/BreadCrumb";
import Appointment from "./Appointment/Appointment";
import ContactBox from "./ContactBox";

const ContactInner = () => {
  return (
    <>
      <div className="page-top-spacing">
        <ContactBox />
        <Appointment />
      </div>
    </>
  );
};

export default ContactInner;
