import { useState } from "react";
import { FaArrowRightLong } from "react-icons/fa6";
import { useNotifikasi } from "../../Context/NotifikasiContext";

const Appointment = () => {
  const notif = useNotifikasi();
  const [formData, setFormData] = useState({
    name: "",
    number: "",
    email: "",
    address: "",
    message: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(
        `${import.meta.env.VITE_PUBLIC_API}/api/appointments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        },
      );

      if (response.ok) {
        notif.success("Appointment berhasil dikirim!");
        setFormData({
          name: "",
          number: "",
          email: "",
          address: "",
          message: "",
        });
      } else {
        notif.error("Gagal mengirim appointment.");
      }
    } catch (error) {
      console.error("Error submitting appointment:", error);
      notif.error("Terjadi kesalahan sistem.");
    }
  };

  return (
    <section className="relative border-l-8 border-r-8 border-b-8 border-PrimaryColor-0 pl-7 lg:pl-0 pb-8 lg:pb-0">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
        <div className="relative">
          <iframe
            src="https://maps.google.com/maps?q=-7.5823424,110.9985186&t=&z=15&ie=UTF8&iwloc=&output=embed"
            width="100%"
            height="684"
            allowFullScreen=""
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          ></iframe>
        </div>
        <div className="mr-4 xl:mr-[45px] 2xl:mr-[19.5rem]">
          <h2 className="font-AlbertSans font-bold text-3xl md:text-[40px] mb-11">
            Request A Quote
          </h2>
          <form onSubmit={handleSubmit} className="flex flex-col gap-7">
            <div className="flex flex-col md:flex-row gap-7">
              <input
                type="text"
                name="name"
                id="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Your Name*"
                required
                className="border border-BorderColor2-0 rounded py-2 px-6 outline-none h-[56px] w-full"
              />
              <input
                type="text"
                name="number"
                id="number"
                value={formData.number}
                onChange={handleChange}
                placeholder="Your Number"
                className="border border-BorderColor2-0 rounded py-2 px-6 outline-none h-[56px] w-full"
              />
            </div>
            <div className="flex flex-col md:flex-row gap-7">
              <input
                type="email"
                name="email"
                id="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Your E-Mail*"
                required
                className="border border-BorderColor2-0 rounded py-2 px-6 outline-none h-[56px] w-full"
              />
              <input
                type="text"
                name="address"
                id="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Your Address"
                className="border border-BorderColor2-0 rounded py-2 px-6 outline-none h-[56px] w-full"
              />
            </div>
            <textarea
              name="message"
              id="message"
              value={formData.message}
              onChange={handleChange}
              placeholder="Write A Message..."
              className="border border-BorderColor2-0 rounded py-2 px-6 outline-none resize-none h-[140px] w-full"
            ></textarea>
            <div className="inline-block">
              <button type="submit" className="primary-btn2">
                Submit Now
                <FaArrowRightLong size={"20"} />
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Appointment;
