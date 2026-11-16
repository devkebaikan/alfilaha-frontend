import { useState, useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import BreadCrumb from "../../../Shared/BreadCrumb/BreadCrumb";
import { FaArrowRightLong, FaRegCalendarCheck, FaRegFolderOpen } from "react-icons/fa6";
import { FaUserCircle } from "react-icons/fa";
import icon from "/images/notice-icon.png";

const EventDetails = () => {
  const { id } = useParams();
  const [eventData, setEventData] = useState(null);
  const [allEvents, setAllEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_PUBLIC_API}/api/events`,
        );
        if (response.ok) {
          const data = await response.json();
          setAllEvents(data);
          const currentEvent = data.find((e) => e.id === parseInt(id));
          setEventData(currentEvent);
        }
      } catch (err) {
        console.error("Failed to fetch event:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h2 className="text-2xl font-bold text-muted">Memuat event...</h2>
      </div>
    );
  }

  if (!eventData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <h2 className="text-2xl font-bold text-muted">Event tidak ditemukan.</h2>
      </div>
    );
  }

  const dateDisplay =
    eventData.date &&
    eventData.date.includes("-") &&
    eventData.date.split("-")[0].length === 4
      ? `${new Date(eventData.date).getDate()} ${["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"][new Date(eventData.date).getMonth()]} ${new Date(eventData.date).getFullYear()}`
      : eventData.date;

  const otherEvents = allEvents.filter((e) => e.id !== parseInt(id));

  return (
    <>
      <div className="page-top-spacing">
        <section className="pb-[120px] bg-card">
          <div className="Container">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-[70px]">
              <div className="lg:col-span-2">
                <div className="relative">
                  <img
                    decoding="async"
                    loading="lazy"
                    src={
                      eventData.image
                        ? `${import.meta.env.VITE_PUBLIC_API}/uploads/${eventData.image}`
                        : "/images/blog-details-thumb.jpg"
                    }
                    draggable="false"
                    className="w-full h-[220px] sm:h-[340px] lg:h-auto rounded-2xl object-cover max-h-[500px]"
                    alt={eventData.title}
                  />
                  <div className="absolute top-6 left-6 bg-PrimaryColor-0 text-white font-AlbertSans px-6 py-2 rounded-full shadow-lg font-bold tracking-wide uppercase text-sm">
                    {eventData.category || "Kegiatan"}
                  </div>
                </div>

                <h2 className="font-AlbertSans font-bold text-[24px] sm:text-4xl text-HeadingColor-0 mt-8">
                  {eventData.title}
                </h2>

                <div className="flex flex-wrap items-center gap-6 my-6 border-b border-line pb-6">
                  <div className="flex items-center gap-3 bg-surface2 px-5 py-2.5 rounded-full border border-line">
                    <FaUserCircle className="text-2xl text-muted" />
                    <span className="font-AlbertSans text-muted font-medium text-sm">
                      Admin Alfilaha
                    </span>
                  </div>
                  <div className="flex items-center gap-3 bg-green-50 px-5 py-2.5 rounded-full border border-green-100 shadow-sm">
                    <FaRegCalendarCheck className="text-xl text-PrimaryColor-0" />
                    <span className="font-AlbertSans text-PrimaryColor-0 font-bold text-sm">
                      {dateDisplay}
                    </span>
                  </div>
                </div>

                {/* KONTEN RICH TEXT EDITOR */}
                <div
                  className="font-AlbertSans text-TextColor-0 prose prose-lg prose-green max-w-none text-justify leading-relaxed"
                  dangerouslySetInnerHTML={{
                    __html:
                      eventData.description ||
                      "<p>Belum ada deskripsi untuk event ini.</p>",
                  }}
                />

                <div className="bg-PrimaryColor-0 px-[42px] rounded-md py-7 flex flex-col sm:flex-row sm:items-center gap-8 mt-[62px]">
                  <div className="pr-8 sm:border-r-2 border-[#94c933]">
                    <img decoding="async" loading="lazy" src={icon} draggable="false" />
                  </div>
                  <div className="flex-1">
                    <p className="font-AlbertSans italic text-lg sm:text-[22px] leading-8 text-white">
                      Komitmen kami adalah mewujudkan kegiatan yang edukatif, bermanfaat, dan inspiratif untuk semua.
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-1">
                <div className="bg-surface2 rounded-md px-4 sm:px-8 lg:px-6 xl:px-8 pt-7 pb-4 mb-7">
                  <h4 className="font-AlbertSans font-semibold text-xl sm:text-2xl text-HeadingColor-0 pb-3 mb-6 sm:mb-8 relative before:absolute before:bottom-0 before:left-0 before:w-7 before:h-[2px] before:bg-PrimaryColor-0">
                    Event Lainnya
                  </h4>
                  <ul className="mt-8">
                    {otherEvents.length > 0 ? (
                      otherEvents.map((item) => (
                        <li key={item.id}>
                          <Link to={`/event_details/${item.id}`}>
                            <button
                              className={`w-full font-AlbertSans text-left transition-all duration-500 group px-5 py-4 flex items-center justify-between rounded mb-3 overflow-hidden z-[1] relative before:absolute before:top-0 before:right-0 before:w-0 before:-z-[1] before:h-full before:bg-PrimaryColor-0 before:rounded before:transition-all before:duration-500 hover:before:w-full hover:before:left-0 hover:text-white bg-card text-HeadingColor-0`}
                            >
                              <span className="flex items-center gap-3 line-clamp-1">
                                <FaRegFolderOpen className="text-PrimaryColor-0 transition-all duration-500 group-hover:text-white shrink-0" />
                                <span className="line-clamp-1">{item.title}</span>
                              </span>
                              <FaArrowRightLong className="text-PrimaryColor-0 group-hover:text-white shrink-0" />
                            </button>
                          </Link>
                        </li>
                      ))
                    ) : (
                      <p className="text-muted text-sm pb-4">
                        Belum ada event lainnya.
                      </p>
                    )}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
};

export default EventDetails;
