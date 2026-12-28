/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";

const TeamCard = ({
  teamThumb,
  socialIcon,
  socialIcon2,
  socialIcon3,
  socialIcon4,
  teamTitle,
  teamDesc,
}) => {
  return (
    <div className="group">
      <div className="relative z-10 overflow-hidden before:absolute before:bottom-0 before:left-0 before:bg-surface2 dark:bg-PrimaryColor-0/10 before:w-full before:h-1/2 before:rounded-t-2xl before:-z-10">
        <img decoding="async"
          loading="lazy"
          src={teamThumb}
          className="w-full h-[230px] sm:h-[270px] lg:h-[297px] object-cover lg:w-full xl:w-full m-auto"
        />
      </div>
      <div className="bg-surface2 dark:bg-PrimaryColor-0/10 text-center pt-5 sm:pt-[26px] pb-7 sm:pb-10 rounded-b-2xl border-b border-x border-line relative before:absolute before:bottom-0 before:left-1/2 before:w-0 before:h-[5px] before:bg-PrimaryColor-0 before:rounded-lg before:transition-all before:duration-500 group-hover:before:w-full group-hover:before:left-0">
        <h5 className="font-AlbertSans font-semibold text-[26px] text-HeadingColor-0 pb-2">
          {teamTitle}
        </h5>
        <p className="font-AlbertSans text-PrimaryColor-0 font-medium">
          {teamDesc}
        </p>
        <ul className="flex gap-3 justify-center mt-7">
          <li>
            <Link to={"/"}>
              <button className="w-[35px] h-[35px] flex justify-center items-center rounded-full overflow-hidden relative bg-transparent border border-line text-TextColor-0 text-sm transition-all duration-500 hover:text-white z-10 before:absolute before:top-0 before:left-0 before:w-full before:h-full before:bg-PrimaryColor-0 before:-z-10 before:transition-all before:duration-500 before:scale-0 hover:before:scale-100">
                {socialIcon}
              </button>
            </Link>
          </li>
          <li>
            <Link to={"/"}>
              <button className="w-[35px] h-[35px] flex justify-center items-center rounded-full overflow-hidden relative bg-transparent border border-line text-TextColor-0 text-sm transition-all duration-500 hover:text-white z-10 before:absolute before:top-0 before:left-0 before:w-full before:h-full before:bg-PrimaryColor-0 before:-z-10 before:transition-all before:duration-500 before:scale-0 hover:before:scale-100">
                {socialIcon2}
              </button>
            </Link>
          </li>
          <li>
            <Link to={"/"}>
              <button className="w-[35px] h-[35px] flex justify-center items-center rounded-full overflow-hidden relative bg-transparent border border-line text-TextColor-0 text-sm transition-all duration-500 hover:text-white z-10 before:absolute before:top-0 before:left-0 before:w-full before:h-full before:bg-PrimaryColor-0 before:-z-10 before:transition-all before:duration-500 before:scale-0 hover:before:scale-100">
                {socialIcon3}
              </button>
            </Link>
          </li>
          <li>
            <Link to={"/"}>
              <button className="w-[35px] h-[35px] flex justify-center items-center rounded-full overflow-hidden relative bg-transparent border border-line text-TextColor-0 text-sm transition-all duration-500 hover:text-white z-10 before:absolute before:top-0 before:left-0 before:w-full before:h-full before:bg-PrimaryColor-0 before:-z-10 before:transition-all before:duration-500 before:scale-0 hover:before:scale-100">
                {socialIcon4}
              </button>
            </Link>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default TeamCard;
