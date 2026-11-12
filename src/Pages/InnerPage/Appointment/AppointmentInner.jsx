import { FaArrowRightLong } from "react-icons/fa6";
import Process from "../../../Componant1/Process/Process";
import Appointment from "./Appointment";
import BreadCrumb from "../../../Shared/BreadCrumb/BreadCrumb";

const AppointmentInner = () => {
  return (
    <>
      
      <div className="page-top-spacing">
        <Appointment />
      <Process />
    </div>

    </>
  );
};

export default AppointmentInner;
